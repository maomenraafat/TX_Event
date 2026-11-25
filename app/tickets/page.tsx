import { AdminShell } from "../components/admin-shell";
import TicketsClient from "./tickets-client";

export default function TicketsPage() {
  return <AdminShell activePage="Tickets & Orders"><TicketsClient /></AdminShell>;
}
