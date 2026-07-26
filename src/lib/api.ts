import { Category, Question } from "./types";
import {
  categories as staticCategories,
  findQuestionById,
  findCategoryBySlug,
  getQuestionsByCategoryId,
  pickRandomQuestion,
} from "./data";

// The site is a static export with no backend — every function below reads
// from the bundled JSON in `src/data/` instead of calling a remote API.
// The functions stay async so components don't need to change.

export async function getCategories(): Promise<Category[]> {
  return staticCategories;
}

export async function getAllQuestions(): Promise<Question[]> {
  return getQuestionsByCategoryId(null);
}

export async function getRandomQuestion(
  categorySlug?: string
): Promise<Question | null> {
  const categoryId = categorySlug ? findCategoryBySlug(categorySlug)?.id : null;
  if (categorySlug && !categoryId) {
    return null;
  }
  return pickRandomQuestion(categoryId);
}

export async function getQuestionById(id: string): Promise<Question | null> {
  return findQuestionById(id) ?? null;
}
