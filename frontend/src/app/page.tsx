import { redirect } from "next/navigation";

import { logoutAction } from "@/actions/auth";
import { CategorySidebar } from "@/components/category-sidebar";
import { NewNoteButton } from "@/components/new-note-button";
import { NoteCard } from "@/components/note-card";
import { listCategories } from "@/lib/api/categories";
import { listNotes } from "@/lib/api/notes";

type HomePageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const categoryId = params.category ? Number(params.category) : null;
  const validCategoryId =
    categoryId && Number.isFinite(categoryId) ? categoryId : null;

  const [[categories, categoriesError], [notes, notesError]] = await Promise.all([
    listCategories(),
    listNotes(validCategoryId),
  ]);

  if (categoriesError || notesError) {
    redirect("/login");
  }

  const safeCategories = categories ?? [];
  const safeNotes = notes ?? [];
  const totalNotes = safeCategories.reduce((sum, category) => sum + category.note_count, 0);

  return (
    <div className="app-shell">
      <CategorySidebar
        categories={safeCategories}
        activeCategoryId={validCategoryId}
        totalNotes={totalNotes}
      />

      <main className="notes-main">
        <header className="notes-toolbar">
          <div>
            <h1>Your notes</h1>
            <p className="lede">
              {validCategoryId
                ? safeCategories.find((c) => c.id === validCategoryId)?.name ?? "Category"
                : "All categories"}
            </p>
          </div>
          <div className="toolbar-actions">
            <NewNoteButton categoryId={validCategoryId ?? undefined} />
            <form action={logoutAction}>
              <button type="submit" className="ghost-btn">
                Log out
              </button>
            </form>
          </div>
        </header>

        {safeNotes.length === 0 ? (
          <div className="empty-state">
            <h2>No notes yet</h2>
            <p>Create your first note and it will show up here instantly.</p>
            <NewNoteButton categoryId={validCategoryId ?? undefined} />
          </div>
        ) : (
          <div className="notes-grid">
            {safeNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
