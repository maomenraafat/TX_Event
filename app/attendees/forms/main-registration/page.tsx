import { AdminShell } from "../../../components/admin-shell";
import RegistrationFormEditor from "./registration-form-editor";

export default function MainRegistrationFormPage() {
  return <AdminShell activePage="Registration & Attendees"><RegistrationFormEditor /></AdminShell>;
}
