import { getCategories, getRandomQuestion } from "@/lib/api";
import HomeClient from "@/components/HomeClient";
import { Category, Question } from "@/lib/types";

export default async function Home() {
  let categories: Category[] = [];
  let question: Question | null = null;
  let initialError: string | null = null;

  try {
    categories = await getCategories();
  } catch {
    initialError =
      "Die Kategorien konnten nicht geladen werden. Prüfe, ob das Backend läuft.";
  }

  try {
    question = await getRandomQuestion();
  } catch {
    if (!initialError) {
      initialError = "Die Startfrage konnte nicht geladen werden.";
    }
  }

  return (
    <HomeClient
      initialCategories={categories}
      initialQuestion={question}
      initialError={initialError}
    />
  );
}
