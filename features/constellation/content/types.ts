export type CategoryId = "work" | "research" | "projects" | "friends" | "profiles" | "hobbies" | "resources" | "achievements" | "education";

export type PortfolioItem = {
  id: string;
  title: string;
  description: string;
  url?: string;
  date?: string;
};

export type Category = {
  id: CategoryId;
  title: string;
  description: string;
  items: PortfolioItem[];
};

// Item references use "category-id/item-id" (for example, "profiles/github").
export type Connection = { from: string; to: string; label: string };
