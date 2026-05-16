"use client";

import { Question } from "@/lib/types";
import QuestionPresentation from "@/components/QuestionPresentation";

interface QuestionDisplayProps {
  question: Question | null;
  color: { bg: string; text: string };
  fade: boolean;
  loading: boolean;
  canGoBack: boolean;
  onNext: () => void;
  onBack: () => void;
  onBackToCategories: () => void;
  onShare: () => void;
  showShareToast: boolean;
}

export default function QuestionDisplay({
  question,
  color,
  fade,
  loading,
  canGoBack,
  onNext,
  onBack,
  onBackToCategories,
  onShare,
  showShareToast,
}: QuestionDisplayProps) {
  return (
    <QuestionPresentation
      question={question}
      color={color}
      fade={fade}
      topLeftAction={{
        label: "← Kategorien",
        onClick: onBackToCategories,
      }}
      actions={
        question ? (
          <div className="mt-10 flex items-center justify-center gap-6">
            <button
              onClick={onBack}
              disabled={!canGoBack}
              className="text-xs sm:text-sm opacity-30 hover:opacity-70 transition-opacity duration-300 disabled:opacity-10 disabled:cursor-default"
              style={{ color: color.text }}
            >
              ← Letzte Frage
            </button>
            <button
              onClick={onNext}
              disabled={loading}
              className="text-xs sm:text-sm opacity-30 hover:opacity-70 transition-opacity duration-300 disabled:opacity-10"
              style={{ color: color.text }}
            >
              Nächste Frage →
            </button>
          </div>
        ) : null
      }
      onShare={onShare}
      showShareToast={showShareToast}
      showSubmitLink
    />
  );
}
