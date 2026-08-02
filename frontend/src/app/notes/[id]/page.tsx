import { notFound, redirect } from "next/navigation";

import { NoteEditor } from "@/components/note-editor";
import { listCategories } from "@/lib/api/categories";
import { getNote } from "@/lib/api/notes";
import { getAccessToken } from "@/lib/auth/cookies";

type NotePageProps = {
  params: Promise<{ id: string }>;
};

export default async function NotePage({ params }: NotePageProps) {
  const access = await getAccessToken();
  if (!access) redirect("/login");

  const { id } = await params;
  const noteId = Number(id);
  if (!Number.isFinite(noteId)) notFound();

  const [[note, noteError], [categories]] = await Promise.all([
    getNote(noteId),
    listCategories(),
  ]);

  if (noteError || !note) notFound();

  return <NoteEditor note={note} categories={categories ?? []} />;
}
