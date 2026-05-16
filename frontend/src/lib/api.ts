import { Category, Question } from "./types";

declare global {
  interface Window {
    __API_URL__?: string;
  }
}

function getApiUrl(): string {
  if (typeof window === "undefined") {
    return process.env.API_URL || "http://backend:8080";
  }
  return window.__API_URL__ ?? "";
}

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  return new ApiError(
    error instanceof Error ? error.message : "Backend nicht erreichbar",
    null
  );
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

async function fetchRaw(path: string, init?: RequestInit): Promise<Response> {
  const base = getApiUrl();
  let res: Response;

  try {
    res = await fetch(`${base}${path}`, {
      cache: "no-store",
      credentials: "include",
      ...init,
    });
  } catch (error) {
    throw toApiError(error);
  }

  if (!res.ok) {
    throw new ApiError(`API error: ${res.status} ${res.statusText}`, res.status);
  }
  return res;
}

async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetchRaw(path, init);
  return res.json() as Promise<T>;
}

async function fetchApiVoid(path: string, init?: RequestInit): Promise<void> {
  await fetchRaw(path, init);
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
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

export async function getQuestionById(id: string): Promise<Question | null> {
  try {
    return await fetchApi<Question>(`/api/questions/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

export async function getDailyQuestion(): Promise<Question | null> {
  try {
    return await fetchApi<Question>("/api/questions/daily");
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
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
  await fetchApiVoid(`/api/admin/questions/${encodeURIComponent(id)}`, {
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
  await fetchApiVoid(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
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
  try {
    return await fetchApi<AuthStatus>("/api/auth/me");
  } catch (error) {
    if (isUnauthorizedError(error)) {
      return { authenticated: false };
    }
    throw error;
  }
}

export async function getAuthStatus(): Promise<AuthServerStatus> {
  return fetchApi<AuthServerStatus>("/api/auth/status");
}

export async function authPasswordLogin(password: string): Promise<AuthStatus> {
  return fetchApi<AuthStatus>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

export async function authLogout(): Promise<void> {
  await fetchApiVoid("/api/auth/logout", {
    method: "POST",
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
  await fetchApiVoid(`/api/auth/passkeys/${encodeURIComponent(credentialId)}`, {
    method: "DELETE",
  });
}
