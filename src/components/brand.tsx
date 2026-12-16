import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <Image src="/logo.png" alt="" width={28} height={28} priority className="h-7 w-7 object-contain" aria-hidden />
      <span className="text-[15px] font-semibold tracking-tight text-ink-100">KaiWorks</span>
      <span className="hidden text-[12px] text-ink-400 sm:inline">Blueprint Studio</span>
    </Link>
  );
}
