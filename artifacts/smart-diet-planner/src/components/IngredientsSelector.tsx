/**
 * IngredientsSelector
 *
 * Lets users pick a dietary filter AND bookmark preferred ingredients.
 *
 * Dietary filter (applied first, at the top):
 *   All Foods · Vegetarian · Vegan · Jain
 *   • Excluded foods are completely hidden from the selector and from plans.
 *   • Switching filter auto-removes any already-selected excluded foods.
 *
 * Preferred ingredients (below the filter):
 *   • Per-category expandable groups with search, Select-All, and Clear.
 *   • Two behaviour toggles: Strict Mode and Allow Fallback.
 */

import { useState, useMemo, useEffect } from "react";
import {
  Search, ChevronDown, ChevronUp, Check, ToggleLeft, ToggleRight,
  Beef, Wheat, Droplets, Leaf, X, Info, Filter,
} from "lucide-react";
import {
  FOODS,
  DIETARY_EXCLUSIONS,
  getDietaryLabel,
  getDietaryDescription,
  getAllowedFoods,
  type Food,
  type DietaryFilter,
  type IngredientPreferences,
} from "@/lib/foodDatabase";

// ─── Dietary filter option config ────────────────────────────────────────────

const DIETARY_OPTIONS: {
  key: DietaryFilter;
  emoji: string;
  color: string;
  activeClass: string;
}[] = [
  {
    key: "all",
    emoji: "🍽️",
    color: "text-gray-300",
    activeClass: "bg-gray-700 border-gray-500 text-white",
  },
  {
    key: "vegetarian",
    emoji: "🥛",
    color: "text-green-400",
    activeClass: "bg-green-500/20 border-green-500/40 text-green-300",
  },
  {
    key: "vegan",
    emoji: "🌱",
    color: "text-emerald-400",
    activeClass: "bg-emerald-500/20 border-emerald-500/40 text-emerald-300",
  },
  {
    key: "jain",
    emoji: "🕊️",
    color: "text-sky-400",
    activeClass: "bg-sky-500/20 border-sky-500/40 text-sky-300",
  },
];

// ─── Category meta ────────────────────────────────────────────────────────────

