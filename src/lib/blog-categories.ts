// Markdown uses these keys in both languages. Order also controls the blog filter.
export const blogCategories = [
  "Email",
  "Calendar & Contacts",
  "Protocols",
  "Sync & Offline",
  "Privacy & Security",
  "News",
] as const;

export type BlogCategory = (typeof blogCategories)[number];
