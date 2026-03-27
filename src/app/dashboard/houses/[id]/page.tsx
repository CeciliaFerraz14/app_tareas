import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import NewTaskForm from "@/components/NewTaskForm";
import TaskItem from "@/components/TaskItem";
import AddMemberForm from "@/components/AddMemberForm";
import Header from "@/components/Header";

export default async function HousePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();

  const { data: house } = await admin
    .from("houses")
    .select("*")
    .eq("id", id)
    .single();

  if (!house) redirect("/dashboard");

  // Miembros
  const { data: membersRaw } = await admin
    .from("house_members")
    .select("user_id, role")
    .eq("house_id", id);

  const memberIds = (membersRaw ?? []).map((m) => m.user_id);

  // Perfiles de los miembros
  const { data: profilesRaw } = await admin
    .from("profiles")
    .select("id, full_name, email")
    .in("id", memberIds.length > 0 ? memberIds : ["none"]);

  const members = (membersRaw ?? []).map((m) => {
    const profile = (profilesRaw ?? []).find((p) => p.id === m.user_id);
    return {
      user_id: m.user_id,
      role: m.role,
      full_name: profile?.full_name ?? null,
      email: profile?.email ?? null,
    };
  });

  // Tareas
  const { data: tasksRaw } = await admin
    .from("tasks")
    .select("*")
    .eq("house_id", id)
    .order("created_at", { ascending: true });

  const tasks = (tasksRaw ?? []).map((t) => ({
    ...t,
    assignee_name: members.find((m) => m.user_id === t.assigned_to)?.full_name
      ?? members.find((m) => m.user_id === t.assigned_to)?.email
      ?? null,
  }));

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const isOwner = house.created_by === user.id;

  const userName = user.user_metadata?.full_name || user.email || "Usuario";

  return (
    <main className="min-h-screen bg-slate-50">
      <Header
        userName={userName}
        backHref="/dashboard"
        backLabel="Dashboard"
        title={`🏠 ${house.name}`}
      />

      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {decodeURIComponent(error)}
          </div>
        )}

        {/* Tareas pendientes */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-700">
              Tareas pendientes
              {pending.length > 0 && (
                <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-600">
                  {pending.length}
                </span>
              )}
            </h2>
          </div>

          {pending.length === 0 ? (
            <p className="text-sm text-slate-400">¡Todo al día! No hay tareas pendientes.</p>
          ) : (
            <ul>
              {pending.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </ul>
          )}

          <NewTaskForm houseId={id} members={members} />
        </section>

        {/* Tareas completadas */}
        {completed.length > 0 && (
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-400">
              Completadas ({completed.length})
            </h2>
            <ul>
              {completed.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </ul>
          </section>
        )}

        {/* Miembros */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-700">Miembros</h2>
            {isOwner && <AddMemberForm houseId={id} />}
          </div>
          <ul className="space-y-2">
            {members.map((m) => (
              <li key={m.user_id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{m.full_name || m.email || "Usuario"}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  m.role === "owner" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                }`}>
                  {m.role === "owner" ? "Propietario" : "Miembro"}
                </span>
              </li>
            ))}
          </ul>
        </section>

      </div>
    </main>
  );
}
