import { getCategories, getRandomQuestion } from "@/lib/api";
import HomeClient from "@/components/HomeClient";
import { Category, Question } from "@/lib/types";

export default async function Home() {
  let categories: Category[] = [];
  let question: Question | null = null;

  try {
    categories = await getCategories();
  } catch {
    // Backend not available yet
  }

  try {
    question = await getRandomQuestion();
  } catch {
    // Backend not available yet
  }

  return <HomeClient initialCategories={categories} initialQuestion={question} />;
}
