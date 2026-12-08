import { AdminShell } from "../../../components/admin-shell";
import BusinessPassEditor from "./business-pass-editor";

export default function BusinessPassPage() {
  return <AdminShell activePage="Tickets & Orders"><BusinessPassEditor /></AdminShell>;
}
