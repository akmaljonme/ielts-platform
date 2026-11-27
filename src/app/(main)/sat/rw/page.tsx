import { satHubData } from "@/content/sat";
import { SatHub } from "@/components/sat/SatHub";
export const metadata = { title: "SAT RW" };
export default function Page() {
  return <SatHub section="rw" data={satHubData()} />;
}
