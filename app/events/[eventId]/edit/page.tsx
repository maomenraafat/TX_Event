import { AdminShell } from "../../../components/admin-shell";
import EventEditClient from "./event-edit-client";

export default function EditEventPage() {
  return <AdminShell activePage="Events"><EventEditClient /></AdminShell>;
}
