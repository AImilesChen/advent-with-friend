import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-[#FFF9ED] py-20 text-[#443B36]">
      <div className="site-container max-w-xl text-center">
        <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">404 · Page Not Found</p>
        <h1 className="font-display mt-2 text-3xl font-bold text-[#263044] sm:text-4xl">
          This Surprise Door Doesn&apos;t Exist
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          The page or calendar link you opened may have been mistyped, removed, or expired. You can
          start a fresh 24-door calendar free in 30 seconds.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary no-underline">
            Create My Free Calendar
          </Link>
          <Link href="/help" className="btn-secondary no-underline">
            Visit Help Center
          </Link>
        </div>
      </div>
    </section>
  );
}