const CATEGORIES: {
  key: Food["category"];
  label: string;
  icon: React.ElementType;
  accent: string;
  ring: string;
  bg: string;
  badge: string;
}[] = [
  {
    key: "protein",
    label: "Proteins",
    icon: Beef,
    accent: "text-purple-400",
    ring: "border-purple-500/30",
    bg: "bg-purple-500/10",
    badge: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  },
  {
    key: "carbs",
    label: "Carbs & Fruits",
    icon: Wheat,
    accent: "text-yellow-400",
    ring: "border-yellow-500/30",
    bg: "bg-yellow-500/10",
    badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  },
  {
    key: "fats",
    label: "Healthy Fats",
    icon: Droplets,
    accent: "text-orange-400",
    ring: "border-orange-500/30",
    bg: "bg-orange-500/10",
    badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  },
  {
    key: "vegetables",
    label: "Vegetables",
    icon: Leaf,
    accent: "text-emerald-400",
    ring: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function Toggle({
  value, onChange, label, description, color = "emerald",
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="flex items-start gap-3 w-full text-left p-3.5 rounded-xl bg-gray-800/40 border border-white/5 hover:border-white/10 transition"
    >
      {value ? (
        <ToggleRight className={`w-5 h-5 text-${color}-400 shrink-0 mt-0.5`} />
      ) : (
        <ToggleLeft className="w-5 h-5 text-gray-600 shrink-0 mt-0.5" />
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${value ? `text-${color}-300` : "text-gray-300"} transition`}>
          {label}
        </p>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{description}</p>
      </div>
    </button>
  );
}

function FoodChip({
  food, selected, accentBadge, onToggle,
}: {
  food: Food;
  selected: boolean;
  accentBadge: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl border transition-all text-left ${
        selected
          ? `${accentBadge} border-current/30`
          : "bg-gray-800/40 border-white/5 text-gray-300 hover:border-white/15 hover:text-white"
      }`}
    >
      <div
        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-all ${
          selected ? "bg-current/20 border-current" : "border-white/20"
        }`}
      >
        {selected && <Check className="w-2.5 h-2.5" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{food.name}</p>
        <p className="text-xs opacity-60">
          {food.calories} kcal / {food.servingSize}
          {food.servingUnit === "g" || food.servingUnit === "ml" ? food.servingUnit : ` ${food.servingUnit}`}
        </p>
      </div>
    </button>
  );
}

function CategoryGroup({
  cat, foods, selectedIds, onToggleFood, onSelectAll, onClearAll,
}: {
  cat: (typeof CATEGORIES)[number];
  foods: Food[];
  selectedIds: string[];
  onToggleFood: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onClearAll: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(true);
  const Icon = cat.icon;
  const selectedInCat = foods.filter((f) => selectedIds.includes(f.id)).length;

  return (
    <div className={`border rounded-2xl overflow-hidden ${cat.ring} bg-gray-900/40`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 transition"
      >
        <div className={`w-8 h-8 rounded-xl ${cat.bg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-4 h-4 ${cat.accent}`} />
        </div>
        <div className="flex-1 text-left">
          <span className="text-sm font-semibold text-white">{cat.label}</span>
        </div>
        <div className="flex items-center gap-2 mr-1">
          {selectedInCat > 0 && (
            <span className={`text-xs px-2 py-0.5 rounded-full border ${cat.badge}`}>
              {selectedInCat}/{foods.length}
            </span>
          )}
          {open
            ? <ChevronUp className="w-4 h-4 text-gray-500" />
            : <ChevronDown className="w-4 h-4 text-gray-500" />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4">
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => onSelectAll(foods.map((f) => f.id))}
              className="text-xs text-emerald-400 hover:text-emerald-300 transition px-2 py-1 rounded-lg hover:bg-emerald-500/10"
            >
              Select all
            </button>
            <span className="text-gray-700">·</span>
            <button
              type="button"
              onClick={() => onClearAll(foods.map((f) => f.id))}
              className="text-xs text-gray-500 hover:text-gray-300 transition px-2 py-1 rounded-lg hover:bg-white/5"
            >
              Clear
            </button>
          </div>

          {foods.length === 0 ? (
            <p className="text-sm text-gray-600 py-2">No results in this category.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {foods.map((food) => (
                <FoodChip
                  key={food.id}
                  food={food}
                  selected={selectedIds.includes(food.id)}
                  accentBadge={cat.badge}
                  onToggle={() => onToggleFood(food.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  prefs: IngredientPreferences;
  onChange: (prefs: IngredientPreferences) => void;
}

export default function IngredientsSelector({ prefs, onChange }: Props) {
  const [search, setSearch] = useState("");

  const { dietaryFilter, selectedIds, strictMode, allowFallback } = prefs;

  // Foods allowed by the current dietary filter
  const allowedFoods = useMemo(() => getAllowedFoods(dietaryFilter), [dietaryFilter]);

  // Foods matching the search query, within the allowed pool
  const visibleFoods = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allowedFoods;
    return allowedFoods.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.includes(q),
    );
  }, [allowedFoods, search]);

  // When the dietary filter changes, auto-remove excluded foods from selectedIds
  useEffect(() => {
    const allowedSet = new Set(allowedFoods.map((f) => f.id));
    const cleaned = selectedIds.filter((id) => allowedSet.has(id));
    if (cleaned.length !== selectedIds.length) {
      onChange({ ...prefs, selectedIds: cleaned });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dietaryFilter]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  function setFilter(f: DietaryFilter) {
    const excluded = new Set(DIETARY_EXCLUSIONS[f]);
    const cleaned = selectedIds.filter((id) => !excluded.has(id));
    onChange({ ...prefs, dietaryFilter: f, selectedIds: cleaned });
  }

  function toggleFood(id: string) {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    onChange({ ...prefs, selectedIds: next });
  }

  function selectAll(ids: string[]) {
    onChange({ ...prefs, selectedIds: Array.from(new Set([...selectedIds, ...ids])) });
  }

  function clearAll(ids: string[]) {
    onChange({ ...prefs, selectedIds: selectedIds.filter((id) => !ids.includes(id)) });
  }

  function clearEverything() {
    onChange({ ...prefs, selectedIds: [] });
  }

  const excludedCount = DIETARY_EXCLUSIONS[dietaryFilter].length;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* ── Dietary Filter ──────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-semibold text-white">Dietary Filter</span>
          <span className="text-xs text-gray-500 ml-1">
            (applies to ALL meal generation)
          </span>
        </div>

        {/* 4 filter pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietaryFilter === opt.key;
            const excl = DIETARY_EXCLUSIONS[opt.key].length;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`relative flex flex-col items-center gap-1 px-3 py-3 rounded-xl border transition-all ${
                  active
                    ? opt.activeClass
                    : "bg-gray-800/40 border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-200"
                }`}
              >
                {active && (
                  <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-current/20 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                )}
                <span className="text-xl leading-none">{opt.emoji}</span>
                <span className="text-xs font-semibold">{getDietaryLabel(opt.key)}</span>
                {excl > 0 && (
                  <span className="text-xs opacity-60">
                    {excl} excluded
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Description of active filter */}
        <div className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm ${
          dietaryFilter === "all"
            ? "bg-gray-800/30 border-white/5 text-gray-400"
            : dietaryFilter === "vegetarian"
            ? "bg-green-500/8 border-green-500/20 text-green-300"
            : dietaryFilter === "vegan"
            ? "bg-emerald-500/8 border-emerald-500/20 text-emerald-300"
            : "bg-sky-500/8 border-sky-500/20 text-sky-300"
        }`}>
          <Info className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
          <span>{getDietaryDescription(dietaryFilter)}</span>
          {excludedCount > 0 && (
            <span className="ml-auto shrink-0 text-xs opacity-70">
              {allowedFoods.length}/{FOODS.length} foods shown
            </span>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-white/8" />

      {/* ── Preferred ingredients header ────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          {selectedIds.length === 0 ? (
            <span className="text-sm text-gray-500 italic">
              No preferences set — all {allowedFoods.length} allowed foods used equally.
            </span>
          ) : (
            <>
              <span className="text-sm font-medium text-white">
                {selectedIds.length} ingredient{selectedIds.length !== 1 ? "s" : ""} preferred
              </span>
              <button
                type="button"
                onClick={clearEverything}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-400 transition px-2 py-1 rounded-lg hover:bg-red-500/10"
              >
                <X className="w-3 h-3" />
                Clear all
              </button>
            </>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {FOODS.filter((f) => selectedIds.slice(0, 5).includes(f.id)).map((f) => (
              <span
                key={f.id}
                className="text-xs px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full"
              >
                {f.name}
              </span>
            ))}
            {selectedIds.length > 5 && (
              <span className="text-xs px-2 py-0.5 bg-gray-800 text-gray-400 border border-white/10 rounded-full">
                +{selectedIds.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Behaviour toggles ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Toggle
          value={strictMode}
          onChange={(v) =>
            onChange({ ...prefs, strictMode: v, allowFallback: v ? false : allowFallback })
          }
          label="Use only preferred ingredients"
          description="Meal slots with no preferred food are skipped. Best when you've selected many ingredients."
          color="emerald"
        />
        <Toggle
          value={!strictMode && allowFallback}
          onChange={(v) => {
            if (strictMode) return;
            onChange({ ...prefs, allowFallback: v });
          }}
          label="Allow fallback ingredients"
          description="If a slot has no preferred pick, use any allowed food and mark it as fallback."
          color="amber"
        />
      </div>

      {/* Contextual info notes */}
      {strictMode && (
        <div className="flex items-start gap-2.5 px-4 py-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-emerald-300">Strict mode on.</strong> Only your preferred ingredients will appear. Select at least one Protein, Carb, and Vegetable for complete meals.
          </p>
        </div>
      )}
      {!strictMode && !allowFallback && selectedIds.length > 0 && (
        <div className="flex items-start gap-2.5 px-4 py-3 bg-amber-500/5 border border-amber-500/15 rounded-xl">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-amber-300">Fallback disabled.</strong> Categories with no preferred ingredient will be skipped — meals may be smaller than your calorie target.
          </p>
        </div>
      )}

      {/* ── Search ─────────────────────────────────────────────────────────── */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${allowedFoods.length} allowed foods…`}
          className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── Category groups (only allowed foods) ────────────────────────────── */}
      <div className="space-y-3">
        {CATEGORIES.map((cat) => {
          const foods = visibleFoods.filter((f) => f.category === cat.key);
          if (search && foods.length === 0) return null;
          return (
            <CategoryGroup
              key={cat.key}
              cat={cat}
              foods={foods}
              selectedIds={selectedIds}
              onToggleFood={toggleFood}
              onSelectAll={selectAll}
              onClearAll={clearAll}
            />
          );
        })}

        {visibleFoods.length === 0 && (
          <div className="text-center py-6 text-gray-500 text-sm">
            No foods match your search in this dietary filter.
          </div>
        )}
      </div>
    </div>
  );
}
