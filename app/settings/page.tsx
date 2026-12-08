import "./settings.css";
import { AdminShell } from "../components/admin-shell";
import SettingsClient from "./settings-client";

export default function SettingsPage() {
  return <AdminShell activePage="Settings"><SettingsClient /></AdminShell>;
}
