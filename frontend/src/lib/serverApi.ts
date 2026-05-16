import { Question } from "./types";

export const QUESTION_METADATA_REVALIDATE_SECONDS = 900;

function getServerApiUrl(): string {
  return (
    process.env.API_URL ||
    process.env.PUBLIC_API_URL ||
    "http://localhost:8080"
  );
}

export function getPublicSiteUrl(): string {
  return process.env.PUBLIC_SITE_URL || "http://localhost:3000";
}

export function getPublicSiteHost(): string {
  return new URL(getPublicSiteUrl()).host;
}

export async function getPublishedQuestionById(
  id: string,
  revalidate: number = QUESTION_METADATA_REVALIDATE_SECONDS
): Promise<Question | null> {
  const response = await fetch(
    `${getServerApiUrl()}/api/questions/${encodeURIComponent(id)}`,
    {
      next: { revalidate },
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch question ${id}: ${response.status}`);
  }

  return (await response.json()) as Question;
}