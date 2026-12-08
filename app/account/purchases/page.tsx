import type { Metadata } from "next";
import { PurchaseHistoryClient } from "@/components/PurchaseHistoryClient";

export const metadata: Metadata = {
  title: "Purchase History",
  robots: { index: false, follow: false },
};

export default function PurchasesPage() {
  return <PurchaseHistoryClient />;
}
