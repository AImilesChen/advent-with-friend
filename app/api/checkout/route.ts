import { getProductById, getRuntimeSecret } from "@/lib/commerce";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const stripeKey = getRuntimeSecret("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      return Response.json(
        {
          error:
            "Stripe Checkout is not configured yet. Once STRIPE_SECRET_KEY is added in Cloudflare Secrets, one-time checkout will go live automatically.",
        },
        { status: 503 }
      );
    }

    const payload = (await request.json()) as {
      productId?: string;
      eventCode?: string;
      returnPath?: string;
    };

    const product = getProductById(payload.productId || "");
    if (!product) {
      return Response.json({ error: "Invalid product selected." }, { status: 400 });
    }

    const origin = new URL(request.url).origin;
    const safeReturn =
      payload.returnPath && payload.returnPath.startsWith("/") ? payload.returnPath : "/shop";

    const orderId = `ord_${crypto.randomUUID()}`;
    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("customer_creation", "if_required");
    form.set("billing_address_collection", "auto");
    form.set("line_items[0][quantity]", "1");
    form.set("line_items[0][price_data][currency]", "usd");
    form.set("line_items[0][price_data][unit_amount]", String(product.priceCents));
    form.set("line_items[0][price_data][product_data][name]", product.name);
    form.set("line_items[0][price_data][product_data][description]", product.description);
    form.set("metadata[order_id]", orderId);
    form.set("metadata[product_id]", product.id);
    if (payload.eventCode) form.set("metadata[event_code]", payload.eventCode);
    form.set(
      "success_url",
      `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}&return=${encodeURIComponent(
        safeReturn
      )}`
    );
    form.set(
      "cancel_url",
      `${origin}/payment/cancel?return=${encodeURIComponent(safeReturn)}`
    );

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    const session = (await stripeRes.json()) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };

    if (!stripeRes.ok || !session.id || !session.url) {
      console.error("Stripe checkout creation failed:", session.error?.message);
      return Response.json(
        { error: "Could not start Stripe Checkout right now. Please try again." },
        { status: 502 }
      );
    }

    const db = await getDb();
    await db
      .prepare(
        `INSERT INTO orders (id, event_id, product_id, stripe_checkout_session_id, amount, currency, status)
         VALUES (?, ?, ?, ?, ?, 'usd', 'pending')`
      )
      .bind(orderId, payload.eventCode || null, product.id, session.id, product.priceCents)
      .run();

    return Response.json({ url: session.url, orderId });
  } catch (err) {
    console.error("Checkout route failed:", err);
    return Response.json({ error: "Checkout error. Please try again." }, { status: 500 });
  }
}
