import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Header from "@/components/Header";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = user.user_metadata?.full_name || user.email || "Usuario";
  const admin = createAdminClient();

  const { data: memberships } = await admin
    .from("house_members")
    .select("role, houses(id, name, created_at)")
    .eq("user_id", user.id);

  const houses = (memberships ?? []).map((m) => ({
    ...(m.houses as { id: string; name: string; created_at: string }),
    role: m.role,
  }));

  // Contar tareas pendientes por casa
  const housesWithTasks = await Promise.all(
    houses.map(async (house) => {
      const { count } = await admin
        .from("tasks")
        .select("*", { count: "exact", head: true })
        .eq("house_id", house.id)
        .eq("completed", false);
      return { ...house, pendingCount: count ?? 0 };
    })
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <Header userName={name} />

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Mis casas</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {houses.length === 0
                ? "Crea tu primera casa para empezar"
                : `${houses.length} casa${houses.length > 1 ? "s" : ""}`}
            </p>
          </div>
          <Link
            href="/dashboard/houses/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm"
          >
            + Nueva casa
          </Link>
        </div>

        {housesWithTasks.length === 0 ? (
          <div className="rounded-2xl bg-white border-2 border-dashed border-slate-200 p-12 text-center space-y-4">
            <p className="text-5xl">🏡</p>
            <p className="font-semibold text-slate-700 text-lg">Aún no tienes ninguna casa</p>
            <p className="text-sm text-slate-400">Crea una para empezar a gestionar tareas con tu familia o compañeros</p>
            <Link
              href="/dashboard/houses/new"
              className="inline-block mt-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Crear mi primera casa
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {housesWithTasks.map((house) => (
              <li key={house.id}>
                <Link
                  href={`/dashboard/houses/${house.id}`}
                  className="group block rounded-2xl bg-white border border-slate-200 p-6 hover:border-blue-300 hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                      🏠 {house.name}
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      house.role === "owner"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {house.role === "owner" ? "Propietario" : "Miembro"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    {house.pendingCount > 0 ? (
                      <span className="text-amber-600 font-medium">
                        {house.pendingCount} tarea{house.pendingCount > 1 ? "s" : ""} pendiente{house.pendingCount > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="text-green-600 font-medium">✓ Todo al día</span>
                    )}
                    <span className="text-slate-400">
                      {new Date(house.created_at).toLocaleDateString("es-ES")}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
