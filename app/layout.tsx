import type { Metadata } from "next";
import { CookieAnalytics } from "@/components/CookieAnalytics";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Free Online Advent Calendar for Friends | Advent With Friend",
    template: "%s | Advent With Friend",
  },
  description:
    "Create a 24-door online advent calendar in 30 seconds. Share one link so friends drop secret notes that unlock daily in December. Free, no signup.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: "Fill 24 Christmas Doors With Friends' Notes | Advent With Friend",
    description:
      "Make a 24-door or 12-day online advent calendar in 30 seconds. Share one link so friends drop secret wishes that unlock one morning at a time.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Advent With Friend" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fill 24 Christmas Doors With Friends' Notes",
    description: "Create a free 24-door online advent calendar for friends in 30 seconds. No signup.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieAnalytics />
      </body>
    </html>
  );
}
