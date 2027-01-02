import { Container, PageHeader } from "@/components/AppShell";
import { Recordings } from "@/components/Recordings";

export const metadata = { title: "Yozuvlarim" };

export default function Page() {
  return (
    <Container className="max-w-4xl">
      <PageHeader eyebrow="Shadowing" title="Yozuvlarim" desc="Speaking mock va shadowing mashqlaridagi barcha ovoz yozuvlaringiz. O'sishingizni kuzatish uchun eski yozuvlarni qayta tinglang." />
      <Recordings />
    </Container>
  );
}
