import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Brand } from "@/components/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: "KaiWorks Blueprint Studio",
  description: "Rancang blueprint server Discord, pratinjau hasilnya, lalu bangun lewat bot KaiWorks.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh bg-ink-900 text-ink-100 antialiased">
        <header className="sticky top-0 z-40 border-b border-white/8 bg-ink-900/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center px-5 sm:px-8">
            <Brand />
          </div>
        </header>
        <main className="animate-rise mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8">{children}</main>
        <footer className="mx-auto max-w-[1440px] px-5 pb-8 sm:px-8">
          <div className="border-t border-white/8 pt-4 font-mono text-[11px] text-ink-400">
            KaiWorks Discord Bot • Created By K4X
          </div>
        </footer>
      </body>
    </html>
  );
}
