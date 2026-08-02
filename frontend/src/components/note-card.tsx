import Link from "next/link";
import type { Note } from "@/lib/api/types";
import { formatNoteDate } from "@/lib/dates";

type NoteCardProps = {
  note: Note;
};

export function NoteCard({ note }: NoteCardProps) {
  return (
    <Link
      href={`/notes/${note.id}`}
      className="note-card"
      style={{ backgroundColor: note.category.color }}
    >
      <div className="note-card-top">
        <time dateTime={note.updated_at}>{formatNoteDate(note.updated_at)}</time>
        <span>{note.category.name}</span>
      </div>
      <h2>{note.title || "Untitled"}</h2>
      <p>{note.content || "No content yet…"}</p>
    </Link>
  );
}
