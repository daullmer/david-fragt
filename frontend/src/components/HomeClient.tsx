"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { Category, Question } from "@/lib/types";
import { getRandomQuestion } from "@/lib/api";

const pastelColors = [
  { bg: "#e8d8d8", text: "#5c4040" }, // dusty rose
  { bg: "#d8e8d8", text: "#405c40" }, // sage
  { bg: "#d8d8e8", text: "#40405c" }, // lavender
  { bg: "#d8e2e8", text: "#40525c" }, // steel blue
  { bg: "#e8e0d8", text: "#5c5040" }, // sand
  { bg: "#e8e6d8", text: "#5c5a40" }, // cream
  { bg: "#e2d8e8", text: "#52405c" }, // lilac
  { bg: "#d8e8e2", text: "#405c52" }, // mint
];

interface HomeClientProps {
  initialCategories: Category[];
  initialQuestion: Question | null;
}

export default function HomeClient({
  initialCategories,
  initialQuestion,
}: HomeClientProps) {
  const [mode, setMode] = useState<"categories" | "questions">("categories");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [question, setQuestion] = useState<Question | null>(initialQuestion);
  const [colorIndex, setColorIndex] = useState(() =>
    Math.floor(Math.random() * pastelColors.length)
  );
  const [loading, setLoading] = useState(false);
  const [fade, setFade] = useState(true);

  const pickNextColor = useCallback((current: number) => {
    let next;
    do {
      next = Math.floor(Math.random() * pastelColors.length);
    } while (next === current && pastelColors.length > 1);
    return next;
  }, []);

  const fetchNext = useCallback(
    async (categorySlug?: string | null) => {
      setLoading(true);
      setFade(false);

      // Wait for fade-out
      await new Promise((r) => setTimeout(r, 300));

      try {
        const q = await getRandomQuestion(categorySlug ?? undefined);
        setQuestion(q);
        setColorIndex((prev) => pickNextColor(prev));
      } finally {
        setLoading(false);
        setTimeout(() => setFade(true), 50);
      }
    },
    [pickNextColor]
  );

  const handleCategorySelect = async (slug: string | null) => {
    setSelectedCategory(slug);
    setLoading(true);
    const newColorIndex = pickNextColor(colorIndex);
    setColorIndex(newColorIndex);
    setFade(false);
    setMode("questions");

    try {
      const q = await getRandomQuestion(slug ?? undefined);
      setQuestion(q);
    } finally {
      setLoading(false);
      setTimeout(() => setFade(true), 50);
    }
  };

  const handleNextQuestion = useCallback(() => {
    if (!loading) {
      fetchNext(selectedCategory);
    }
  }, [loading, selectedCategory, fetchNext]);

  // Keyboard navigation
  useEffect(() => {
    if (mode !== "questions") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === " " ||
        e.key === "ArrowRight" ||
        e.key === "ArrowDown"
      ) {
        e.preventDefault();
        handleNextQuestion();
      }
      if (e.key === "Escape" || e.key === "ArrowLeft") {
        setMode("categories");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, handleNextQuestion]);

  const color = pastelColors[colorIndex];

  // ── Category Chooser ──────────────────────────────
  if (mode === "categories") {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center px-6 py-12 overflow-y-auto"
        style={{ backgroundColor: "#f7f3ef" }}
      >
        <h1
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extralight tracking-tight mb-2 shrink-0"
          style={{ color: "#4a4545" }}
        >
          David fragt
        </h1>
        <p
          className="text-base sm:text-lg md:text-xl font-light mb-10 md:mb-16 shrink-0"
          style={{ color: "#9a9090" }}
        >
          Wähle eine Kategorie
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 max-w-5xl w-full shrink-0">
          {/* All categories */}
          <button
            onClick={() => handleCategorySelect(null)}
            className="flex flex-col items-center justify-center p-6 sm:p-8 md:p-10 rounded-3xl transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]"
            style={{ backgroundColor: "#ece8e4" }}
          >
            <span className="text-3xl sm:text-4xl md:text-5xl mb-3">🎲</span>
            <span
              className="text-sm sm:text-base md:text-lg font-medium"
              style={{ color: "#5a5555" }}
            >
              Alle
            </span>
          </button>

          {initialCategories.map((cat, i) => {
            const c = pastelColors[i % pastelColors.length];
            return (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.slug)}
                className="flex flex-col items-center justify-center p-6 sm:p-8 md:p-10 rounded-3xl transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]"
                style={{ backgroundColor: c.bg }}
              >
                <span className="text-3xl sm:text-4xl md:text-5xl mb-3">
                  {cat.icon || "💬"}
                </span>
                <span
                  className="text-sm sm:text-base md:text-lg font-medium"
                  style={{ color: c.text }}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 md:mt-16 flex gap-6 shrink-0">
          <Link
            href="/einreichen"
            className="text-xs sm:text-sm transition-opacity hover:opacity-70"
            style={{ color: "#b0a8a0" }}
          >
            ✍️ Frage einreichen
          </Link>
          <Link
            href="/admin"
            className="text-xs sm:text-sm transition-opacity hover:opacity-70"
            style={{ color: "#b0a8a0" }}
          >
            ⚙️ Admin
          </Link>
        </div>
      </div>
    );
  }

  // ── Fullscreen Question ───────────────────────────
  return (
    <div
      onClick={handleNextQuestion}
      className="fixed inset-0 flex items-center justify-center p-8 sm:p-12 md:p-16 lg:p-24 cursor-pointer select-none transition-colors duration-700 ease-in-out"
      style={{ backgroundColor: color.bg }}
    >
      <div
        className="max-w-5xl w-full text-center transition-opacity duration-300 ease-in-out"
        style={{ opacity: fade ? 1 : 0 }}
      >
        {question ? (
          <p
            className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-light leading-snug sm:leading-snug md:leading-relaxed"
            style={{ color: color.text }}
          >
            {question.text}
          </p>
        ) : (
          <p
            className="text-xl sm:text-2xl font-light"
            style={{ color: color.text }}
          >
            Keine Fragen gefunden.
          </p>
        )}
      </div>

      {/* Back to categories */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setMode("categories");
        }}
        className="fixed top-5 left-5 sm:top-8 sm:left-8 text-xs sm:text-sm opacity-25 hover:opacity-60 transition-opacity duration-300"
        style={{ color: color.text }}
      >
        ← Kategorien
      </button>

      {/* Submit question link — very small in corner */}
      <Link
        href="/einreichen"
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 text-[10px] sm:text-xs opacity-15 hover:opacity-50 transition-opacity duration-300"
        style={{ color: color.text }}
      >
        ✍️ Frage einreichen
      </Link>
    </div>
  );
}
