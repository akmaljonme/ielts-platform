import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { ProPromo } from "@/components/Onboarding";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
      {/* Ro'yxatdan o'tib, so'rovnomani to'ldirgandan keyin bir marta: Pro tariflari */}
      <ProPromo />
    </RequireAuth>
  );
}
