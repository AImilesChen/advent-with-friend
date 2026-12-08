import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment Canceled",
  robots: { index: false, follow: false },
};

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ return?: string }>;
}) {
  const { return: returnPath } = await searchParams;
  const safeReturn = returnPath && returnPath.startsWith("/") ? returnPath : "/shop";

  return (
    <section className="bg-[#FFF9ED] py-20 text-[#443B36]">
      <div className="site-container max-w-xl text-center">
        <p className="text-xs font-bold tracking-wider text-[#A96B16] uppercase">
          Payment Canceled
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold text-[#263044]">
          No Charge Was Made
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          You canceled checkout before completing payment. Any note draft you wrote is still saved
          in your browser, and you can always send notes free with Classic wrap.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={safeReturn} className="btn-primary no-underline">
            Go Back
          </Link>
          <Link href="/" className="btn-secondary no-underline">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
