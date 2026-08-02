"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import * as notesApi from "@/lib/api/notes";
import { requireAuth } from "@/actions/auth";

export async function createNoteAction(categoryId?: number) {
  await requireAuth();
  const [note, error] = await notesApi.createNote(categoryId);
  if (error || !note) {
    return { error: error?.message ?? "Unable to create note." };
  }
  revalidatePath("/");
  redirect(`/notes/${note.id}`);
}

export async function updateNoteAction(
  id: number,
  payload: Partial<{ title: string; content: string; category_id: number }>,
) {
  await requireAuth();
  const [note, error] = await notesApi.updateNote(id, payload);
  if (error || !note) {
    return { error: error?.message ?? "Unable to update note.", note: null };
  }
  revalidatePath("/");
  revalidatePath(`/notes/${id}`);
  return { error: null, note };
}
