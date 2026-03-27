"use client";

import { useRef, useState } from "react";
import { createTask } from "@/app/dashboard/houses/[id]/actions";

type Member = {
  user_id: string;
  full_name: string | null;
  email: string | null;
};

export default function NewTaskForm({
  houseId,
  members,
}: {
  houseId: string;
  members: Member[];
}) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    await createTask(formData);
    formRef.current?.reset();
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border-2 border-dashed border-slate-200 py-3 text-sm text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
      >
        + Añadir tarea
      </button>
    );
  }

  return (
    <form ref={formRef} action={handleSubmit} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <input type="hidden" name="house_id" value={houseId} />

      <input
        name="title"
        type="text"
        required
        autoFocus
        placeholder="Título de la tarea"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <input
        name="description"
        type="text"
        placeholder="Descripción (opcional)"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <select
        name="assigned_to"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Sin asignar</option>
        {members.map((m) => (
          <option key={m.user_id} value={m.user_id}>
            {m.full_name || m.email || "Usuario"}
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 rounded-lg border border-slate-300 py-2 text-sm text-slate-600 hover:bg-slate-100 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Crear tarea
        </button>
      </div>
    </form>
  );
}
