"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Category, Question } from "@/lib/types";
import { getRandomQuestion } from "@/lib/api";
import CategoryFilter from "@/components/CategoryFilter";
import QuestionCard from "@/components/QuestionCard";
import UserMenu from "@/components/UserMenu";

interface HomeClientProps {
  initialCategories: Category[];
  initialQuestion: Question | null;
}

export default function HomeClient({
  initialCategories,
  initialQuestion,
}: HomeClientProps) {
  const [question, setQuestion] = useState<Question | null>(initialQuestion);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const fetchNext = useCallback(
    async (categorySlug?: string | null) => {
      setLoading(true);
      try {
        const q = await getRandomQuestion(categorySlug ?? undefined);
        setQuestion(q);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleCategorySelect = (slug: string | null) => {
    setSelectedCategory(slug);
    fetchNext(slug);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-6 bg-gray-50 dark:bg-gray-900">
      <div className="absolute top-4 right-4">
        <UserMenu />
      </div>

      <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
        David fragt
      </h1>

      <CategoryFilter
        categories={initialCategories}
        selected={selectedCategory}
        onSelect={handleCategorySelect}
      />

      <QuestionCard question={question} loading={loading} />

      <button
        onClick={() => fetchNext(selectedCategory)}
        disabled={loading}
        className="px-8 py-3 bg-indigo-600 text-white rounded-full text-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
      >
        Nächste Frage
      </button>

      {session && (
        <div className="flex gap-4">
          <Link
            href="/favoriten"
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            ❤️ Favoriten
          </Link>
          <Link
            href="/einreichen"
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            ✍️ Frage einreichen
          </Link>
        </div>
      )}
    </div>
  );
}
