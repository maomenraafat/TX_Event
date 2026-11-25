import { AdminShell } from "../components/admin-shell";
import CopilotClient from "./copilot-client";

export default function CopilotPage() {
  return <AdminShell activePage="AI Copilot"><CopilotClient /></AdminShell>;
}
