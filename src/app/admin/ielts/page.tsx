import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin/AdminPanel";

export const metadata: Metadata = { title: "Admin · IELTS", robots: { index: false } };

export default function Page() {
  return <AdminPanel exam="ielts" />;
}
