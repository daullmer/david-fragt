"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Question } from "@/lib/types";
import { getQuestionById } from "@/lib/api";
import { pastelColors } from "@/lib/colors";
import QuestionPresentation from "@/components/QuestionPresentation";
import UnavailableState from "@/components/UnavailableState";

export default function FrageClient({ id }: { id: string }) {
  const router = useRouter();
  const [question, setQuestion] = useState<Question | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showShareToast, setShowShareToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colorIndex =
    id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
    pastelColors.length;
  const color = pastelColors[colorIndex];

  useEffect(() => {
    getQuestionById(id)
      .then((q) => {
        if (q) {
          setQuestion(q);
          setError(null);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        setError(
          "Die Frage konnte nicht geladen werden. Prüfe, ob das Backend läuft."
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleShare = useCallback(() => {
    if (!question) return;

    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: question.text, url }).catch(() => {});
      return;
    }

    navigator.clipboard
      .writeText(url)
      .then(() => {
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 2000);
      })
      .catch(() => {});
  }, [question]);

  if (loading) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ backgroundColor: color.bg }}
      />
    );
  }

  if (error) {
    return (
      <UnavailableState
        message={error}
        retryLabel="Erneut versuchen"
        onRetry={() => window.location.reload()}
        homeLink
      />
    );
  }

  if (notFound || !question) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-background">
        <p className="text-xl font-light text-foreground">
          Frage nicht gefunden.
        </p>
        <Link
          href="/"
          className="text-sm text-foreground opacity-50 hover:opacity-80 transition-opacity"
        >
          ← Zur Startseite
        </Link>
      </div>
    );
  }

  return (
    <QuestionPresentation
      question={question}
      color={color}
      topLeftAction={{
        label: "← Mehr Fragen",
        onClick: () => {
          const fromSameOrigin = document.referrer.startsWith(
            window.location.origin
          );
          fromSameOrigin ? router.back() : router.push("/");
        },
      }}
      onShare={handleShare}
      showShareToast={showShareToast}
      showSubmitLink
    />
  );
}
