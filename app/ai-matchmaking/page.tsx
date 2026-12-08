import { AdminShell } from "../components/admin-shell";
import MatchmakingClient from "./matchmaking-client";

export default function MatchmakingPage() {
  return <AdminShell activePage="AI Matchmaking"><MatchmakingClient /></AdminShell>;
}
