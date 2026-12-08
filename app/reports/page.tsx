import { AdminShell } from "../components/admin-shell";
import ReportsHome from "./reports-home";

export default function ReportsPage() {
  return <AdminShell activePage="Reports & Analytics"><ReportsHome /></AdminShell>;
}
