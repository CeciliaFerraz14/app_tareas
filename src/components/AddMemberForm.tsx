"use client";

import { useState, useRef } from "react";
import { addMember } from "@/app/dashboard/houses/actions";

export default function AddMemberForm({ houseId }: { houseId: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    await addMember(formData);
    formRef.current?.reset();
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-blue-600 hover:underline"
      >
        + Añadir miembro
      </button>
    );
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex gap-2 mt-2">
      <input type="hidden" name="house_id" value={houseId} />
      <input
        name="email"
        type="email"
        required
        autoFocus
        placeholder="email@ejemplo.com"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
      >
        Añadir
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
      >
        Cancelar
      </button>
    </form>
  );
}
