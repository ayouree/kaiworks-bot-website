"use client";

import {useLocale} from "next-intl";
import {useRouter} from "next/navigation";
import {LOCALE_COOKIE, LOCALES, type Locale} from "@/i18n/locale";
import {cn} from "@/lib/utils";

const LABELS: Record<Locale, string> = {id: "ID", en: "EN"};

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();

  function change(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="flex items-center rounded-md border border-white/8 p-0.5">
      {LOCALES.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => change(item)}
          className={cn(
            "rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors",
            locale === item
              ? "bg-white/10 text-ink-100"
              : "text-ink-400 hover:text-ink-100",
          )}
          aria-pressed={locale === item}
        >
          {LABELS[item]}
        </button>
      ))}
    </div>
  );
}
