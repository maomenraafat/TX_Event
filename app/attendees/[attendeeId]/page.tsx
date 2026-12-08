import { Suspense } from "react";
import { AdminShell } from "../../components/admin-shell";
import AttendeeProfile from "./attendee-profile";

async function AttendeeProfileFromParams({ params }: { params: Promise<{ attendeeId: string }> }) {
  const { attendeeId } = await params;
  return <AttendeeProfile userId={attendeeId} />;
}

export default function AttendeeProfilePage({ params }: { params: Promise<{ attendeeId: string }> }) {
  return <AdminShell activePage="Registration & Attendees"><Suspense fallback={<p role="status">Loading attendee…</p>}><AttendeeProfileFromParams params={params} /></Suspense></AdminShell>;
}
