import categoriesData from "@/data/categories.json";
import questionsData from "@/data/questions.json";
import { Category, Question } from "./types";

// All content is bundled at build time — there is no backend or database.
// To add, edit, or remove questions/categories, edit the JSON files in
// `src/data/` and open a pull request; the site rebuilds automatically.

export const categories: Category[] = [...(categoriesData as Category[])].sort(
  (a, b) => a.sortOrder - b.sortOrder
);

export const questions: Question[] = questionsData as Question[];

export function findCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function findQuestionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getQuestionsByCategoryId(categoryId?: string | null): Question[] {
  if (!categoryId) return questions;
  return questions.filter((q) => q.categoryId === categoryId);
}

export function pickRandomQuestion(categoryId?: string | null): Question | null {
  const pool = getQuestionsByCategoryId(categoryId);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getAllQuestionIds(): string[] {
  return questions.map((q) => q.id);
}
