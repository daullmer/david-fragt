export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Question {
  id: string;
  categoryId: string;
  text: string;
  status: "PUBLISHED" | "PENDING" | "REJECTED";
  submittedBy: string | null;
  upvotes: number;
  downvotes: number;
  faqs: Faq[];
  dailyDate: string | null;
  createdAt: string;
  publishedAt: string | null;
}
