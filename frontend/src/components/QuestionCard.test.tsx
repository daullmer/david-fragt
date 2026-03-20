import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import QuestionCard from "@/components/QuestionCard";
import { Question } from "@/lib/types";

vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}));

const mockQuestion: Question = {
  id: "1",
  categoryId: "cat1",
  text: "Gang, Mitte oder Fenster?",
  status: "PUBLISHED",
  submittedBy: null,
  votesUp: 5,
  votesDown: 1,
  faqs: [
    {
      question: "Mit wem bin ich unterwegs?",
      answer: "Mit deiner besten Freundin.",
    },
  ],
  dailyDate: null,
  reviewedBy: null,
  reviewNote: null,
  createdAt: "2026-01-01T00:00:00Z",
  publishedAt: "2026-01-01T00:00:00Z",
  reviewedAt: null,
};

describe("QuestionCard", () => {
  it("renders question text", () => {
    render(<QuestionCard question={mockQuestion} />);
    expect(screen.getByText("Gang, Mitte oder Fenster?")).toBeInTheDocument();
  });

  it("renders vote counts", () => {
    render(<QuestionCard question={mockQuestion} />);
    expect(screen.getAllByText(/👍/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/👎/).length).toBeGreaterThan(0);
  });

  it("renders FAQ entries", () => {
    render(<QuestionCard question={mockQuestion} />);
    const details = document.querySelector("details");
    expect(details).toBeInTheDocument();
  });

  it("renders empty state when no question", () => {
    render(<QuestionCard question={null} />);
    expect(
      screen.getByText(/Keine Frage gefunden/)
    ).toBeInTheDocument();
  });

  it("renders loading state", () => {
    const { container } = render(<QuestionCard question={null} loading />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });
});
