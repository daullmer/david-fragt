import { Category, Question } from "./types";

let clientApiUrl: string | null = null;

async function getApiUrl(): Promise<string> {
  if (typeof window === "undefined") {
    return process.env.API_URL || "http://backend:8080";
  }
  if (clientApiUrl !== null) return clientApiUrl;
  const res = await fetch("/api/config");
  const config = await res.json();
  const url: string = config.apiUrl || "";
  clientApiUrl = url;
  return url;
}

async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const base = await getApiUrl();
  const res = await fetch(`${base}${path}`, {
    cache: "no-store",
    credentials: "include",
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// --- Public ---

export async function getCategories(): Promise<Category[]> {
  return fetchApi<Category[]>("/api/categories");
}

export async function getAllQuestions(): Promise<Question[]> {
  return fetchApi<Question[]>("/api/questions");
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

export async function submitQuestion(
  text: string,
  categoryId: string,
  faq?: string
): Promise<Question> {
  return fetchApi<Question>("/api/questions/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, categoryId, faq: faq || null }),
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
  const base = await getApiUrl();
  await fetch(`${base}/api/admin/questions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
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
  const base = await getApiUrl();
  await fetch(`${base}/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
}

// --- Export / Import / Reset ---

export async function exportData(): Promise<{ questions: Question[]; categories: Category[] }> {
  return fetchApi<{ questions: Question[]; categories: Category[] }>("/api/admin/export");
}

export async function importData(data: { questions?: Question[]; categories?: Category[] }): Promise<{ questionsImported: number; categoriesImported: number }> {
  return fetchApi<{ questionsImported: number; categoriesImported: number }>("/api/admin/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function resetDatabase(): Promise<{ questionsDeleted: number; categoriesDeleted: number }> {
  return fetchApi<{ questionsDeleted: number; categoriesDeleted: number }>("/api/admin/reset", {
    method: "POST",
  });
}

// --- Auth ---

export interface AuthStatus {
  authenticated: boolean;
  username?: string;
  hasPasskeys?: boolean;
}

export interface AuthServerStatus {
  hasPasskeys: boolean;
  hasPassword: boolean;
}

export async function getAuthMe(): Promise<AuthStatus> {
  const base = await getApiUrl();
  const res = await fetch(`${base}/api/auth/me`, { credentials: "include" });
  return res.json();
}

export async function getAuthStatus(): Promise<AuthServerStatus> {
  const base = await getApiUrl();
  const res = await fetch(`${base}/api/auth/status`, { credentials: "include" });
  return res.json();
}

export async function authPasswordLogin(password: string): Promise<AuthStatus> {
  return fetchApi<AuthStatus>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

export async function authLogout(): Promise<void> {
  const base = await getApiUrl();
  await fetch(`${base}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export async function getPasskeyRegisterOptions(): Promise<Record<string, unknown>> {
  return fetchApi<Record<string, unknown>>("/api/auth/passkey/register/options", { method: "POST" });
}

export async function completePasskeyRegister(
  credential: Record<string, unknown>,
  label?: string
): Promise<Record<string, unknown>> {
  return fetchApi<Record<string, unknown>>("/api/auth/passkey/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential, label: label || "Passkey" }),
  });
}

export async function getPasskeyLoginOptions(): Promise<Record<string, unknown>> {
  return fetchApi<Record<string, unknown>>("/api/auth/passkey/login/options", { method: "POST" });
}

export async function completePasskeyLogin(credential: Record<string, unknown>): Promise<AuthStatus> {
  return fetchApi<AuthStatus>("/api/auth/passkey/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
}

export interface PasskeyInfo {
  credentialId: string;
  label: string;
  createdAt: string;
  transports: string[];
}

export async function listPasskeys(): Promise<PasskeyInfo[]> {
  return fetchApi<PasskeyInfo[]>("/api/auth/passkeys");
}

export async function deletePasskey(credentialId: string): Promise<void> {
  const base = await getApiUrl();
  await fetch(`${base}/api/auth/passkeys/${encodeURIComponent(credentialId)}`, {
    method: "DELETE",
    credentials: "include",
  });
}
