import type { Metadata } from "next";
import { TeacherPanel } from "@/components/admin/TeacherPanel";

export const metadata: Metadata = { title: "O'qituvchi paneli", robots: { index: false } };

export default function Page() {
  return <TeacherPanel />;
}
