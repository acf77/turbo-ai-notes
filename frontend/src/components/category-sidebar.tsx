import Link from "next/link";
import type { Category } from "@/lib/api/types";

type CategorySidebarProps = {
  categories: Category[];
  activeCategoryId: number | null;
  totalNotes: number;
};

export function CategorySidebar({
  categories,
  activeCategoryId,
  totalNotes,
}: CategorySidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <p className="brand">Notes</p>
      </div>

      <nav className="category-nav" aria-label="Categories">
        <Link
          href="/"
          className={`category-item ${activeCategoryId === null ? "is-active" : ""}`}
        >
          <span className="category-dot all" aria-hidden />
          <span className="category-meta">
            <span className="category-name">All Categories</span>
            <span className="category-count">{totalNotes}</span>
          </span>
        </Link>

        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/?category=${category.id}`}
            className={`category-item ${activeCategoryId === category.id ? "is-active" : ""}`}
          >
            <span
              className="category-dot"
              style={{ backgroundColor: category.color }}
              aria-hidden
            />
            <span className="category-meta">
              <span className="category-name">{category.name}</span>
              <span className="category-count">{category.note_count}</span>
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
