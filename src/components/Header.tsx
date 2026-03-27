import Link from "next/link";
import { logout } from "@/app/auth/actions";

export default function Header({
  userName,
  backHref,
  backLabel,
  title,
}: {
  userName: string;
  backHref?: string;
  backLabel?: string;
  title?: string;
}) {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {backHref ? (
          <>
            <Link href={backHref} className="text-slate-400 hover:text-slate-600 text-sm transition-colors">
              ← {backLabel ?? "Atrás"}
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-lg font-bold text-slate-800">{title}</span>
          </>
        ) : (
          <Link href="/dashboard" className="text-xl font-bold text-slate-800 hover:text-blue-600 transition-colors">
            🏠 Casa Tasks
          </Link>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden sm:block text-sm text-slate-500">{userName}</span>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Salir
          </button>
        </form>
      </div>
    </header>
  );
}
