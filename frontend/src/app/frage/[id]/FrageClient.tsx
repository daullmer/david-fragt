"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Question } from "@/lib/types";
import { getQuestionById } from "@/lib/api";
import MarkdownContent from "@/components/MarkdownContent";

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

export default function FrageClient({ id }: { id: string }) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const colorIndex =
    id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
    pastelColors.length;
  const color = pastelColors[colorIndex];

  useEffect(() => {
    getQuestionById(id)
      .then((q) => {
        if (q) {
          setQuestion(q);
          document.title = `${q.text} — David fragt`;
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ backgroundColor: color.bg }}
      />
    );
  }

  if (notFound || !question) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: "#f7f3ef" }}
      >
        <p className="text-xl font-light" style={{ color: "#4a4545" }}>
          Frage nicht gefunden.
        </p>
        <Link
          href="/"
          className="text-sm opacity-50 hover:opacity-80 transition-opacity"
          style={{ color: "#4a4545" }}
        >
          ← Zur Startseite
        </Link>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-y-auto"
      style={{ backgroundColor: color.bg }}
    >
      <div className="max-w-5xl w-full text-center px-8 py-16 sm:py-20">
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
      </div>

      <Link
        href="/"
        className="fixed top-5 left-5 sm:top-8 sm:left-8 text-xs sm:text-sm opacity-30 hover:opacity-70 transition-opacity duration-300"
        style={{ color: color.text }}
      >
        ← Mehr Fragen
      </Link>
    </div>
  );
}
