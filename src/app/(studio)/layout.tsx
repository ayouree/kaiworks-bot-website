import {Brand} from "@/components/brand";
import {LanguageSwitcher} from "@/components/language-switcher";

export default function StudioLayout({children}: {children: React.ReactNode}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/8 bg-ink-900/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center px-5 sm:px-8">
          <Brand />
          <div className="ml-auto flex items-center gap-3">
            <LanguageSwitcher />
          </div>
        </div>
      </header>
      <main className="animate-rise mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8">{children}</main>
      <footer className="mx-auto max-w-[1440px] px-5 pb-8 sm:px-8">
        <div className="border-t border-white/8 pt-4 font-mono text-[11px] text-ink-400">
          KaiWorks Discord Bot · Created By K4X
        </div>
      </footer>
    </>
  );
}
