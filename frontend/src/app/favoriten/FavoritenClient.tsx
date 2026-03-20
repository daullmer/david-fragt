"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Question } from "@/lib/types";
import { getMyFavorites } from "@/lib/api";

export default function FavoritenClient() {
  const { data: session, status } = useSession();
  const [favorites, setFavorites] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.accessToken) {
      getMyFavorites(session.accessToken)
        .then(setFavorites)
        .catch(() => setFavorites([]))
        .finally(() => setLoading(false));
    } else if (status !== "loading") {
      setLoading(false);
    }
  }, [session, status]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            Meine Favoriten
          </h1>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-indigo-600 transition-colors"
          >
            ← Zurück
          </Link>
        </div>

        {status === "unauthenticated" && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-12">
            Melde dich an, um Favoriten zu speichern.
          </p>
        )}

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 animate-pulse"
              >
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              </div>
            ))}
          </div>
        )}

        {!loading && session && favorites.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-12">
            Du hast noch keine Favoriten. Klicke auf 🤍 bei einer Frage!
          </p>
        )}

        {!loading && favorites.length > 0 && (
          <div className="space-y-4">
            {favorites.map((q) => (
              <Link
                key={q.id}
                href={`/frage/${q.id}`}
                className="block bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {q.text}
                </p>
                <div className="mt-2 flex gap-4 text-sm text-gray-400">
                  <span>👍 {q.votesUp}</span>
                  <span>👎 {q.votesDown}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
