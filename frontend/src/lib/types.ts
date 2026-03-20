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
  votesUp: number;
  votesDown: number;
  faqs: Faq[];
  dailyDate: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
  createdAt: string;
  publishedAt: string | null;
  reviewedAt: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
