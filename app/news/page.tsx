import "./news-queue-error.css";
import { AdminShell } from "../components/admin-shell";
import NewsClient from "./news-client";

export default function NewsPage() {
  return <AdminShell activePage="News & Editorial"><NewsClient /></AdminShell>;
}
