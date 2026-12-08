import { Suspense } from "react";
import { AdminShell } from "../../../components/admin-shell";
import EventEditClient from "./event-edit-client";

async function EventEditFromParams({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventEditClient eventId={eventId}/>;
}

export default function EditEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  return <AdminShell activePage="Events"><Suspense fallback={<div className="event-edit-feedback" role="status">Loading event editor…</div>}><EventEditFromParams params={params}/></Suspense></AdminShell>;
}
