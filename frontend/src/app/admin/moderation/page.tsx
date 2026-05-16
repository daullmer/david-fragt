"use client";

import { useEffect, useState } from "react";
import { Category, Question } from "@/lib/types";
import { getPendingQuestions, getCategories, reviewQuestion } from "@/lib/api";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import Toast from "@/components/Toast";
import { useToast } from "@/lib/useToast";
import UnavailableState from "@/components/UnavailableState";

export default function ModerationPage() {
  const [pending, setPending] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { toast, show } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([getPendingQuestions(), getCategories()]);
      setPending(p);
      setCategories(c);
      setLoadError(null);
    } catch {
      setLoadError(
        "Die Moderationsliste konnte nicht geladen werden. Prüfe, ob das Backend läuft."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "—";

  const handleReview = async (id: string, approved: boolean) => {
    const note = notes[id]?.trim() || undefined;
    try {
      await reviewQuestion(id, approved, note);
      setPending((prev) => prev.filter((q) => q.id !== id));
      show(approved ? "Frage freigegeben." : "Frage abgelehnt.");
    } catch {
      show("Fehler bei der Moderation.", "error");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Moderation ({pending.length} ausstehend)
      </h1>

      {loading ? (
        <LoadingSkeleton lines={4} />
      ) : loadError ? (
        <UnavailableState
          compact
          message={loadError}
          retryLabel="Moderation neu laden"
          onRetry={load}
        />
      ) : pending.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            Keine ausstehenden Fragen.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map((q) => (
            <div
              key={q.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-5"
            >
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                {q.text}
              </p>
              <div className="flex gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                <span>{categoryName(q.categoryId)}</span>
                <span>
                  Eingereicht:{" "}
                  {new Date(q.createdAt).toLocaleDateString("de-DE")}
                </span>
              </div>
              <div className="mt-3 flex gap-3 items-end">
                <input
                  type="text"
                  value={notes[q.id] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Notiz (optional)…"
                  className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                />
                <button
                  onClick={() => handleReview(q.id, true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                >
                  Freigeben
                </button>
                <button
                  onClick={() => handleReview(q.id, false)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                >
                  Ablehnen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {toast && <Toast toast={toast} />}
    </div>
  );
}
