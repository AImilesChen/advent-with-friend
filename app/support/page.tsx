import type { Metadata } from "next";
import { SupportClient } from "@/components/SupportClient";

export const metadata: Metadata = {
  title: "Private Customer Support",
  description:
    "Open a private support ticket for calendar recovery, refund requests, payment questions, or data deletion. No account required.",
  robots: { index: false, follow: false },
};

export default function SupportPage() {
  return <SupportClient />;
}
