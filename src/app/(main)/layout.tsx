import { AppShell } from "@/components/AppShell";
import { FlyingBanner } from "@/components/FlyingBanner";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <FlyingBanner />
    </AppShell>
  );
}
