import { AdminShell } from "../components/admin-shell";
import AgendaClient from "./agenda-view";

export default function AgendaPage() {
  return <AdminShell activePage="Agenda & Sessions"><AgendaClient /></AdminShell>;
}
