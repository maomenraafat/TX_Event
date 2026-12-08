import { AdminShell } from "../../components/admin-shell";
import SpeakersImport from "./speakers-import";

export default function SpeakersImportPage() {
  return <AdminShell activePage="Speakers & Exhibitors"><SpeakersImport /></AdminShell>;
}
