import { Suspense } from "react";
import { AdminShell } from "../../components/admin-shell";
import EventDetailsClient from "./event-details-client";

async function EventDetailsFromParams({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventDetailsClient eventId={eventId}/>;
}

export default function EventDetailsPage({ params }: { params: Promise<{ eventId: string }> }) {
  return <AdminShell activePage="Events" showEventSwitcher={false}><Suspense fallback={<div className="event-details__feedback" role="status">Loading event…</div>}><EventDetailsFromParams params={params}/></Suspense></AdminShell>;
}
