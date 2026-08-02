"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";

import { updateNoteAction } from "@/actions/notes";
import type { Category, Note } from "@/lib/api/types";
import { formatNoteDate } from "@/lib/dates";

type NoteEditorProps = {
  note: Note;
  categories: Category[];
};

export function NoteEditor({ note, categories }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [categoryId, setCategoryId] = useState(note.category.id);
  const [updatedAt, setUpdatedAt] = useState(note.updated_at);
  const [pending, startTransition] = useTransition();
  const skipFirst = useRef(true);

  const activeCategory = useMemo(
    () => categories.find((category) => category.id === categoryId) ?? note.category,
    [categories, categoryId, note.category],
  );

  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }

    const handle = window.setTimeout(() => {
      startTransition(async () => {
        const result = await updateNoteAction(note.id, {
          title,
          content,
          category_id: categoryId,
        });
        if (result.note) {
          setUpdatedAt(result.note.updated_at);
        }
      });
    }, 400);

    return () => window.clearTimeout(handle);
  }, [title, content, categoryId, note.id]);

  return (
    <section
      className="editor-shell"
      style={{ backgroundColor: activeCategory.color }}
    >
      <header className="editor-header">
        <Link href="/" className="back-link" aria-label="Back to notes">
          ←
        </Link>
        <div className="editor-meta">
          <label className="category-select">
            <span className="sr-only">Category</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(Number(event.target.value))}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <time dateTime={updatedAt}>
            Last edited {formatNoteDate(updatedAt)}
            {pending ? " · Saving…" : ""}
          </time>
        </div>
      </header>

      <input
        className="editor-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Title"
        aria-label="Note title"
      />

      <textarea
        className="editor-content"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="Start writing…"
        aria-label="Note content"
      />
    </section>
  );
}
