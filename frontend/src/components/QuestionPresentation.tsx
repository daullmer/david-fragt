"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { Question } from "@/lib/types";
import MarkdownContent from "@/components/MarkdownContent";

interface QuestionPresentationProps {
  question: Question | null;
  color: { bg: string; text: string };
  fade?: boolean;
  topLeftAction: {
    label: string;
    onClick: () => void;
  };
  actions?: ReactNode;
  onShare?: () => void;
  showShareToast?: boolean;
  showSubmitLink?: boolean;
}

export default function QuestionPresentation({
  question,
  color,
  fade = true,
  topLeftAction,
  actions,
  onShare,
  showShareToast = false,
  showSubmitLink = false,
}: QuestionPresentationProps) {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-y-auto transition-colors duration-700 ease-in-out"
      style={{ backgroundColor: color.bg }}
    >
      <div
        className="max-w-5xl w-full text-center px-8 py-16 sm:py-20 transition-opacity duration-300 ease-in-out"
        style={{ opacity: fade ? 1 : 0 }}
      >
        {question ? (
          <>
            <p
              className={`font-light leading-snug sm:leading-snug md:leading-relaxed ${question.faq ? "text-xl sm:text-2xl md:text-3xl lg:text-4xl" : "text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl"}`}
              style={{ color: color.text }}
            >
              {question.text}
            </p>

            {question.faq && (
              <div
                className="mt-8 mx-auto max-w-2xl text-left text-sm sm:text-base leading-relaxed"
                style={{ color: color.text }}
              >
                <hr className="mb-6 border-current opacity-20" />
                <MarkdownContent content={question.faq} />
              </div>
            )}

            {actions}
          </>
        ) : (
          <p
            className="text-xl sm:text-2xl font-light"
            style={{ color: color.text }}
          >
            Keine Fragen gefunden.
          </p>
        )}
      </div>

      <button
        onClick={topLeftAction.onClick}
        className="fixed top-5 left-5 sm:top-8 sm:left-8 text-xs sm:text-sm opacity-25 hover:opacity-60 transition-opacity duration-300"
        style={{ color: color.text }}
      >
        {topLeftAction.label}
      </button>

      {question && onShare && (
        <button
          onClick={onShare}
          className="fixed top-5 right-5 sm:top-8 sm:right-8 text-[10px] sm:text-xs opacity-20 hover:opacity-60 transition-opacity duration-300"
          style={{ color: color.text }}
        >
          🔗 Teilen
        </button>
      )}

      {showShareToast && (
        <div
          className="fixed top-14 right-5 sm:top-16 sm:right-8 text-xs px-3 py-1.5 rounded-full opacity-70"
          style={{ backgroundColor: color.text, color: color.bg }}
        >
          Link kopiert!
        </div>
      )}

      {showSubmitLink && (
        <Link
          href="/einreichen"
          className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 text-[10px] sm:text-xs opacity-15 hover:opacity-50 transition-opacity duration-300"
          style={{ color: color.text }}
        >
          ✍️ Frage einreichen
        </Link>
      )}
    </div>
  );
}