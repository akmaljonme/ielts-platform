import type { Metadata } from "next";
import { Geist_Mono, Inter, Source_Serif_4 } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AmbientBackground } from "@/components/glass";

// Inter: toza, zamonaviy shrift — Liquid Glass dizayn tizimi uchun
const body = Inter({ variable: "--font-body", subsets: ["latin", "latin-ext"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — IELTS va SAT tayyorgarlik`, template: `%s · ${BRAND.name}` },
  description: "IELTS va Digital SAT: bosqichma-bosqich mashqlar, haqiqiy imtihonga o'xshash mock testlar va o'zbek tilida tushuntiradigan AI ustoz.",
};

const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" suppressHydrationWarning className={`${body.variable} ${mono.variable} ${serif.variable} h-full`}>
      <head>
        {/* Mavzuni birinchi chizishdan oldin o'rnatadi (miltillash bo'lmasligi uchun) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AmbientBackground />
        {children}
      </body>
    </html>
  );
}
