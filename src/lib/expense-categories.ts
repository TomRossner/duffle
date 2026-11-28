export const EXPENSE_GROUPS = [
  {
    id: "ENTERTAINMENT",
    label: "Entertainment",
    className: "tone-emerald",
    items: ["ACTIVITY", "GAMES", "MOVIES", "MUSIC", "SPORTS"],
  },
  {
    id: "FOOD",
    label: "Food and drink",
    className: "tone-orange",
    items: ["FOOD", "GROCERIES", "LIQUOR"],
  },
  {
    id: "HOME",
    label: "Home",
    className: "tone-violet",
    items: ["RENT", "HOUSEHOLD", "FURNITURE", "MAINTENANCE", "PETS"],
  },
  {
    id: "LIFE",
    label: "Life",
    className: "tone-rose",
    items: ["INSURANCE", "MEDICAL", "CLOTHING", "EDUCATION", "GIFTS"],
  },
  {
    id: "TRANSPORTATION",
    label: "Transportation",
    className: "tone-sky",
    items: ["FLIGHT", "STAY", "TRANSPORT", "GAS", "PARKING", "TAXI", "TRAIN", "BICYCLE"],
  },
  {
    id: "UTILITIES",
    label: "Utilities",
    className: "tone-amber",
    items: ["ELECTRICITY", "WATER", "INTERNET", "PHONE"],
  },
  {
    id: "GENERAL",
    label: "General",
    className: "tone-slate",
    items: ["OTHER"],
  },
] as const;

export const EXPENSE_CATEGORIES = EXPENSE_GROUPS.flatMap((group) => group.items);

export const EXPENSE_CATEGORY_LABELS: Record<(typeof EXPENSE_CATEGORIES)[number] | "SETTLEMENT", string> = {
  ACTIVITY: "Activity",
  GAMES: "Games",
  MOVIES: "Movies",
  MUSIC: "Music",
  SPORTS: "Sports",
  FOOD: "Dining out",
  GROCERIES: "Groceries",
  LIQUOR: "Liquor",
  RENT: "Rent",
  HOUSEHOLD: "Household supplies",
  FURNITURE: "Furniture",
  MAINTENANCE: "Maintenance",
  PETS: "Pets",
  INSURANCE: "Insurance",
  MEDICAL: "Medical",
  CLOTHING: "Clothing",
  EDUCATION: "Education",
  GIFTS: "Gifts",
  FLIGHT: "Flight",
  STAY: "Stay",
  TRANSPORT: "Transport",
  GAS: "Gas",
  PARKING: "Parking",
  TAXI: "Taxi",
  TRAIN: "Train",
  BICYCLE: "Bicycle",
  ELECTRICITY: "Electricity",
  WATER: "Water",
  INTERNET: "Internet",
  PHONE: "Phone",
  OTHER: "General",
  SETTLEMENT: "Payment",
};

export function expenseGroupFor(category: string) {
  return EXPENSE_GROUPS.find((group) => (group.items as readonly string[]).includes(category));
}
