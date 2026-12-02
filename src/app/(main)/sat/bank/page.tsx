import { satHubData } from "@/content/sat";
import { SatBank } from "@/components/sat/SatBank";
export const metadata = { title: "Question Bank" };
export default function Page() {
  return <SatBank data={satHubData()} />;
}
