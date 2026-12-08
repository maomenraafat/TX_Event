import "./attendees-loading.css";
import { AdminShell } from "../components/admin-shell";
import AttendeesClient from "./attendees-client";

export default function AttendeesPage() {
  return <AdminShell activePage="Registration & Attendees"><AttendeesClient /></AdminShell>;
}
