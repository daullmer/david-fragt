import { getQuestionById } from "@/lib/api";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import QuestionCard from "@/components/QuestionCard";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const question = await getQuestionById(id);
  if (!question) return { title: "Frage nicht gefunden" };

  return {
    title: `${question.text} — David fragt`,
    description: "Fragen, die zum Reden bringen.",
    openGraph: {
      title: question.text,
      description: "Fragen, die zum Reden bringen.",
      type: "website",
    },
  };
}

export default async function FragePage({ params }: Props) {
  const { id } = await params;
  const question = await getQuestionById(id);
  if (!question) notFound();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-6 bg-gray-50 dark:bg-gray-900">
      <Link
        href="/"
        className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        David fragt
      </Link>

      <QuestionCard question={question} />

      <Link
        href="/"
        className="px-8 py-3 bg-indigo-600 text-white rounded-full text-lg font-medium hover:bg-indigo-700 transition-colors"
      >
        Mehr Fragen
      </Link>
    </div>
  );
}
