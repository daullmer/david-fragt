import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import CategoryFilter from "@/components/CategoryFilter";
import { Category } from "@/lib/types";

const mockCategories: Category[] = [
  {
    id: "1",
    name: "A oder B",
    slug: "a-oder-b",
    description: "",
    icon: "🔀",
    sortOrder: 0,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "2",
    name: "Würdest du eher",
    slug: "wuerdest-du-eher",
    description: "",
    icon: "🤔",
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00Z",
  },
];

describe("CategoryFilter", () => {
  it("renders all categories plus 'Alle' button", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selected={null}
        onSelect={() => {}}
      />
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveTextContent("Alle");
    expect(buttons[1]).toHaveTextContent("A oder B");
    expect(buttons[2]).toHaveTextContent("Würdest du eher");
  });


});
