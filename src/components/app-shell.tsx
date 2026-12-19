import Link from "next/link";
import type {ReactNode} from "react";
import {LayoutDashboard, Palette} from "lucide-react";
import {useTranslations} from "next-intl";
import {signOut} from "@/auth";
import {Brand} from "@/components/brand";
import {LanguageSwitcher} from "@/components/language-switcher";

export function AppShell({
  children,
  user,
}: {
  children: ReactNode;
  user: {name: string; image?: string | null};
}) {
  const t = useTranslations("nav");

  const items = [
    {href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard},
    {href: "/", label: t("blueprint"), icon: Palette},
  ];

  return (
    <div className="flex min-h-dvh bg-ink-950">
      <aside className="hidden w-60 shrink-0 border-r border-white/8 bg-ink-900 p-4 md:flex md:flex-col">
        <Brand compact />
        <nav className="mt-8 flex flex-col gap-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-100"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-lg border border-white/8 bg-ink-850 p-3 font-mono text-[11px] text-ink-400">
          KaiWorks v2.0
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-3 border-b border-white/8 bg-ink-900/80 px-4 backdrop-blur sm:px-6">
          <div className="md:hidden">
            <Brand compact />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <LanguageSwitcher />
            <div className="flex items-center gap-2">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" className="h-7 w-7 rounded-full" />
              ) : null}
              <span className="hidden text-[12px] text-ink-300 sm:inline">{user.name}</span>
              <form
                action={async () => {
                  "use server";
                  await signOut({redirectTo: "/login"});
                }}
              >
                <button
                  type="submit"
                  className="rounded-md border border-white/8 px-2 py-1 text-[11px] text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-100"
                >
                  {t("logout")}
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
