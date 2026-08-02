"use client";

import { useTransition } from "react";
import { createNoteAction } from "@/actions/notes";

type NewNoteButtonProps = {
  categoryId?: number;
};

export function NewNoteButton({ categoryId }: NewNoteButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="icon-btn"
      aria-label="Create new note"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await createNoteAction(categoryId);
        });
      }}
    >
      <span aria-hidden>+</span>
    </button>
  );
}
