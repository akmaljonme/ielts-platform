import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Sahifa topilmadi" };

/** 404: noto'g'ri yoki o'chirilgan manzil. */
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="glass-4 w-full max-w-xl rounded-[32px] p-7 text-center sm:p-10">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/icons/ai-tutor.webp" alt="" width={160} height={160} className="page-art mx-auto mt-6 h-36 w-36 object-contain sm:h-40 sm:w-40" />
        <div className="num mt-4 text-7xl text-crystal sm:text-8xl">404</div>
        <h1 className="mt-2 text-3xl sm:text-4xl">Bu sahifa topilmadi</h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] text-ink-600">
          Manzil noto&apos;g&apos;ri yozilgan yoki sahifa o&apos;chirilgan bo&apos;lishi mumkin. AI ustoz ham qidirib topolmadi — keling, boshidan boshlaymiz.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-secondary px-6 py-3">
            <ArrowLeft className="h-4 w-4" /> Bosh sahifa
          </Link>
          <Link href="/dashboard" className="btn-primary px-6 py-3">
            <LayoutGrid className="h-4 w-4" /> Mashqlarga o&apos;tish
          </Link>
        </div>
      </div>
    </main>
  );
}
