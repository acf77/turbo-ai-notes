export type Category = {
  id: number;
  name: string;
  color: string;
  note_count: number;
  created_at: string;
};

export type Note = {
  id: number;
  title: string;
  content: string;
  category: Category;
  category_id?: number;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: number;
  email: string;
};

export type AuthTokens = {
  access: string;
  refresh: string;
  user: User;
};

export type LoginResponse = AuthTokens;

export type ApiErrorBody = {
  detail?: string;
  [key: string]: unknown;
};
