import {redirect} from "next/navigation";
import {getTranslations} from "next-intl/server";
import {auth, signIn} from "@/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{expired?: string}>;
}) {
  const {expired} = await searchParams;

  if (!expired && (await auth())) redirect("/dashboard");

  const t = await getTranslations("login");

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-6">
      <h1 className="text-[28px] font-medium tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-center text-sm text-ink-300">
        {expired ? t("expired") : t("subtitle")}
      </p>
      <form
        className="mt-8"
        action={async () => {
          "use server";
          await signIn("discord", {redirectTo: "/dashboard"});
        }}
      >
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#5865F2] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          {t("button")}
        </button>
      </form>
    </main>
  );
}
