import type { Metadata } from "next";
import { ManageCalendarClient } from "@/components/ManageCalendarClient";

export const metadata: Metadata = {
  title: "Manage Your Calendar",
  robots: { index: false, follow: false },
};

export default async function ManageCalendarPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ManageCalendarClient token={token} />;
}
