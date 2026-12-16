import Link from "next/link";

export default function NotFound() {
  return (
    <div className="registration-marks mx-auto mt-10 max-w-md rounded-xl border border-white/8 bg-ink-850 px-6 py-16 text-center">
      <p className="font-mono text-[11px] text-ink-400">404</p>
      <h1 className="mt-2 text-lg font-medium text-ink-100">Blueprint tidak ditemukan</h1>
      <p className="mt-1 text-[13px] text-ink-400">Mungkin sudah dihapus, atau tautannya salah.</p>
      <Link
        href="/"
        className="mt-5 inline-flex h-9 items-center rounded-lg bg-ink-100 px-4 text-[13px] font-medium text-ink-950 transition-colors duration-150 hover:bg-white"
      >
        Kembali ke daftar blueprint
      </Link>
    </div>
  );
}
