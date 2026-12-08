import type { Metadata } from "next";
import { CommunityClient } from "@/components/CommunityClient";

export const metadata: Metadata = {
  title: "Questions and Ideas Community",
  description:
    "Ask questions, suggest new holiday themes or features, and share feedback with the Advent With Friend community. No signup required.",
  alternates: { canonical: "/community" },
};

export default function CommunityPage() {
  return <CommunityClient />;
}
