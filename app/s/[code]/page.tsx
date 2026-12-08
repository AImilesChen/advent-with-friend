import type { Metadata } from "next";
import { FriendCalendarClient } from "@/components/FriendCalendarClient";

export const metadata: Metadata = {
  title: "Leave a Secret Note",
  robots: { index: false, follow: false },
};

export default async function FriendCalendarPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <FriendCalendarClient code={code} />;
}
