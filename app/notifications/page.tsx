import { AdminShell } from "../components/admin-shell";
import NotificationsCompose from "./notifications-compose";

export default function NotificationsPage() {
  return <AdminShell activePage="Notifications"><NotificationsCompose /></AdminShell>;
}
