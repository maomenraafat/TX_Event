import { AdminShell } from "../../../components/admin-shell";
import SpeakerEdit from "./speaker-edit";

export default function SpeakerEditPage() {
  return <AdminShell activePage="Speakers & Exhibitors"><SpeakerEdit /></AdminShell>;
}
