import { SiteStyle } from "@/components/SiteStyle";
import type { Metadata } from "next";
import { Fredoka, Geist_Mono, Inter, Source_Serif_4 } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { AmbientBackground } from "@/components/glass";
import { EscapeCloses, NavProgress } from "@/components/Loading";

// Inter: toza, zamonaviy shrift — Liquid Glass dizayn tizimi uchun
const body = Inter({ variable: "--font-body", subsets: ["latin", "latin-ext"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], preload: false });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], preload: false });
// Yumaloq "pufak" harflar — SAT bosh sahifasidagi yirik salomlashuv uchun
const bubble = Fredoka({ variable: "--font-bubble", subsets: ["latin"], weight: ["700"], preload: false });

const TITLE = `${BRAND.name} — IELTS va SAT tayyorgarlik`;
const DESCRIPTION =
  "IELTS va Digital SAT: bosqichma-bosqich mashqlar, haqiqiy imtihonga o'xshash mock testlar va o'zbek tilida tushuntiradigan AI ustoz.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s · ${BRAND.name}` },
  description: DESCRIPTION,
  applicationName: BRAND.name,
  keywords: ["IELTS", "SAT", "Digital SAT", "IELTS mock", "SAT mock", "IELTS tayyorgarlik", "SAT tayyorgarlik", "AI ustoz", "Reading", "Listening", "Writing", "Speaking", "Xorazmiy", "Khiva"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "uz_UZ",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Mavzu + mavsum: 1-dekabrdan 15-yanvargacha "qish" (qalpoq va qor) avtomatik yoqiladi.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;var d=new Date(),m=d.getMonth(),n=d.getDate();if((m===11&&n>=1)||(m===0&&n<=15))document.documentElement.dataset.season="winter"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" suppressHydrationWarning className={`${body.variable} ${mono.variable} ${serif.variable} ${bubble.variable} h-full`}>
      <head>
        {/* Mavzuni birinchi chizishdan oldin o'rnatadi (miltillash bo'lmasligi uchun) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SiteStyle />
        <AmbientBackground />
        <NavProgress />
        <EscapeCloses />
        {children}
      </body>
    </html>
  );
}
