import { AuthResponse, Category, Question, User } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

function authHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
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

// --- Auth ---

export async function loginWithGoogle(
  email: string,
  name: string,
  avatarUrl?: string | null
): Promise<AuthResponse> {
  return fetchApi<AuthResponse>("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name, avatarUrl }),
  });
}

// --- Authenticated ---

export async function getMe(token: string): Promise<User> {
  return fetchApi<User>("/api/me", { headers: authHeaders(token) });
}

export async function getMyFavorites(token: string): Promise<Question[]> {
  return fetchApi<Question[]>("/api/me/favorites", { headers: authHeaders(token) });
}

export async function voteQuestion(
  token: string,
  questionId: string,
  direction: "UP" | "DOWN"
): Promise<Question> {
  return fetchApi<Question>(`/api/questions/${encodeURIComponent(questionId)}/vote`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ direction }),
  });
}

export async function toggleFavorite(
  token: string,
  questionId: string
): Promise<void> {
  await fetch(`${API_URL}/api/questions/${encodeURIComponent(questionId)}/favorite`, {
    method: "POST",
    headers: authHeaders(token),
  });
}

export async function submitQuestion(
  token: string,
  text: string,
  categoryId: string
): Promise<Question> {
  return fetchApi<Question>("/api/questions/submit", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ text, categoryId }),
  });
}

export async function getMySubmissions(token: string): Promise<Question[]> {
  return fetchApi<Question[]>("/api/questions/mine", { headers: authHeaders(token) });
}
