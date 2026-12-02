import type { RecipeCategory, RecipePreview } from "@/types/recipe";

export const SITE_CONFIG = {
  name: "Chef_Book",
  tagline: "Cook, share, and collect recipes made with care.",
  description:
    "A modern social recipe platform where home cooks and culinary creators share tested dishes, kitchen notes, and seasonal inspiration.",
} as const;

export interface NavLinkItem {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Discover", href: "#featured-recipes" },
  { label: "Categories", href: "#categories" },
  { label: "Community", href: "#community" },
];

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  {
    id: "weeknight-dinners",
    label: "Weeknight Dinners",
    description: "30-minute comfort meals with minimal prep.",
    recipeCount: 42,
  },
  {
    id: "artisan-baking",
    label: "Artisan Baking",
    description: "Sourdough loaves, pastries, and warm desserts.",
    recipeCount: 28,
  },
  {
    id: "plant-forward",
    label: "Plant-Forward",
    description: "Vibrant seasonal bowls, salads, and roasted greens.",
    recipeCount: 35,
  },
  {
    id: "street-food",
    label: "Global Street Food",
    description: "Bold spices, skewers, noodles, and handmade sauces.",
    recipeCount: 19,
  },
  {
    id: "slow-simmered",
    label: "Slow & Simmered",
    description: "Weekend braises, stocks, and rich stews.",
    recipeCount: 16,
  },
  {
    id: "morning-table",
    label: "Morning Table",
    description: "Brunch classics, coffee pairings, and skillet eggs.",
    recipeCount: 24,
  },
];

export const FEATURED_RECIPES: RecipePreview[] = [
  {
    id: "charred-harissa-chickpeas",
    title: "Charred Harissa Chickpeas & Whipped Yogurt",
    summary:
      "Crispy spiced chickpeas roasted with shallots and served over cool lemon-herb yogurt with warm flatbread.",
    authorName: "Maya Lin",
    authorHandle: "@mayacooks",
    prepTimeMinutes: 25,
    servings: 4,
    difficulty: "Easy",
    category: "Plant-Forward",
    accentTone: "terracotta",
  },
  {
    id: "brown-butter-sage-gnocchi",
    title: "Brown Butter & Crispy Sage Ricotta Gnocchi",
    summary:
      "Pillow-soft homemade ricotta dumplings tossed in nutty browned butter, black pepper, and aged Parmigiano.",
    authorName: "Luca Moretti",
    authorHandle: "@lucaskitchen",
    prepTimeMinutes: 40,
    servings: 2,
    difficulty: "Medium",
    category: "Weeknight Dinners",
    accentTone: "amber",
  },
  {
    id: "cardamom-pistachio-focaccia",
    title: "Roasted Peach & Cardamom Focaccia",
    summary:
      "High-hydration olive oil dough dimpled with caramelized summer peaches, crushed cardamom, and sea salt.",
    authorName: "Nadia Haddad",
    authorHandle: "@nadiabakes",
    prepTimeMinutes: 55,
    servings: 8,
    difficulty: "Chef's Touch",
    category: "Artisan Baking",
    accentTone: "sage",
  },
  {
    id: "miso-ginger-broth-noodles",
    title: "20-Minute Miso Ginger Broth Noodles",
    summary:
      "Savory white miso and toasted sesame broth topped with charred bok choy, soft-boiled egg, and chili oil.",
    authorName: "Kenji Sato",
    authorHandle: "@kenjibowl",
    prepTimeMinutes: 20,
    servings: 2,
    difficulty: "Easy",
    category: "Global Street Food",
    accentTone: "espresso",
  },
];

export const FOOTER_SECTIONS = [
  {
    title: "Explore",
    links: [
      { label: "Featured Recipes", href: "#featured-recipes" },
      { label: "Browse Categories", href: "#categories" },
      { label: "Seasonal Picks", href: "#featured-recipes" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Home Cooks", href: "#community" },
      { label: "Kitchen Notes", href: "#community" },
      { label: "Recipe Guidelines", href: "#community" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "About Chef_Book", href: "#top" },
      { label: "Design System", href: "#featured-recipes" },
      { label: "Roadmap", href: "#community" },
    ],
  },
] as const;
