import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getPublicSiteHost, getPublishedQuestionById } from "@/lib/serverApi";

export const alt = "David fragt Vorschau";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const revalidate = 900;

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OpenGraphImage({ params }: Props) {
  const { id } = await params;
  const question = await getPublishedQuestionById(id);
  const siteHost = getPublicSiteHost();

  if (!question) {
    notFound();
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, rgb(247, 243, 239) 0%, rgb(239, 229, 215) 100%)",
          padding: "64px",
          color: "rgb(74, 69, 69)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 28,
              letterSpacing: 2,
              textTransform: "uppercase",
              opacity: 0.6,
            }}
          >
            David fragt
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              lineHeight: 1.15,
              fontWeight: 500,
              maxWidth: 980,
              whiteSpace: "pre-wrap",
            }}
          >
            {question.text}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 28,
            opacity: 0.7,
          }}
        >
          <div style={{ display: "flex" }}>Fragen, die zum Reden bringen.</div>
          <div style={{ display: "flex" }}>{siteHost}</div>
        </div>
      </div>
    ),
    size
  );
}