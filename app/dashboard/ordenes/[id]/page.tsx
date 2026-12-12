import { fetchCurrentUser, fetchOrderRuns, fetchPurchaseById } from "@/app/lib/data";
import { localDay } from "@/app/lib/utils";
import OrderInfo from "@/app/ui/ordenes/order-info";

export async function generateMetadata(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  return { title: `Orden ${decodeURIComponent(id)}` };
}

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const data = await fetchPurchaseById(id);
  const [runs, user] = await Promise.all([fetchOrderRuns(data.arapack_lot), fetchCurrentUser()]);
  const canEdit = user?.role === "admin" || user?.role === "planner";

  return <OrderInfo data={data} runs={runs} today={localDay(new Date())} canEdit={canEdit} />;
}
