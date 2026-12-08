import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment Received",
  robots: { index: false, follow: false },
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ return?: string }>;
}) {
  const { return: returnPath } = await searchParams;
  const safeReturn = returnPath && returnPath.startsWith("/") ? returnPath : "/shop";

  return (
    <section className="bg-[#FFF9ED] py-20 text-[#443B36]">
      <div className="site-container max-w-xl text-center">
        <span className="inline-block rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#237A57]">
          Checkout Complete
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#263044]">
          Thank You for Your Purchase!
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          Your Stars or upgrade are granted automatically as soon as Stripe confirms your payment
          via webhook (usually within a few seconds). To use or view your purchases on this browser
          or another device, restore them anytime using your checkout email.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/recover-purchase" className="btn-primary no-underline">
            Restore Purchases on This Device
          </Link>
          <Link href={safeReturn} className="btn-secondary no-underline">
            Return to Previous Page
          </Link>
        </div>
      </div>
    </section>
  );
}
