import {
  BUYER_COOKIE_NAME,
  getProductById,
  verifyBuyerSessionFromRequest,
} from "@/lib/commerce";
import { getDb } from "@/lib/db";

interface OrderRow {
  id: string;
  product_id: string;
  event_id: string | null;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  paid_at: string | null;
}

interface EntRow {
  id: string;
  product_id: string;
  event_id: string | null;
  entitlement_status: string;
  granted_at: string;
}

export async function GET(request: Request) {
  try {
    const session = await verifyBuyerSessionFromRequest(request);
    if (!session) {
      return Response.json({
        authenticated: false,
        starsBalance: 0,
        orders: [],
        entitlements: [],
      });
    }

    const db = await getDb();
    const acct = await db
      .prepare(`SELECT balance FROM point_accounts WHERE buyer_id = ?`)
      .bind(session.buyerId)
      .first<{ balance: number }>();

    const ordersRes = await db
      .prepare(
        `SELECT id, product_id, event_id, amount, currency, status, created_at, paid_at
         FROM orders WHERE buyer_id = ? ORDER BY created_at DESC LIMIT 50`
      )
      .bind(session.buyerId)
      .all<OrderRow>();

    const entRes = await db
      .prepare(
        `SELECT id, product_id, event_id, entitlement_status, granted_at
         FROM product_entitlements WHERE buyer_id = ? ORDER BY granted_at DESC LIMIT 50`
      )
      .bind(session.buyerId)
      .all<EntRow>();

    return Response.json({
      authenticated: true,
      email: session.email,
      starsBalance: acct?.balance || 0,
      orders: ordersRes.results.map((o) => ({
        id: o.id,
        productId: o.product_id,
        productName: getProductById(o.product_id)?.name || o.product_id,
        eventCode: o.event_id,
        amountCents: o.amount,
        currency: o.currency,
        status: o.status,
        createdAt: o.created_at,
        paidAt: o.paid_at,
      })),
      entitlements: entRes.results.map((e) => ({
        id: e.id,
        productId: e.product_id,
        productName: getProductById(e.product_id)?.name || e.product_id,
        eventCode: e.event_id,
        status: e.entitlement_status,
        grantedAt: e.granted_at,
      })),
    });
  } catch (err) {
    console.error("Buyer me error:", err);
    return Response.json({ error: "Could not load buyer account." }, { status: 500 });
  }
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${BUYER_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
    },
  });
}
