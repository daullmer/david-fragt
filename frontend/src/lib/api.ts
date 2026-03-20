import { Category, Question } from "./types";

declare global {
  interface Window {
    __API_URL__?: string;
  }
}

// Server-side: call the backend directly via the internal Docker hostname.
// Client-side: use the public backend URL injected at runtime by the server.
const API_URL =
  typeof window === "undefined"
    ? (process.env.API_URL || "http://backend:8080")
    : (window.__API_URL__ ?? "");

async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// --- Public ---

export async function getCategories(): Promise<Category[]> {
  return fetchApi<Category[]>("/api/categories");
}

export async function getRandomQuestion(
  categorySlug?: string
): Promise<Question | null> {
  const params = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : "";
  try {
    return await fetchApi<Question>(`/api/questions/random${params}`);
  } catch {
    return null;
  }
}

export async function getQuestionById(id: string): Promise<Question | null> {
  try {
    return await fetchApi<Question>(`/api/questions/${encodeURIComponent(id)}`);
  } catch {
    return null;
  }
}

export async function getDailyQuestion(): Promise<Question | null> {
  try {
    return await fetchApi<Question>("/api/questions/daily");
  } catch {
    return null;
  }
}

export async function voteQuestion(
  questionId: string,
  direction: "UP" | "DOWN"
): Promise<Question> {
  return fetchApi<Question>(`/api/questions/${encodeURIComponent(questionId)}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ direction }),
  });
}

export async function submitQuestion(
  text: string,
  categoryId: string
): Promise<Question> {
  return fetchApi<Question>("/api/questions/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, categoryId }),
  });
}

// --- Admin ---

export async function getAdminQuestions(): Promise<Question[]> {
  return fetchApi<Question[]>("/api/admin/questions");
}

export async function getPendingQuestions(): Promise<Question[]> {
  return fetchApi<Question[]>("/api/admin/questions/pending");
}

export async function reviewQuestion(
  id: string,
  approved: boolean,
  note?: string
): Promise<Question> {
  return fetchApi<Question>(`/api/admin/questions/${encodeURIComponent(id)}/review`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ approved, note }),
  });
}

export async function createQuestion(
  text: string,
  categoryId: string,
  status: string = "PUBLISHED"
): Promise<Question> {
  return fetchApi<Question>("/api/admin/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, categoryId, status }),
  });
}

export async function updateQuestion(
  id: string,
  data: Partial<Question>
): Promise<Question> {
  return fetchApi<Question>(`/api/admin/questions/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deleteQuestion(id: string): Promise<void> {
  await fetch(`${API_URL}/api/admin/questions/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description: string;
  icon?: string;
  sortOrder?: number;
}): Promise<Category> {
  return fetchApi<Category>("/api/admin/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function updateCategory(
  id: string,
  data: Partial<Category>
): Promise<Category> {
  return fetchApi<Category>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  await fetch(`${API_URL}/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
