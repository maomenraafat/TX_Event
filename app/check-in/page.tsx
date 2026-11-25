import { AdminShell } from "../components/admin-shell";
import CheckInClient from "./check-in-client";

export default function CheckInPage() {
  return <AdminShell activePage="Check-in"><CheckInClient /></AdminShell>;
}
