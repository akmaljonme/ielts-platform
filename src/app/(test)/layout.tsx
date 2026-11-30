import { RequireAuth } from "@/components/RequireAuth";

/** Test ekranlari: kulrang fon, oq bloklar — haqiqiy imtihon kabi sokin. Faqat hisobga kirganlar uchun. */
export default function TestLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-ink-100">{children}</div>
    </RequireAuth>
  );
}
