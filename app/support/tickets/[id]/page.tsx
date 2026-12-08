import type { Metadata } from "next";
import { TicketDetailClient } from "@/components/TicketDetailClient";

export const metadata: Metadata = {
  title: "Private Support Ticket",
  robots: { index: false, follow: false },
};

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  return <TicketDetailClient ticketNumber={id} token={token || ""} />;
}
