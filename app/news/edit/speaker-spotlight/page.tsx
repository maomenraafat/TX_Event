import { AdminShell } from "../../../components/admin-shell";
import NewsItemEditor from "./news-item-editor";

export default function NewsItemEditPage() {
  return <AdminShell activePage="News & Editorial"><NewsItemEditor /></AdminShell>;
}
