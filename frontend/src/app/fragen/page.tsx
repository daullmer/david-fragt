"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Category, Question } from "@/lib/types";
import { getAllQuestions, getCategories } from "@/lib/api";

const pastelColors = [
  { bg: "#e8d8d8", text: "#5c4040" },
  { bg: "#d8e8d8", text: "#405c40" },
  { bg: "#d8d8e8", text: "#40405c" },
  { bg: "#d8e2e8", text: "#40525c" },
  { bg: "#e8e0d8", text: "#5c5040" },
  { bg: "#e8e6d8", text: "#5c5a40" },
  { bg: "#e2d8e8", text: "#52405c" },
  { bg: "#d8e8e2", text: "#405c52" },
];

export default function FragenListPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategoryId, setFilterCategoryId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getAllQuestions(), getCategories()])
      .then(([q, c]) => {
        setQuestions(q);
        setCategories(c);
      })
      .finally(() => setLoading(false));
  }, []);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const grouped = categories
    .filter((c) => !filterCategoryId || c.id === filterCategoryId)
    .map((cat) => ({
      category: cat,
      questions: questions.filter((q) => q.categoryId === cat.id),
    }))
    .filter((g) => g.questions.length > 0);

  return (
    <div
      className="min-h-screen py-8 px-4"
      style={{ backgroundColor: "#f7f3ef", color: "#4a4545" }}
    >
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Alle Fragen</h1>
          <Link
            href="/"
            className="text-sm opacity-50 hover:opacity-80 transition-opacity"
          >
            ← Zurück
          </Link>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setFilterCategoryId(null)}
            className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{
              backgroundColor: !filterCategoryId ? "#4a4545" : "#e8e0d8",
              color: !filterCategoryId ? "#f7f3ef" : "#5c5040",
            }}
          >
            Alle ({questions.length})
          </button>
          {categories.map((cat, i) => {
            const count = questions.filter(
              (q) => q.categoryId === cat.id
            ).length;
            if (count === 0) return null;
            const color = pastelColors[i % pastelColors.length];
            const active = filterCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() =>
                  setFilterCategoryId(active ? null : cat.id)
                }
                className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{
                  backgroundColor: active ? color.text : color.bg,
                  color: active ? color.bg : color.text,
                }}
              >
                {cat.icon} {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-xl animate-pulse"
                style={{ backgroundColor: "#e8e0d8" }}
              />
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <p className="text-center opacity-50 py-12">Keine Fragen gefunden.</p>
        ) : (
          <div className="space-y-8">
            {grouped.map(({ category, questions: catQuestions }, gi) => {
              const color =
                pastelColors[
                  categories.indexOf(category) % pastelColors.length
                ];
              return (
                <section key={category.id}>
                  <h2
                    className="text-lg font-semibold mb-3 flex items-center gap-2"
                    style={{ color: color.text }}
                  >
                    <span>{category.icon}</span>
                    {category.name}
                  </h2>
                  <div className="space-y-2">
                    {catQuestions.map((q) => (
                      <Link
                        key={q.id}
                        href={`/frage/${q.id}`}
                        className="block rounded-xl p-4 transition-all hover:scale-[1.01] hover:shadow-lg"
                        style={{
                          backgroundColor: color.bg,
                          color: color.text,
                        }}
                      >
                        <p className="font-medium leading-snug">{q.text}</p>
                        {q.faq && (
                          <p className="text-xs mt-1 opacity-50">
                            ℹ️ Zusatzinfo verfügbar
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <div className="mt-12 text-center space-y-4">
          <p className="text-sm opacity-40">
            {questions.length} Fragen in {categories.length} Kategorien
          </p>
          <Link
            href="/einreichen"
            className="inline-block px-6 py-3 rounded-2xl text-sm font-medium transition-all hover:scale-[1.03] hover:shadow-lg"
            style={{ backgroundColor: "#e8e0d8", color: "#5c5040" }}
          >
            ✍️ Eigene Frage einreichen
          </Link>
        </div>
      </div>
    </div>
  );
}
