import type { Metadata } from "next";
import { RecoverPurchaseClient } from "@/components/RecoverPurchaseClient";

export const metadata: Metadata = {
  title: "Recover Purchases",
  robots: { index: false, follow: false },
};

export default async function RecoverPurchasePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <RecoverPurchaseClient initialError={error} />;
}
