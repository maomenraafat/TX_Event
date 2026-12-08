import "./registrations-denied.css";
import { AdminShell } from "../../components/admin-shell";
import RegistrationsReport from "./registrations-report";

export default function RegistrationsReportPage() {
  return <AdminShell activePage="Reports & Analytics"><RegistrationsReport /></AdminShell>;
}
