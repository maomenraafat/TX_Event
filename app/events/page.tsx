import { AdminShell } from "../components/admin-shell";
import EventsClient from "./events-client";

export default function EventsPage() {
  return <AdminShell activePage="Events"><EventsClient /></AdminShell>;
}
