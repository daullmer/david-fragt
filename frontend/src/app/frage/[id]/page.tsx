import { getQuestionById } from "@/lib/api";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const question = await getQuestionById(id);
  if (!question) return { title: "Frage nicht gefunden" };

  return {
    title: `${question.text} — David fragt`,
    description: "Fragen, die zum Reden bringen.",
    openGraph: {
      title: question.text,
      description: "Fragen, die zum Reden bringen.",
      type: "website",
    },
  };
}

export default async function FragePage({ params }: Props) {
  const { id } = await params;
  const question = await getQuestionById(id);
  if (!question) notFound();

  // Deterministic color based on question id
  const colorIndex =
    id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
    pastelColors.length;
  const color = pastelColors[colorIndex];

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-8 sm:p-12 md:p-16 lg:p-24"
      style={{ backgroundColor: color.bg }}
    >
      <div className="max-w-5xl w-full text-center">
        <p
          className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-light leading-snug sm:leading-snug md:leading-relaxed"
          style={{ color: color.text }}
        >
          {question.text}
        </p>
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
