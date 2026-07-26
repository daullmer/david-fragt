export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string | null;
  sortOrder: number;
}

export interface Question {
  id: string;
  categoryId: string;
  text: string;
  faq: string | null;
}
