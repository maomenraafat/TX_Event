import { AdminShell } from "../../../components/admin-shell";
import OrderDetail from "./order-detail";

export default function OrderPage() {
  return <AdminShell activePage="Tickets & Orders"><OrderDetail /></AdminShell>;
}
