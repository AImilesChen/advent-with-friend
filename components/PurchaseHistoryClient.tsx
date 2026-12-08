"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";

interface BuyerState {
  authenticated: boolean;
  email?: string;
  starsBalance: number;
  orders: Array<{
    id: string;
    productName: string;
    amountCents: number;
    currency: string;
    status: string;
    createdAt: string;
  }>;
}

export function PurchaseHistoryClient() {
  const [data, setData] = useState<BuyerState | null>(null);

  useEffect(() => {
    fetch("/api/buyer/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d as BuyerState))
      .catch(() => setData({ authenticated: false, starsBalance: 0, orders: [] }));
  }, []);

  if (!data) {
    return (
      <div className="bg-[#FFF9ED] py-20 text-center text-sm text-[#4B5563]">
        Loading your purchases...
      </div>
    );
  }

  if (!data.authenticated) {
    return (
      <section className="bg-[#FFF9ED] py-20 text-[#443B36]">
        <div className="site-container max-w-md text-center">
          <h1 className="font-display text-3xl font-bold text-[#263044]">
            Verify Your Checkout Email
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Purchase history is private. Verify your checkout email with a one-time link to view
            your orders and Stars balance on this device.
          </p>
          <Link href="/recover-purchase" className="btn-primary mt-6 no-underline">
            Restore Purchases via Email
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#FFF9ED] py-14 text-[#443B36]">
      <div className="site-container max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5D6BB] pb-5">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
              Payment History · {data.email}
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#263044]">
              Your Stars &amp; Orders
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-[#D8A746] bg-[#FFF3D9] px-4 py-2.5 text-sm font-bold text-[#A96B16]">
            <Star className="h-4 w-4 fill-[#D8A746] text-[#D8A746]" />
            {data.starsBalance} Stars Available
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5D6BB] bg-white">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5D6BB] bg-[#F4EBDD] text-[#263044]">
                <th className="px-4 py-3 font-bold">Order ID</th>
                <th className="px-4 py-3 font-bold">Item</th>
                <th className="px-4 py-3 font-bold">Amount</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D6BB]">
              {data.orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#85818A]">
                    No orders found yet.
                  </td>
                </tr>
              ) : (
                data.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 14)}</td>
                    <td className="px-4 py-3 font-semibold text-[#263044]">{o.productName}</td>
                    <td className="px-4 py-3">
                      ${(o.amountCents / 100).toFixed(2)} {o.currency.toUpperCase()}
                    </td>
                    <td className="px-4 py-3 uppercase text-xs font-bold text-[#237A57]">
                      {o.status}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#85818A]">{o.createdAt.slice(0, 10)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/pricing" className="btn-primary no-underline">
            View Pricing &amp; Create Calendar
          </Link>
          <Link href="/support" className="btn-secondary no-underline">
            Request a Refund (14-Day Policy)
          </Link>
        </div>
      </div>
    </section>
  );
}
