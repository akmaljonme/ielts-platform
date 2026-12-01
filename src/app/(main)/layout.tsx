import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { ProPromo } from "@/components/Onboarding";
import { Tour } from "@/components/Tour";
import type { Metadata } from "next";

// Ichki sahifalar hisob talab qiladi — qidiruv tizimlarida ko'rinmaydi
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
      {/* Ro'yxatdan o'tib, so'rovnomani to'ldirgandan keyin bir marta: Pro tariflari */}
      <ProPromo />
      {/* Birinchi kirganda: platforma bo'ylab qisqa sayohat */}
      <Tour />
    </RequireAuth>
  );
}
