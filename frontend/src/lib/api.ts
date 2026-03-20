import { Category, Question } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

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
