"use server";

import { revalidatePath } from "next/cache";
import { revalidateMenu } from "@/lib/api/revalidate";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/api/auth";

function mustText(v: FormDataEntryValue | null, fieldName: string) {
  const s = String(v ?? "").trim();
  if (!s) throw new Error(`Campo obbligatorio: ${fieldName}`);
  return s;
}

export async function createTagAction(formData: FormData) {
  const { db } = await requireAdmin();

  const label_it = mustText(formData.get("label_it"), "label_it");
  const label_en = mustText(formData.get("label_en"), "label_en");

  const { data, error } = await db
    .from("tags")
    .insert({ label_it, label_en })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/admin/tags");
  revalidateMenu();
  redirect(`/admin/tags/${data.id}?saved=1`);
}

export async function updateTagAction(tagId: string, formData: FormData) {
  const { db } = await requireAdmin();

  const label_it = mustText(formData.get("label_it"), "label_it");
  const label_en = mustText(formData.get("label_en"), "label_en");

  const { error } = await db
    .from("tags")
    .update({ label_it, label_en })
    .eq("id", tagId);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/tags");
  revalidateMenu();
  redirect(`/admin/tags/${tagId}?saved=1`);
}

export async function deleteTagAction(tagId: string) {
  const { db } = await requireAdmin();

  // cancella join piatti-tag
  await db.from("dish_tags").delete().eq("tag_id", tagId);

  const { error } = await db.from("tags").delete().eq("id", tagId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/tags");
  revalidateMenu();
  redirect("/admin/tags");
}
