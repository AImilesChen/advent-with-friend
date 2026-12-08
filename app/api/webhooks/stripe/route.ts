import {
  getProductById,
  getRuntimeSecret,
  verifyStripeWebhookSignature,
} from "@/lib/commerce";
import { getDb } from "@/lib/db";

interface StripeEventPayload {
  id: string;
  type: string;
  data?: {
    object?: {
      id?: string;
      payment_intent?: string;
      customer?: string;
      customer_details?: { email?: string };
      amount_total?: number;
      currency?: string;
      metadata?: { order_id?: string; product_id?: string; event_code?: string };
    };
  };
}

export async function POST(request: Request) {
  try {
    const webhookSecret = getRuntimeSecret("STRIPE_WEBHOOK_SECRET");
    if (!webhookSecret) {
      return Response.json({ error: "Webhook secret not configured." }, { status: 503 });
    }

    // Rule #2: Read raw text BEFORE parsing JSON so Stripe HMAC signature remains intact
    const rawBody = await request.text();
    const sig = request.headers.get("stripe-signature");
    const valid = await verifyStripeWebhookSignature(rawBody, sig, webhookSecret);
    if (!valid) {
      return Response.json({ error: "Invalid Stripe signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as StripeEventPayload;
    const db = await getDb();

    // Rule #3: Idempotency check via UNIQUE(stripe_event_id)
    const seen = await db
      .prepare(`SELECT id FROM payment_events WHERE stripe_event_id = ?`)
      .bind(event.id)
      .first<{ id: string }>();

    if (seen) {
      return Response.json({ received: true, duplicate: true });
    }

    await db
      .prepare(
        `INSERT INTO payment_events (id, stripe_event_id, event_type, processing_status)
         VALUES (?, ?, ?, 'processed')`
      )
      .bind(`pe_${crypto.randomUUID()}`, event.id, event.type)
      .run();

    if (event.type === "checkout.session.completed") {
      const obj = event.data?.object;
      const email = obj?.customer_details?.email?.trim().toLowerCase();
      const productId = obj?.metadata?.product_id || "";
      const product = getProductById(productId);
      const sessionId = obj?.id || "";

      if (email && product) {
        // Upsert passwordless buyer identity by checkout email (PRD 9.4)
        let buyer = await db
          .prepare(`SELECT id FROM buyers WHERE email = ?`)
          .bind(email)
          .first<{ id: string }>();

        if (!buyer) {
          const newBuyerId = `byr_${crypto.randomUUID()}`;
          await db
            .prepare(`INSERT INTO buyers (id, email, stripe_customer_id) VALUES (?, ?, ?)`)
            .bind(newBuyerId, email, obj?.customer || null)
            .run();
          buyer = { id: newBuyerId };
        }

        // Update or insert paid order
        const orderId = obj?.metadata?.order_id || `ord_${crypto.randomUUID()}`;
        const existingOrder = await db
          .prepare(`SELECT id FROM orders WHERE stripe_checkout_session_id = ?`)
          .bind(sessionId)
          .first<{ id: string }>();

        if (existingOrder) {
          await db
            .prepare(
              `UPDATE orders
               SET buyer_id = ?, stripe_payment_intent_id = ?, status = 'paid', paid_at = datetime('now')
               WHERE id = ?`
            )
            .bind(buyer.id, obj?.payment_intent || null, existingOrder.id)
            .run();
        } else {
          await db
            .prepare(
              `INSERT INTO orders
                (id, buyer_id, event_id, product_id, stripe_checkout_session_id, stripe_payment_intent_id, amount, currency, status, paid_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', datetime('now'))`
            )
            .bind(
              orderId,
              buyer.id,
              obj?.metadata?.event_code || null,
              product.id,
              sessionId,
              obj?.payment_intent || null,
              obj?.amount_total || product.priceCents,
              obj?.currency || "usd"
            )
            .run();
        }

        // Grant Stars atomically + write ledger transaction (PRD 9.5)
        if (product.starsGranted > 0) {
          await db
            .prepare(
              `INSERT INTO point_accounts (buyer_id, balance, updated_at)
               VALUES (?, ?, datetime('now'))
               ON CONFLICT(buyer_id) DO UPDATE SET
                 balance = balance + excluded.balance,
                 updated_at = datetime('now')`
            )
            .bind(buyer.id, product.starsGranted)
            .run();

          await db
            .prepare(
              `INSERT INTO point_transactions (id, buyer_id, type, amount, reason, reference_id)
               VALUES (?, ?, 'grant', ?, ?, ?)`
            )
            .bind(
              `ptx_${crypto.randomUUID()}`,
              buyer.id,
              product.starsGranted,
              `stripe_purchase:${product.id}`,
              sessionId
            )
            .run();
        }

        // Grant calendar upgrade entitlement if applicable
        if (product.kind === "calendar_upgrade") {
          await db
            .prepare(
              `INSERT INTO product_entitlements (id, buyer_id, product_id, event_id, entitlement_status)
               VALUES (?, ?, ?, ?, 'active')`
            )
            .bind(
              `ent_${crypto.randomUUID()}`,
              buyer.id,
              product.id,
              obj?.metadata?.event_code || null
            )
            .run();
        }
      }
    }

    if (event.type === "charge.refunded") {
      const paymentIntentId = event.data?.object?.payment_intent;
      if (paymentIntentId) {
        await db
          .prepare(`UPDATE orders SET status = 'refunded' WHERE stripe_payment_intent_id = ?`)
          .bind(paymentIntentId)
          .run();
      }
    }

    return Response.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook error:", err);
    return Response.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
