import { Learning } from "@/components/home/Learning";
import { studyCatalog } from "@/lib/study-catalog";

export const metadata = { title: "O‘quv rejasi" };
export default function Page() {
  return <Learning planner catalog={studyCatalog()} />;
}
