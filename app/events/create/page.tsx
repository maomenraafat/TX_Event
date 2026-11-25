import { AdminShell } from "../../components/admin-shell";
import CreateEventForm from "./create-event-form";

export default function CreateEventPage() {
  return <AdminShell activePage="Events"><CreateEventForm /></AdminShell>;
}
