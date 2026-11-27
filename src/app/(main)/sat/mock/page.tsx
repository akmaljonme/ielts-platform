import { satHubData } from "@/content/sat";
import { SatMockList } from "@/components/sat/SatMockList";
export const metadata = { title: "SAT Mock" };
export default function Page() {
  return <SatMockList data={satHubData()} />;
}
