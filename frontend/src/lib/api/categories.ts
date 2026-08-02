import { api } from "@/lib/api/client";
import type { Category } from "@/lib/api/types";

export function listCategories() {
  return api.get<Category[]>("/api/categories/");
}
