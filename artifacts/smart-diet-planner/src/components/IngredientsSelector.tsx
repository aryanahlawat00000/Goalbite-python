import { useState, useMemo, useEffect } from "react";
import {
  Search, ChevronDown, ChevronUp, Check, ToggleLeft, ToggleRight,
  Beef, Wheat, Droplets, Leaf, X, Info, Filter,
  UtensilsCrossed, Milk, Sprout, Bird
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

const DIETARY_OPTIONS: {
  key: DietaryFilter;
  icon: React.ElementType;
  color: string;
  activeClass: string;
}[] = [
  {
    key: "all",
    icon: UtensilsCrossed,
    color: "text-slate-600",
    activeClass: "bg-slate-800 border-slate-700 text-white",
  },
  {
    key: "vegetarian",
    icon: Milk,
    color: "text-emerald-600",
    activeClass: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    key: "vegan",
    icon: Sprout,
    color: "text-teal-600",
    activeClass: "bg-teal-50 border-teal-200 text-teal-700",
  },
  {
    key: "jain",
    icon: Bird,
    color: "text-cyan-600",
    activeClass: "bg-cyan-50 border-cyan-200 text-cyan-700",
  },
];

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
    accent: "text-purple-600",
    ring: "border-purple-200",
    bg: "bg-purple-50",
    badge: "bg-purple-100 text-purple-700 border-purple-200",
  },
  {
    key: "carbs",
    label: "Carbs & Fruits",
    icon: Wheat,
    accent: "text-yellow-600",
    ring: "border-yellow-200",
    bg: "bg-yellow-50",
    badge: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  {
    key: "fats",
    label: "Healthy Fats",
    icon: Droplets,
    accent: "text-orange-600",
    ring: "border-orange-200",
    bg: "bg-orange-50",
    badge: "bg-orange-100 text-orange-700 border-orange-200",
  },
  {
    key: "vegetables",
    label: "Vegetables",
    icon: Leaf,
    accent: "text-emerald-600",
    ring: "border-emerald-200",
    bg: "bg-emerald-50",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
];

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
      className={`flex items-start gap-3 w-full text-left p-4 rounded-xl border transition-all duration-200 ${
        value ? `bg-${color}-50/50 border-${color}-200` : `bg-white border-slate-200 hover:border-slate-300`
      }`}
    >
      {value ? (
        <ToggleRight className={`w-5 h-5 text-${color}-600 shrink-0 mt-0.5`} />
      ) : (
        <ToggleLeft className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${value ? `text-${color}-800` : "text-slate-700"} transition`}>
          {label}
        </p>
        <p className={`text-xs mt-1 leading-relaxed ${value ? `text-${color}-600/80` : "text-slate-500"}`}>{description}</p>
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
      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl border transition-all text-left shadow-sm ${
        selected
          ? `${accentBadge} shadow-none border-current/30 ring-1 ring-current/20`
          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
      }`}
    >
      <div
        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-all ${
          selected ? "bg-current/20 border-current" : "border-slate-300 bg-white"
        }`}
      >
        {selected && <Check className="w-3 h-3 stroke-[3]" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{food.name}</p>
        <p className={`text-xs ${selected ? 'opacity-80' : 'text-slate-500'}`}>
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
    <div className={`border rounded-2xl overflow-hidden ${cat.ring} bg-white shadow-sm`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 px-5 py-4 hover:bg-slate-50 transition-colors ${open ? `border-b ${cat.ring} bg-slate-50/50` : ''}`}
      >
        <div className={`w-10 h-10 rounded-xl ${cat.bg} flex items-center justify-center shrink-0 border ${cat.ring}`}>
          <Icon className={`w-5 h-5 ${cat.accent}`} />
        </div>
        <div className="flex-1 text-left">
          <span className="text-base font-semibold text-slate-800">{cat.label}</span>
        </div>
        <div className="flex items-center gap-3">
          {selectedInCat > 0 && (
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${cat.badge}`}>
              {selectedInCat}/{foods.length}
            </span>
          )}
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-500">
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {open && (
        <div className="p-5">
          <div className="flex items-center gap-2 mb-4 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
            <button
              type="button"
              onClick={() => onSelectAll(foods.map((f) => f.id))}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition px-2 py-1 rounded-md hover:bg-emerald-50"
            >
              Select all
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => onClearAll(foods.map((f) => f.id))}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700 transition px-2 py-1 rounded-md hover:bg-slate-200"
            >
              Clear
            </button>
          </div>

          {foods.length === 0 ? (
            <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-sm text-slate-500">No results in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

interface Props {
  prefs: IngredientPreferences;
  onChange: (prefs: IngredientPreferences) => void;
}

export default function IngredientsSelector({ prefs, onChange }: Props) {
  const [search, setSearch] = useState("");

  const { dietaryFilter, selectedIds, strictMode, allowFallback } = prefs;

  const allowedFoods = useMemo(() => getAllowedFoods(dietaryFilter), [dietaryFilter]);

  const visibleFoods = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allowedFoods;
    return allowedFoods.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.includes(q),
    );
  }, [allowedFoods, search]);

  useEffect(() => {
    const allowedSet = new Set(allowedFoods.map((f) => f.id));
    const cleaned = selectedIds.filter((id) => allowedSet.has(id));
    if (cleaned.length !== selectedIds.length) {
      onChange({ ...prefs, selectedIds: cleaned });
    }
  }, [dietaryFilter]);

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

  return (
    <div className="space-y-8">

      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
            <Filter className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Dietary Filter</h3>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md ml-2">
            Applies to all plans
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietaryFilter === opt.key;
            const excl = DIETARY_EXCLUSIONS[opt.key].length;
            const Icon = opt.icon;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  active
                    ? `${opt.activeClass} shadow-sm ring-2 ring-current/10`
                    : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {active && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-current/20 text-current flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <Icon className={`w-8 h-8 ${active ? '' : opt.color}`} />
                <span className="text-sm font-bold">{getDietaryLabel(opt.key)}</span>
                {excl > 0 && (
                  <span className="text-xs font-medium opacity-70">
                    {excl} excluded
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className={`flex items-start gap-3 p-4 rounded-xl border text-sm shadow-sm ${
          dietaryFilter === "all"
            ? "bg-slate-50 border-slate-200 text-slate-700"
            : dietaryFilter === "vegetarian"
            ? "bg-emerald-50/50 border-emerald-200 text-emerald-800"
            : dietaryFilter === "vegan"
            ? "bg-teal-50/50 border-teal-200 text-teal-800"
            : "bg-cyan-50/50 border-cyan-200 text-cyan-800"
        }`}>
          <Info className="w-5 h-5 shrink-0 mt-0.5 opacity-70" />
          <span className="font-medium leading-relaxed">{getDietaryDescription(dietaryFilter)}</span>
          {excludedCount > 0 && (
            <span className="ml-auto shrink-0 text-xs font-bold opacity-70 bg-white px-2 py-1 rounded-md border border-current/10">
              {allowedFoods.length}/{FOODS.length} available
            </span>
          )}
        </div>
      </div>

      <div className="h-px bg-slate-200" />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-slate-900">Preferred Ingredients</h3>
            {selectedIds.length === 0 ? (
              <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                No preferences — all {allowedFoods.length} used equally
              </span>
            ) : (
              <span className="text-sm font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md">
                {selectedIds.length} selected
              </span>
            )}
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearEverything}
              className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition px-3 py-1.5 rounded-lg border border-red-100 shadow-sm bg-white"
            >
              <X className="w-4 h-4" />
              Clear Selection
            </button>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {FOODS.filter((f) => selectedIds.slice(0, 8).includes(f.id)).map((f) => (
              <span
                key={f.id}
                className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg shadow-sm"
              >
                {f.name}
              </span>
            ))}
            {selectedIds.length > 8 && (
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg shadow-sm">
                +{selectedIds.length - 8} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Toggle
          value={strictMode}
          onChange={(v) =>
            onChange({ ...prefs, strictMode: v, allowFallback: v ? false : allowFallback })
          }
          label="Strict Mode"
          description="Meal slots with no preferred food are skipped. Best when you've selected many ingredients."
          color="emerald"
        />
        <Toggle
          value={!strictMode && allowFallback}
          onChange={(v) => {
            if (strictMode) return;
            onChange({ ...prefs, allowFallback: v });
          }}
          label="Allow Fallback"
          description="If a slot has no preferred pick, use any allowed food and mark it as fallback."
          color="amber"
        />
      </div>

      {strictMode && (
        <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl shadow-sm">
          <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-800 leading-relaxed font-medium">
            <strong>Strict mode on.</strong> Only your preferred ingredients will appear. Select at least one Protein, Carb, and Vegetable for complete meals.
          </p>
        </div>
      )}
      {!strictMode && !allowFallback && selectedIds.length > 0 && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl shadow-sm">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 leading-relaxed font-medium">
            <strong>Fallback disabled.</strong> Categories with no preferred ingredient will be skipped — meals may be smaller than your calorie target.
          </p>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${allowedFoods.length} allowed foods…`}
          className="w-full bg-white border border-slate-300 shadow-sm rounded-xl pl-12 pr-12 py-3.5 text-slate-900 placeholder-slate-400 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-4">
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
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500 font-medium">No foods match your search in this dietary filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
