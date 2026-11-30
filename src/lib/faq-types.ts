export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQCategory {
  id: "emergency" | "hospitals" | "accounts" | "privacy" | "devices";
  title: string;
  items: FAQItem[];
}

export interface FAQBundle {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  noResults: string;
  lastReviewed: string;
  reviewedDate: string;
  disclaimerTitle: string;
  disclaimerText: string;
  categories: Record<FAQCategory["id"], { title: string; items: FAQItem[] }>;
}
