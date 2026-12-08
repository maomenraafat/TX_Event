import { AdminShell } from "../../../../components/admin-shell";
import SessionEdit from "./session-edit";

export default function EditSessionPage() {
  return <AdminShell activePage="Agenda & Sessions"><SessionEdit /></AdminShell>;
}
