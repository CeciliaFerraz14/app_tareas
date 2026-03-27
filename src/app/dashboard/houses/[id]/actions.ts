"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function createTask(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const house_id = formData.get("house_id") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const assigned_to = formData.get("assigned_to") as string;

  const admin = createAdminClient();
  const { error } = await admin.from("tasks").insert({
    house_id,
    title,
    description: description || null,
    assigned_to: assigned_to || null,
    created_by: user.id,
  });

  if (error) console.error("Error creando tarea:", error.message);

  revalidatePath(`/dashboard/houses/${house_id}`);
}

export async function toggleTask(taskId: string, completed: boolean, houseId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  await admin.from("tasks").update({ completed }).eq("id", taskId);

  revalidatePath(`/dashboard/houses/${houseId}`);
}

export async function deleteTask(taskId: string, houseId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  await admin.from("tasks").delete().eq("id", taskId);

  revalidatePath(`/dashboard/houses/${houseId}`);
}
