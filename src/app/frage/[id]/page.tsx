import type { Metadata } from "next";
import FrageClient from "./FrageClient";
import { findQuestionById, getAllQuestionIds } from "@/lib/data";

interface Props {
  params: Promise<{ id: string }>;
}

// Static export needs every possible /frage/[id] path enumerated at build time.
export function generateStaticParams() {
  return getAllQuestionIds().map((id) => ({ id }));
}

function toDescription(text: string | null): string {
  if (!text) {
    return "Fragen, die zum Reden bringen.";
  }

  return text.replace(/[#*_`>\-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const question = findQuestionById(id);

  if (!question) {
    return {
      title: "Frage nicht gefunden",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${question.text} — David fragt`;
  const description = toDescription(question.faq);
  const url = `/frage/${id}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url,
      siteName: "David fragt",
      images: [
        {
          url: `${url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: question.text,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${url}/opengraph-image`],
    },
  };
}

export default async function FragePage({ params }: Props) {
  const { id } = await params;
  return <FrageClient id={id} />;
}
