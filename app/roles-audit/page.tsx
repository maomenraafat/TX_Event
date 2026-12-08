import "./roles-audit.css";
import { AdminShell } from "../components/admin-shell";
import RolesAuditClient from "./roles-audit-client";

export default function RolesAuditPage() {
  return <AdminShell activePage="Roles & Audit"><RolesAuditClient /></AdminShell>;
}
