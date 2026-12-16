import Link from "next/link";

/** Marka datar: tumpukan lapisan (struktur server), tanpa tile atau gradien. */
function Mark() {
  return (
    <span className="flex w-4 flex-col gap-[3px]" aria-hidden>
      <span className="h-[3px] w-4 rounded-full bg-ink-100" />
      <span className="h-[3px] w-3 rounded-full bg-ink-300" />
      <span className="h-[3px] w-2 rounded-full bg-ink-400" />
    </span>
  );
}

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <Mark />
      <span className="text-[15px] font-semibold tracking-tight text-ink-100">KaiWorks</span>
      <span className="hidden text-[12px] text-ink-400 sm:inline">Blueprint Studio</span>
    </Link>
  );
}
