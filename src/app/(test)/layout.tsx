import { RequireAuth } from "@/components/RequireAuth";
import type { Metadata } from "next";

// Ichki sahifalar hisob talab qiladi — qidiruv tizimlarida ko'rinmaydi
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Test ekranlari: kulrang fon, oq bloklar — haqiqiy imtihon kabi sokin. Faqat hisobga kirganlar uchun. */
export default function TestLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-ink-100">{children}</div>
    </RequireAuth>
  );
}
