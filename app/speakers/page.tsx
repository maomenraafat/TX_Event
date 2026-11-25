import { AdminShell } from "../components/admin-shell";
import SpeakersClient from "./speakers-client";

export default function SpeakersPage() {
  return <AdminShell activePage="Speakers & Exhibitors"><SpeakersClient /></AdminShell>;
}
