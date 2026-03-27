"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function createHouse(formData: FormData) {
  // Verificar usuario con cliente normal
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = formData.get("name") as string;
  const admin = createAdminClient();

  // Crear la casa con cliente admin (evita problemas de RLS)
  const { data: house, error } = await admin
    .from("houses")
    .insert({ name, created_by: user.id })
    .select()
    .single();

  if (error) {
    return redirect(`/dashboard/houses/new?error=${encodeURIComponent(error.message)}`);
  }

  // Añadir al creador como owner
  await admin.from("house_members").insert({
    house_id: house.id,
    user_id: user.id,
    role: "owner",
  });

  revalidatePath("/dashboard");
  redirect(`/dashboard/houses/${house.id}`);
}

export async function addMember(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const house_id = formData.get("house_id") as string;
  const email = (formData.get("email") as string).trim().toLowerCase();
  const admin = createAdminClient();

  // Buscar el usuario por email en profiles
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .single();

  if (!profile) {
    return redirect(
      `/dashboard/houses/${house_id}?error=${encodeURIComponent("No existe ningún usuario con ese email")}`
    );
  }

  // Comprobar que no es ya miembro
  const { data: existing } = await admin
    .from("house_members")
    .select("id")
    .eq("house_id", house_id)
    .eq("user_id", profile.id)
    .single();

  if (existing) {
    return redirect(
      `/dashboard/houses/${house_id}?error=${encodeURIComponent("Ese usuario ya es miembro de esta casa")}`
    );
  }

  await admin.from("house_members").insert({
    house_id,
    user_id: profile.id,
    role: "member",
  });

  revalidatePath(`/dashboard/houses/${house_id}`);
  redirect(`/dashboard/houses/${house_id}`);
}
