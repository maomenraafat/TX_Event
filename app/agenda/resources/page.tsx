import { AdminShell } from "../../components/admin-shell";
import AgendaResources from "./resources-view";

export default function AgendaResourcesPage() {
  return <AdminShell activePage="Agenda & Sessions"><AgendaResources /></AdminShell>;
}
