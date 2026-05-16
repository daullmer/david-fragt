"use client";

import { useState, useCallback, useEffect } from "react";
import { Category, Question } from "@/lib/types";
import { getRandomQuestion, getCategories } from "@/lib/api";
import { pastelColors } from "@/lib/colors";
import { useQuestionHistory } from "@/lib/useQuestionHistory";
import CategoryChooser from "@/components/CategoryChooser";
import QuestionDisplay from "@/components/QuestionDisplay";
import UnavailableState from "@/components/UnavailableState";

interface HomeClientProps {
  initialCategories: Category[];
  initialQuestion: Question | null;
  initialError: string | null;
}

interface PersistedHomeState {
  mode: "categories" | "questions";
  selectedCategory: string | null;
  question: Question | null;
  colorIndex: number;
}

const HOME_STATE_KEY = "david-fragt-home-state";

function loadHomeState(): PersistedHomeState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(HOME_STATE_KEY);
    return raw ? (JSON.parse(raw) as PersistedHomeState) : null;
  } catch {
    return null;
  }
}

function saveHomeState(state: PersistedHomeState) {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(HOME_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage failures
  }
}

// Load once at module level to avoid repeated sessionStorage access during init
const cachedHomeState = loadHomeState();

export default function HomeClient({
  initialCategories,
  initialQuestion,
  initialError,
}: HomeClientProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [mode, setMode] = useState<"categories" | "questions">(
    cachedHomeState?.mode ?? "categories"
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    cachedHomeState?.selectedCategory ?? null
  );
  const [question, setQuestion] = useState<Question | null>(
    cachedHomeState?.question ?? initialQuestion
  );
  const [colorIndex, setColorIndex] = useState(() => {
    const idx = cachedHomeState?.colorIndex ?? Math.floor(Math.random() * pastelColors.length);
    return idx % pastelColors.length;
  });
  const [loading, setLoading] = useState(false);
  const [fade, setFade] = useState(true);
  const [showShareToast, setShowShareToast] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const { push, pop, clear, canGoBack } = useQuestionHistory();

  useEffect(() => {
    if (categories.length === 0) {
      getCategories()
        .then((loadedCategories) => {
          setCategories(loadedCategories);
          setError(null);
        })
        .catch(() => {
          setError(
            "Die Kategorien konnten nicht geladen werden"
          );
        });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (question) {
      saveHomeState({
        mode,
        selectedCategory,
        question,
        colorIndex,
      });
    }
  }, [mode, selectedCategory, question, colorIndex]);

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

      if (question) {
        push(question, colorIndex);
      }

      await new Promise((r) => setTimeout(r, 300));

      try {
        const q = await getRandomQuestion(categorySlug ?? undefined);
        setQuestion(q);
        setColorIndex((prev) => pickNextColor(prev));
        setError(null);
      } catch {
        setError(
          "Die nächste Frage konnte nicht geladen werden"
        );
      } finally {
        setLoading(false);
        setTimeout(() => setFade(true), 50);
      }
    },
    [pickNextColor, question, colorIndex, push]
  );

  const goBack = useCallback(() => {
    const prev = pop();
    if (!prev) {
      setMode("categories");
      return;
    }
    setFade(false);
    setTimeout(() => {
      setQuestion(prev.question);
      setColorIndex(prev.colorIndex);
      setTimeout(() => setFade(true), 50);
    }, 300);
  }, [pop]);

  const handleCategorySelect = async (slug: string | null) => {
    setSelectedCategory(slug);
    clear();
    setLoading(true);
    setColorIndex((prev) => pickNextColor(prev));
    setFade(false);
    setMode("questions");

    try {
      const q = await getRandomQuestion(slug ?? undefined);
      setQuestion(q);
      setError(null);
    } catch {
      setError(
        "Die Fragen konnten nicht geladen werden"
      );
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

  const handleShare = useCallback(() => {
    if (!question) return;
    const url = `${window.location.origin}/frage/${question.id}`;
    if (navigator.share) {
      navigator.share({ title: question.text, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => {
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 2000);
      }).catch(() => {});
    }
  }, [question]);

  // Keyboard navigation
  useEffect(() => {
    if (mode !== "questions") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        handleNextQuestion();
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goBack();
      }
      if (e.key === "Escape") {
        setMode("categories");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, handleNextQuestion, goBack]);

  if (mode === "categories") {
    if (error) {
      return (
        <UnavailableState
          message={error}
          retryLabel="Neu laden"
          onRetry={() => window.location.reload()}
        />
      );
    }

    return (
      <CategoryChooser
        categories={categories}
        onSelect={handleCategorySelect}
      />
    );
  }

  if (error) {
    return (
      <UnavailableState
        message={error}
        retryLabel="Zurück und neu laden"
        onRetry={() => setMode("categories")}
        homeLink
      />
    );
  }

  return (
    <QuestionDisplay
      question={question}
      color={pastelColors[colorIndex]}
      fade={fade}
      loading={loading}
      canGoBack={canGoBack()}
      onNext={handleNextQuestion}
      onBack={goBack}
      onBackToCategories={() => setMode("categories")}
      onShare={handleShare}
      showShareToast={showShareToast}
    />
  );
}
