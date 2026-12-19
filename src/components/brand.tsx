import Image from "next/image";
import Link from "next/link";

export function Brand({compact = false}: {compact?: boolean}) {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <Image src="/logo.png" alt="" width={28} height={28} priority className="h-7 w-7 object-contain" aria-hidden />
      <span className="text-[15px] font-semibold tracking-tight text-ink-100">KaiWorks</span>
      {!compact ? <span className="hidden text-[12px] text-ink-400 sm:inline">Control Panel</span> : null}
    </Link>
  );
}
