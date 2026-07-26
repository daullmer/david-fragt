import { getCategories } from "@/lib/api";
import HomeClient from "@/components/HomeClient";
import { Category, Question } from "@/lib/types";

export default async function Home() {
  const categories: Category[] = await getCategories();
  const question: Question | null = null;
  const initialError: string | null = null;

  return (
    <HomeClient
      initialCategories={categories}
      initialQuestion={question}
      initialError={initialError}
    />
  );
}
