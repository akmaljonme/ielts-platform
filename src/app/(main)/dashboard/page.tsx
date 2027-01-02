import { studyCatalog } from "@/lib/study-catalog";
import { IeltsHome } from "@/components/home/IeltsHome";
export const metadata = { title: "Bosh sahifa" };
export default function Page() {
  return <IeltsHome catalog={studyCatalog()} />;
}
