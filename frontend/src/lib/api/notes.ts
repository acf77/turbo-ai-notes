import { api } from "@/lib/api/client";
import type { Note } from "@/lib/api/types";

export function listNotes(categoryId?: number | null) {
  const query = categoryId ? `?category=${categoryId}` : "";
  return api.get<Note[]>(`/api/notes/${query}`);
}

export function getNote(id: number) {
  return api.get<Note>(`/api/notes/${id}/`);
}

export function createNote(categoryId?: number) {
  return api.post<Note>("/api/notes/", {
    body: categoryId ? { category_id: categoryId } : {},
  });
}

export function updateNote(
  id: number,
  payload: Partial<{ title: string; content: string; category_id: number }>,
) {
  return api.patch<Note>(`/api/notes/${id}/`, {
    body: payload,
  });
}
