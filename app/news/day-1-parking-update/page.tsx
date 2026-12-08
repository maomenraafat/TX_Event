import { AdminShell } from "../../components/admin-shell";
import PublishedItemHistory from "./published-item-history";

export default function PublishedNewsItemPage() {
  return <AdminShell activePage="News & Editorial"><PublishedItemHistory /></AdminShell>;
}
