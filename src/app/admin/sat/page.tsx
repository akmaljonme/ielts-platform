import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin/AdminPanel";

export const metadata: Metadata = { title: "Admin · SAT", robots: { index: false } };

export default function Page() {
  return <AdminPanel exam="sat" />;
}
