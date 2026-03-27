import Link from "next/link";
import { createHouse } from "@/app/dashboard/houses/actions";

export default async function NewHousePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Crear nueva casa</h1>
          <p className="mt-1 text-slate-500 text-sm">
            Dale un nombre a tu hogar o grupo
          </p>
        </div>

        {params.error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {decodeURIComponent(params.error)}
          </div>
        )}

        <form action={createHouse} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Nombre de la casa
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Ej: Piso de la calle Mayor"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3">
            <Link
              href="/dashboard"
              className="flex-1 rounded-lg border border-slate-300 py-2.5 text-center text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Crear casa
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
