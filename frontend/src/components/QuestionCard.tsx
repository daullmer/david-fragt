"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { Question } from "@/lib/types";
import { voteQuestion, toggleFavorite } from "@/lib/api";

interface QuestionCardProps {
  question: Question | null;
  loading?: boolean;
}

export default function QuestionCard({ question, loading }: QuestionCardProps) {
  const { data: session } = useSession();
  const [localQuestion, setLocalQuestion] = useState<Question | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);

  const q = localQuestion?.id === question?.id ? localQuestion : question;

  // Reset local state when question changes
  if (localQuestion && question && localQuestion.id !== question.id) {
    setLocalQuestion(null);
    setIsFavorited(false);
  }

  const handleVote = async (direction: "UP" | "DOWN") => {
    if (!session?.accessToken || !q) return;
    try {
      const updated = await voteQuestion(session.accessToken, q.id, direction);
      setLocalQuestion(updated);
    } catch {
      // ignore
    }
  };

  const handleFavorite = async () => {
    if (!session?.accessToken || !q) return;
    try {
      await toggleFavorite(session.accessToken, q.id);
      setIsFavorited((prev) => !prev);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 max-w-lg w-full animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto" />
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto mt-4" />
      </div>
    );
  }

  if (!q) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 max-w-lg w-full text-center">
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Keine Frage gefunden. Probier eine andere Kategorie!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 max-w-lg w-full text-center">
      <p className="text-2xl font-semibold text-gray-900 dark:text-white leading-relaxed">
        {q.text}
      </p>

      {q.faqs.length > 0 && (
        <div className="mt-6 text-left space-y-2">
          {q.faqs.map((faq, i) => (
            <details key={i} className="group">
              <summary className="cursor-pointer text-sm text-indigo-600 dark:text-indigo-400 font-medium">
                {faq.question}
              </summary>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 pl-4">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-center items-center gap-4">
        {session ? (
          <>
            <button
              onClick={() => handleVote("UP")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-gray-600 dark:text-gray-400 hover:text-green-600"
              title="Gute Frage"
            >
              👍 {q.votesUp}
            </button>
            <button
              onClick={() => handleVote("DOWN")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-gray-600 dark:text-gray-400 hover:text-red-600"
              title="Nicht so gut"
            >
              👎 {q.votesDown}
            </button>
            <button
              onClick={handleFavorite}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                isFavorited
                  ? "text-red-500"
                  : "text-gray-400 hover:text-red-400"
              }`}
              title="Favorit"
            >
              {isFavorited ? "❤️" : "🤍"}
            </button>
          </>
        ) : (
          <div className="flex gap-4 text-sm text-gray-400">
            <span>👍 {q.votesUp}</span>
            <span>👎 {q.votesDown}</span>
          </div>
        )}
      </div>
    </div>
  );
}
