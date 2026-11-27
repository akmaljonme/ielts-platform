import type { Metadata } from "next";
import { Fraunces, Instrument_Sans, Source_Serif_4 } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "katex/dist/katex.min.css";
import "./globals.css";

const display = Fraunces({ variable: "--font-display", subsets: ["latin", "latin-ext"], axes: ["opsz", "SOFT"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin", "latin-ext"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — IELTS va SAT tayyorgarlik`, template: `%s · ${BRAND.name}` },
  description: "IELTS va Digital SAT: bosqichma-bosqich mashqlar, haqiqiy imtihonga o'xshash mock testlar va o'zbek tilida tushuntiradigan AI ustoz.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${display.variable} ${body.variable} ${serif.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
