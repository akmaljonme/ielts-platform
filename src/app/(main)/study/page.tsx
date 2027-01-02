import { Learning } from "@/components/home/Learning";
import { studyCatalog } from "@/lib/study-catalog";
export const metadata = { title: "Kunlik reja" };
export default function Page() { return <Learning catalog={studyCatalog()} />; }
