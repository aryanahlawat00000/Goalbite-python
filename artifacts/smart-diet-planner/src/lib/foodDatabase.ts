// ─── Types ───────────────────────────────────────────────────────────────────

export interface Food {
  id: string;
  name: string;
  category: "protein" | "carbs" | "fats" | "vegetables";
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  servingUnit: string;
  servingSize: number;
}

/**
 * MealItem now carries isFallback: true when the food was pulled from the
 * full database because no preferred ingredient could fill that slot.
 * isFallback is false (or absent) when the food was a user-preferred pick.
 */
export interface MealItem {
  food: Food;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  isFallback?: boolean;
}

export interface Meal {
  name: string;
  time: string;
  items: MealItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

export interface DietPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

/**
 * Dietary filter — restricts which foods are ever used in a plan.
 *
 *  all          → no restriction; every food is available
 *  vegetarian   → excludes meat and fish; dairy + eggs allowed
 *  vegan        → excludes all animal products (meat, fish, eggs, dairy, ghee)
 *  jain         → excludes meat, fish, eggs, AND root vegetables
 *                 (potato, sweet potato, carrot — underground foods per Jain diet)
 */
export type DietaryFilter = "all" | "vegetarian" | "vegan" | "jain";

/** Food IDs excluded for each dietary filter */
export const DIETARY_EXCLUSIONS: Record<DietaryFilter, string[]> = {
  all: [],
  vegetarian: [
    "chicken_breast", "fish",
  ],
  vegan: [
    "chicken_breast", "fish",
    "eggs", "paneer", "greek_yogurt", "milk", "curd", "whey_protein",
    "ghee",
  ],
  jain: [
    // No meat or eggs
    "chicken_breast", "fish", "eggs",
    // No root vegetables (underground produce)
    "potato", "sweet_potato", "carrot",
  ],
};

/** Human-readable label for a dietary filter */
export function getDietaryLabel(f: DietaryFilter): string {
  return { all: "All Foods", vegetarian: "Vegetarian", vegan: "Vegan", jain: "Jain" }[f];
}

/** One-line description shown in the UI */
export function getDietaryDescription(f: DietaryFilter): string {
  return {
    all: "No restrictions — all 35 foods available",
    vegetarian: "Excludes meat & fish; dairy and eggs allowed",
    vegan: "Excludes all animal products — plants only",
    jain: "Excludes meat, eggs & root vegetables",
  }[f];
}

/** Return only foods allowed under the given dietary filter */
export function getAllowedFoods(filter: DietaryFilter): Food[] {
  const excluded = new Set(DIETARY_EXCLUSIONS[filter]);
  return FOODS.filter((f) => !excluded.has(f.id));
}

/**
 * Ingredient preferences saved in the user's profile.
 *
 * dietaryFilter– restricts the whole food pool before any other logic runs.
 *                Excluded foods are never shown in the selector and never
 *                appear in generated plans.
 * selectedIds  – food IDs the user has bookmarked as preferred.
 *                Must be a subset of foods allowed by dietaryFilter.
 * strictMode   – when true, only preferred foods are ever used; if a category
 *                has no preferred food the slot is simply omitted from the meal.
 * allowFallback– when false AND strictMode is false, meal generation still
 *                prefers user picks but also falls back to the allowed pool
 *                and marks those items as fallback.
 */
export interface IngredientPreferences {
  dietaryFilter: DietaryFilter;
  selectedIds: string[];
  strictMode: boolean;
  allowFallback: boolean;
}

export const DEFAULT_PREFS: IngredientPreferences = {
  dietaryFilter: "all",
  selectedIds: [],
  strictMode: false,
  allowFallback: true,
};

// ─── Food database (35 items) ─────────────────────────────────────────────────

export const FOODS: Food[] = [
  // ── Proteins ──────────────────────────────────────────────────────────────
  { id: "paneer",         name: "Paneer",                category: "protein",    calories: 265, protein: 18,   carbs: 1.2,  fats: 20,   fiber: 0,    servingUnit: "g",      servingSize: 100 },
  { id: "tofu",           name: "Tofu",                  category: "protein",    calories: 76,  protein: 8,    carbs: 1.9,  fats: 4.8,  fiber: 0.3,  servingUnit: "g",      servingSize: 100 },
  { id: "soya_chunks",    name: "Soya Chunks",           category: "protein",    calories: 345, protein: 52,   carbs: 33,   fats: 0.5,  fiber: 13,   servingUnit: "g",      servingSize: 100 },
  { id: "lentils",        name: "Lentils (Dal)",         category: "protein",    calories: 116, protein: 9,    carbs: 20,   fats: 0.4,  fiber: 8,    servingUnit: "g",      servingSize: 100 },
  { id: "chickpeas",      name: "Chickpeas",             category: "protein",    calories: 164, protein: 9,    carbs: 27,   fats: 2.6,  fiber: 8,    servingUnit: "g",      servingSize: 100 },
  { id: "rajma",          name: "Rajma (Kidney Beans)",  category: "protein",    calories: 127, protein: 8.7,  carbs: 22,   fats: 0.5,  fiber: 6.4,  servingUnit: "g",      servingSize: 100 },
  { id: "black_chana",    name: "Black Chana",           category: "protein",    calories: 164, protein: 10,   carbs: 27,   fats: 2.5,  fiber: 7,    servingUnit: "g",      servingSize: 100 },
  { id: "eggs",           name: "Eggs",                  category: "protein",    calories: 155, protein: 13,   carbs: 1.1,  fats: 11,   fiber: 0,    servingUnit: "piece",  servingSize: 1   },
  { id: "chicken_breast", name: "Chicken Breast",        category: "protein",    calories: 165, protein: 31,   carbs: 0,    fats: 3.6,  fiber: 0,    servingUnit: "g",      servingSize: 100 },
  { id: "fish",           name: "Fish (Rohu/Salmon)",    category: "protein",    calories: 128, protein: 20,   carbs: 0,    fats: 5,    fiber: 0,    servingUnit: "g",      servingSize: 100 },
  { id: "greek_yogurt",   name: "Greek Yogurt",          category: "protein",    calories: 59,  protein: 10,   carbs: 3.6,  fats: 0.4,  fiber: 0,    servingUnit: "g",      servingSize: 100 },
  { id: "milk",           name: "Milk (Full Fat)",       category: "protein",    calories: 61,  protein: 3.2,  carbs: 4.8,  fats: 3.3,  fiber: 0,    servingUnit: "ml",     servingSize: 200 },
  { id: "curd",           name: "Curd (Dahi)",           category: "protein",    calories: 61,  protein: 3.5,  carbs: 4.7,  fats: 3.3,  fiber: 0,    servingUnit: "g",      servingSize: 100 },
  { id: "whey_protein",   name: "Whey Protein",          category: "protein",    calories: 120, protein: 24,   carbs: 3,    fats: 1.5,  fiber: 0,    servingUnit: "scoop",  servingSize: 1   },

  // ── Carbs & Fruits ────────────────────────────────────────────────────────
  { id: "white_rice",     name: "White Rice (cooked)",   category: "carbs",      calories: 130, protein: 2.7,  carbs: 28,   fats: 0.3,  fiber: 0.4,  servingUnit: "g",      servingSize: 100 },
  { id: "brown_rice",     name: "Brown Rice (cooked)",   category: "carbs",      calories: 111, protein: 2.6,  carbs: 23,   fats: 0.9,  fiber: 1.8,  servingUnit: "g",      servingSize: 100 },
  { id: "oats",           name: "Oats",                  category: "carbs",      calories: 389, protein: 17,   carbs: 66,   fats: 7,    fiber: 11,   servingUnit: "g",      servingSize: 100 },
  { id: "bread",          name: "Whole Wheat Bread",     category: "carbs",      calories: 247, protein: 13,   carbs: 41,   fats: 4.2,  fiber: 7,    servingUnit: "slice",  servingSize: 1   },
  { id: "sweet_potato",   name: "Sweet Potato (boiled)", category: "carbs",      calories: 86,  protein: 1.6,  carbs: 20,   fats: 0.1,  fiber: 3,    servingUnit: "g",      servingSize: 100 },
  { id: "potato",         name: "Potato (boiled)",       category: "carbs",      calories: 87,  protein: 1.9,  carbs: 20,   fats: 0.1,  fiber: 1.8,  servingUnit: "g",      servingSize: 100 },
  { id: "banana",         name: "Banana",                category: "carbs",      calories: 89,  protein: 1.1,  carbs: 23,   fats: 0.3,  fiber: 2.6,  servingUnit: "piece",  servingSize: 1   },
  { id: "apple",          name: "Apple",                 category: "carbs",      calories: 52,  protein: 0.3,  carbs: 14,   fats: 0.2,  fiber: 2.4,  servingUnit: "piece",  servingSize: 1   },
  { id: "papaya",         name: "Papaya",                category: "carbs",      calories: 43,  protein: 0.5,  carbs: 11,   fats: 0.3,  fiber: 1.7,  servingUnit: "g",      servingSize: 100 },

  // ── Healthy Fats ──────────────────────────────────────────────────────────
  { id: "peanut_butter",  name: "Peanut Butter",         category: "fats",       calories: 588, protein: 25,   carbs: 20,   fats: 50,   fiber: 6,    servingUnit: "tbsp",   servingSize: 2   },
  { id: "almonds",        name: "Almonds",               category: "fats",       calories: 579, protein: 21,   carbs: 22,   fats: 50,   fiber: 12.5, servingUnit: "g",      servingSize: 30  },
  { id: "cashews",        name: "Cashews",               category: "fats",       calories: 553, protein: 18,   carbs: 30,   fats: 44,   fiber: 3.3,  servingUnit: "g",      servingSize: 30  },
  { id: "walnuts",        name: "Walnuts",               category: "fats",       calories: 654, protein: 15,   carbs: 14,   fats: 65,   fiber: 6.7,  servingUnit: "g",      servingSize: 30  },
  { id: "olive_oil",      name: "Olive Oil",             category: "fats",       calories: 884, protein: 0,    carbs: 0,    fats: 100,  fiber: 0,    servingUnit: "tbsp",   servingSize: 1   },
  { id: "ghee",           name: "Ghee",                  category: "fats",       calories: 900, protein: 0,    carbs: 0,    fats: 100,  fiber: 0,    servingUnit: "tsp",    servingSize: 1   },

  // ── Vegetables ────────────────────────────────────────────────────────────
  { id: "broccoli",       name: "Broccoli",              category: "vegetables", calories: 34,  protein: 2.8,  carbs: 7,    fats: 0.4,  fiber: 2.6,  servingUnit: "g",      servingSize: 100 },
  { id: "spinach",        name: "Spinach",               category: "vegetables", calories: 23,  protein: 2.9,  carbs: 3.6,  fats: 0.4,  fiber: 2.2,  servingUnit: "g",      servingSize: 100 },
  { id: "carrot",         name: "Carrot",                category: "vegetables", calories: 41,  protein: 0.9,  carbs: 10,   fats: 0.2,  fiber: 2.8,  servingUnit: "g",      servingSize: 100 },
  { id: "cucumber",       name: "Cucumber",              category: "vegetables", calories: 16,  protein: 0.7,  carbs: 3.6,  fats: 0.1,  fiber: 0.5,  servingUnit: "g",      servingSize: 100 },
  { id: "tomato",         name: "Tomato",                category: "vegetables", calories: 18,  protein: 0.9,  carbs: 3.9,  fats: 0.2,  fiber: 1.2,  servingUnit: "g",      servingSize: 100 },
  { id: "capsicum",       name: "Capsicum (Bell Pepper)", category: "vegetables", calories: 31, protein: 1,    carbs: 6,    fats: 0.3,  fiber: 2.1,  servingUnit: "g",      servingSize: 100 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Seeded Fisher-Yates shuffle — same inputs always produce the same order */
function pickRandom<T>(arr: T[], count: number, seed: number): T[] {
  const shuffled = [...arr];
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

/** Scale a food item so it hits targetCalories exactly */
function scaleToCalories(food: Food, targetCalories: number, isFallback = false): MealItem {
  const ratio = targetCalories / food.calories;
  const quantity = Math.round(ratio * food.servingSize * 10) / 10;
  return {
    food,
    quantity,
    calories: Math.round(targetCalories),
    protein: Math.round(food.protein * ratio * 10) / 10,
    carbs: Math.round(food.carbs * ratio * 10) / 10,
    fats: Math.round(food.fats * ratio * 10) / 10,
    isFallback,
  };
}

/**
 * Pick one food for a meal slot, respecting user preferences.
 *
 * Logic:
 *  1. If the user has preferred foods, try to pick from those first.
 *  2. If no preferred food exists in this category:
 *     - strictMode  → skip this slot entirely (return null)
 *     - !strictMode → fall back to the full category and mark isFallback = true
 *  3. If the user has NO preferences at all, treat entire database as available.
 */
function pickForSlot(
  allFoods: Food[],
  slotSeed: number,
  targetCals: number,
  preferredIds: string[],
  strictMode: boolean,
): MealItem | null {
  if (allFoods.length === 0) return null;

  const hasPrefs = preferredIds.length > 0;

  if (hasPrefs) {
    // Preferred foods available in this category?
    const preferred = allFoods.filter((f) => preferredIds.includes(f.id));
    if (preferred.length > 0) {
      const [picked] = pickRandom(preferred, 1, slotSeed);
      if (picked) return scaleToCalories(picked, targetCals, false);
    }

    // No preferred food in this category — apply policy
    if (strictMode) return null;

    // Fallback: use any food from this category, mark it
    const [picked] = pickRandom(allFoods, 1, slotSeed);
    if (picked) return scaleToCalories(picked, targetCals, true);
    return null;
  }

  // No preferences set at all — use the full category normally
  const [picked] = pickRandom(allFoods, 1, slotSeed);
  if (picked) return scaleToCalories(picked, targetCals, false);
  return null;
}

/**
 * Build a single named meal (Breakfast / Lunch / Dinner / Snacks).
 * Calorie allocation across macro categories follows the user's goal.
 */
function buildMeal(
  name: string,
  time: string,
  targetCalories: number,
  allProteins: Food[],
  allCarbs: Food[],
  allVegs: Food[],
  allFats: Food[],
  goal: string,
  seed: number,
  preferredIds: string[],
  strictMode: boolean,
): Meal {
  const items: MealItem[] = [];

  // Macro split by goal
  const proteinCals = goal === "muscle_gain" ? targetCalories * 0.35 : targetCalories * 0.3;
  const carbCals    = goal === "fat_loss"    ? targetCalories * 0.35 : targetCalories * 0.4;
  const vegCals     = targetCalories * 0.1;
  const fatCals     = targetCalories - proteinCals - carbCals - vegCals;

  // Pick one food per slot
  const pItem = pickForSlot(allProteins, seed,     proteinCals, preferredIds, strictMode);
  const cItem = pickForSlot(allCarbs,    seed + 1,  carbCals,   preferredIds, strictMode);
  const vItem = pickForSlot(allVegs,     seed + 2,  vegCals,    preferredIds, strictMode);
  const fItem = goal !== "fat_loss"
    ? pickForSlot(allFats, seed + 3, fatCals, preferredIds, strictMode)
    : null;

  if (pItem) items.push(pItem);
  if (cItem) items.push(cItem);
  if (vItem) items.push(vItem);
  if (fItem) items.push(fItem);

  const totals = items.reduce(
    (acc, i) => ({
      cal: acc.cal + i.calories,
      pro: acc.pro + i.protein,
      car: acc.car + i.carbs,
      fat: acc.fat + i.fats,
    }),
    { cal: 0, pro: 0, car: 0, fat: 0 },
  );

  return {
    name,
    time,
    items,
    totalCalories: totals.cal,
    totalProtein: totals.pro,
    totalCarbs: totals.car,
    totalFats: totals.fat,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generate a full-day diet plan.
 *
 * @param targetCalories  Daily calorie target (from TDEE calculation).
 * @param goal            "fat_loss" | "muscle_gain" | "maintenance"
 * @param seed            Random seed — same seed + same inputs → same plan.
 * @param prefs           Optional ingredient preferences (defaults to no filter).
 */
export function generateDietPlan(
  targetCalories: number,
  goal: string,
  seed: number = Date.now(),
  prefs: IngredientPreferences = DEFAULT_PREFS,
): DietPlan {
  const { selectedIds, strictMode, dietaryFilter } = prefs;

  // Apply dietary filter FIRST — excluded foods never appear anywhere in the plan
  const allowed = getAllowedFoods(dietaryFilter ?? "all");

  // Category pools are now scoped to allowed foods only
  const allProteins = allowed.filter((f) => f.category === "protein");
  const allCarbs    = allowed.filter((f) => f.category === "carbs");
  const allFats     = allowed.filter((f) => f.category === "fats");
  const allVegs     = allowed.filter((f) => f.category === "vegetables");

  // Also clean selectedIds — remove any IDs that are now excluded by the dietary filter
  const allowedIds = new Set(allowed.map((f) => f.id));
  const filteredSelectedIds = selectedIds.filter((id) => allowedIds.has(id));

  // Calorie split across meals (30 / 35 / 25 / 10)
  const breakfastCals = Math.round(targetCalories * 0.3);
  const lunchCals     = Math.round(targetCalories * 0.35);
  const dinnerCals    = Math.round(targetCalories * 0.25);
  const snackCals     = targetCalories - breakfastCals - lunchCals - dinnerCals;

  // Pass filteredSelectedIds so excluded dietary foods are never treated as "preferred"
  const breakfast = buildMeal("Breakfast", "7:00 - 8:00 AM",   breakfastCals, allProteins, allCarbs, allVegs, allFats, goal, seed,       filteredSelectedIds, strictMode);
  const lunch     = buildMeal("Lunch",     "12:30 - 1:30 PM",  lunchCals,     allProteins, allCarbs, allVegs, allFats, goal, seed + 100,  filteredSelectedIds, strictMode);
  const dinner    = buildMeal("Dinner",    "7:00 - 8:00 PM",   dinnerCals,    allProteins, allCarbs, allVegs, allFats, goal, seed + 200,  filteredSelectedIds, strictMode);

  // Snacks: protein + fat foods only (from allowed pool)
  const snackProteinPool = allProteins.slice(0, 6);
  const snackFatPool     = allFats.slice(0, 4);
  const snackPool        = [...snackProteinPool, ...snackFatPool];

  const snackItem = pickForSlot(snackPool, seed + 300, snackCals, filteredSelectedIds, strictMode)
    ?? (allProteins[0] ? scaleToCalories(allProteins[0], snackCals, false) : scaleToCalories(FOODS.filter(f => f.category === "protein")[0], snackCals, false));

  const snacks: Meal = {
    name: "Snacks",
    time: "4:00 - 5:00 PM",
    items: [snackItem],
    totalCalories: snackItem.calories,
    totalProtein: snackItem.protein,
    totalCarbs: snackItem.carbs,
    totalFats: snackItem.fats,
  };

  const all = [breakfast, lunch, dinner, snacks];
  return {
    breakfast,
    lunch,
    dinner,
    snacks,
    totalCalories: all.reduce((a, m) => a + m.totalCalories, 0),
    totalProtein:  all.reduce((a, m) => a + m.totalProtein, 0),
    totalCarbs:    all.reduce((a, m) => a + m.totalCarbs, 0),
    totalFats:     all.reduce((a, m) => a + m.totalFats, 0),
  };
}

export function searchFoods(query: string): Food[] {
  const q = query.toLowerCase().trim();
  if (!q) return FOODS;
  return FOODS.filter((f) => f.name.toLowerCase().includes(q) || f.category.includes(q));
}

export function getFoodsByCategory(category: Food["category"]): Food[] {
  return FOODS.filter((f) => f.category === category);
}
