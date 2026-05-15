/**
 * DietPlanner page
 *
 * Tabs:
 *   Generate   — create a meal plan (respects ingredient preferences)
 *   Saved      — view / delete saved plans
 *   Ingredients— manage preferred ingredient preferences (persisted to Firestore)
 *   Food DB    — calorie lookup search
 *
 * Ingredient preferences flow:
 *   1. On mount: load saved prefs from Firestore via getIngredientPreferences()
 *   2. User edits in the Ingredients tab; saved via saveIngredientPreferences()
 *   3. On Generate: pass prefs to generateDietPlan()
 *   4. Meal items with isFallback=true get an amber "fallback" badge
 */

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { calculateNutrition, getGoalLabel } from "@/lib/calculations";
import {
  generateDietPlan,
  searchFoods,
  FOODS,
  DEFAULT_PREFS,
  type DietPlan,
  type Meal,
  type Food,
  type IngredientPreferences,
} from "@/lib/foodDatabase";
import {
  saveDietPlan,
  getSavedPlans,
  deleteSavedPlan,
  saveIngredientPreferences,
  getIngredientPreferences,
  type SavedPlan,
} from "@/lib/firestoreService";
import { Link } from "wouter";
import {
  Zap, RefreshCw, Save, Trash2, Search, ChevronDown, ChevronUp,
  Clock, Flame, Beef, Wheat, Droplets, Star, BookOpen,
  UtensilsCrossed, AlertTriangle, Heart, CheckCircle2, Loader2,
} from "lucide-react";
import IngredientsSelector from "@/components/IngredientsSelector";

// ─── MealCard ─────────────────────────────────────────────────────────────────

function MealCard({ meal, defaultOpen = false }: { meal: Meal; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const colors: Record<string, string> = {
    Breakfast: "emerald", Lunch: "blue", Dinner: "purple", Snacks: "orange",
  };
  const c = colors[meal.name] || "emerald";

  // Count how many items in this meal are fallback
  const fallbackCount = meal.items.filter((i) => i.isFallback).length;

  return (
    <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-5 hover:bg-white/5 transition"
      >
        <div className={`w-10 h-10 rounded-xl bg-${c}-500/15 flex items-center justify-center shrink-0`}>
          <Flame className={`w-5 h-5 text-${c}-400`} />
        </div>
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-white">{meal.name}</p>
            {/* Warn if some items in this meal are fallback */}
            {fallbackCount > 0 && (
              <span className="text-xs px-1.5 py-0.5 bg-amber-500/15 text-amber-400 border border-amber-500/25 rounded-full">
                {fallbackCount} fallback
              </span>
            )}
            {meal.items.length === 0 && (
              <span className="text-xs px-1.5 py-0.5 bg-red-500/15 text-red-400 border border-red-500/25 rounded-full">
                empty (strict mode)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <Clock className="w-3 h-3 text-gray-500" />
            <span className="text-xs text-gray-500">{meal.time}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-right mr-2">
          <div>
            <p className={`text-lg font-bold text-${c}-400`}>{meal.totalCalories}</p>
            <p className="text-xs text-gray-500">kcal</p>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">{meal.totalProtein}g</p>
            <p className="text-xs text-gray-500">protein</p>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />}
      </button>

      {open && (
        <div className="border-t border-white/10 p-5 space-y-3">
          {meal.items.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-2">
              No items — no preferred ingredient matched this meal slot in strict mode.
            </p>
          ) : (
            <>
              <div className="flex gap-4 text-xs text-gray-400 pb-3 border-b border-white/5">
                <span className="text-white font-medium">Macros per meal:</span>
                <span className="text-purple-400">{meal.totalProtein}g protein</span>
                <span className="text-yellow-400">{meal.totalCarbs}g carbs</span>
                <span className="text-orange-400">{meal.totalFats}g fats</span>
              </div>
              {meal.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-2 h-2 rounded-full ${item.isFallback ? "bg-amber-400" : `bg-${c}-400`} shrink-0`} />
                    <span className="text-sm text-white truncate">{item.food.name}</span>
                    <span className="text-xs text-gray-500 shrink-0">
                      {item.quantity}
                      {item.food.servingUnit === "g" || item.food.servingUnit === "ml"
                        ? item.food.servingUnit
                        : ` ${item.food.servingUnit}`}
                    </span>
                    {/* Fallback badge — shown when user has prefs but this food was not preferred */}
                    {item.isFallback && (
                      <span className="text-xs px-1.5 py-0.5 bg-amber-500/15 text-amber-400 border border-amber-500/25 rounded shrink-0">
                        fallback
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="text-orange-400">{item.calories} kcal</span>
                    <span className="text-purple-400">{item.protein}g P</span>
                    <span className="text-yellow-400">{item.carbs}g C</span>
                    <span className="text-blue-400">{item.fats}g F</span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── FoodSearchCard ───────────────────────────────────────────────────────────

function FoodSearchCard() {
  const [query, setQuery] = useState("");
  const results = query ? searchFoods(query) : FOODS.slice(0, 8);
  const catColor: Record<string, string> = {
    protein: "purple", carbs: "yellow", fats: "orange", vegetables: "emerald",
  };

  return (
    <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
      <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
        <Search className="w-4 h-4 text-emerald-400" />
        Food Database & Calorie Lookup
      </h3>
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods... (paneer, oats, chicken...)"
          className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
        />
      </div>
      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {results.map((food: Food) => (
          <div
            key={food.id}
            className="flex items-center justify-between p-3 bg-gray-800/40 rounded-xl hover:bg-gray-800/60 transition"
          >
            <div className="flex items-center gap-3">
              <span
                className={`text-xs px-2 py-0.5 rounded-full bg-${catColor[food.category]}-500/15 text-${catColor[food.category]}-400 border border-${catColor[food.category]}-500/20 capitalize`}
              >
                {food.category}
              </span>
              <span className="text-sm text-white">{food.name}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="text-orange-400 font-medium">{food.calories} kcal</span>
              <span>/ {food.servingSize}{food.servingUnit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function DietPlanner() {
  const { user, profile } = useAuth();

  const [plan, setPlan] = useState<DietPlan | null>(null);
  const [saved, setSaved] = useState<SavedPlan[]>([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"generate" | "saved" | "ingredients" | "foods">("generate");

  // ── Ingredient preferences state ──
  const [prefs, setPrefs] = useState<IngredientPreferences>(DEFAULT_PREFS);
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsSavedMsg, setPrefsSavedMsg] = useState("");

  const stats = profile?.stats ? calculateNutrition(profile.stats) : null;

  // ── Load saved plans + preferences on mount ──
  useEffect(() => {
    if (!user) return;

    getSavedPlans(user.uid).then(setSaved).catch(() => {});

    // Load ingredient preferences from Firestore
    setLoadingPrefs(true);
    getIngredientPreferences(user.uid)
      .then((saved) => {
        if (saved) setPrefs(saved);
      })
      .catch(() => {})
      .finally(() => setLoadingPrefs(false));
  }, [user]);

  // ── Generate plan ──
  function generate() {
    if (!stats) return;
    setGenerating(true);
    setTimeout(() => {
      setPlan(generateDietPlan(stats.calories, profile!.stats!.goal, Date.now(), prefs));
      setGenerating(false);
    }, 700);
  }

  // ── Save plan ──
  async function handleSave() {
    if (!plan || !user || !stats) return;
    setSaving(true);
    try {
      await saveDietPlan(user.uid, {
        name: `${getGoalLabel(profile!.stats!.goal)} Plan — ${new Date().toLocaleDateString()}`,
        plan,
        targetCalories: stats.calories,
        goal: profile!.stats!.goal,
      });
      setSavedMsg("Plan saved!");
      const updated = await getSavedPlans(user.uid);
      setSaved(updated);
      setTimeout(() => setSavedMsg(""), 2500);
    } catch {
      setSavedMsg("Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  // ── Delete saved plan ──
  async function handleDelete(id: string) {
    if (!user) return;
    await deleteSavedPlan(user.uid, id);
    setSaved(saved.filter((s) => s.id !== id));
  }

  // ── Save ingredient preferences ──
  async function handleSavePrefs() {
    if (!user) return;
    setSavingPrefs(true);
    try {
      await saveIngredientPreferences(user.uid, prefs);
      setPrefsSavedMsg("Preferences saved!");
      setTimeout(() => setPrefsSavedMsg(""), 2500);
    } catch {
      setPrefsSavedMsg("Failed to save.");
    } finally {
      setSavingPrefs(false);
    }
  }

  // ── Derive preference summary for Generate tab ──
  const prefSummary = (() => {
    if (prefs.selectedIds.length === 0) return null;
    const mode = prefs.strictMode ? "Strict" : prefs.allowFallback ? "Preferred + fallback" : "Preferred only";
    return { count: prefs.selectedIds.length, mode };
  })();

  // ── Count fallback items in current plan ──
  const fallbackCount = plan
    ? [plan.breakfast, plan.lunch, plan.dinner, plan.snacks]
        .flatMap((m) => m.items)
        .filter((i) => i.isFallback).length
    : 0;

  // ── Warn if too few preferred foods for a full plan ──
  const tooFewWarning =
    prefs.selectedIds.length > 0 &&
    prefs.strictMode &&
    prefs.selectedIds.length < 3;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Diet Planner</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Generate smart meal plans based on your nutrition targets.
          </p>
        </div>
        {stats && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm">
            <Flame className="w-4 h-4" />
            Target: <strong>{stats.calories} kcal</strong>
          </div>
        )}
      </div>

      {/* Tabs — 4 tabs now */}
      <div className="flex gap-1.5 bg-gray-900/60 border border-white/10 rounded-xl p-1 overflow-x-auto">
        {(["generate", "saved", "ingredients", "foods"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
              activeTab === tab
                ? "bg-emerald-500/20 text-emerald-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab === "generate"     && <Zap           className="inline w-3.5 h-3.5 mr-1" />}
            {tab === "saved"        && <Star          className="inline w-3.5 h-3.5 mr-1" />}
            {tab === "ingredients"  && <Heart         className="inline w-3.5 h-3.5 mr-1" />}
            {tab === "foods"        && <BookOpen      className="inline w-3.5 h-3.5 mr-1" />}
            {tab === "generate"    ? "Generate"
              : tab === "saved"    ? `Saved (${saved.length})`
              : tab === "ingredients" ? "Ingredients"
              : "Food DB"}
            {/* Badge on Ingredients tab showing count */}
            {tab === "ingredients" && prefs.selectedIds.length > 0 && (
              <span className="ml-1.5 text-xs bg-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded-full">
                {prefs.selectedIds.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Generate tab ──────────────────────────────────────────────────── */}
      {activeTab === "generate" && (
        <div className="space-y-4">
          {!profile?.stats ? (
            <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 text-center">
              <Zap className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 mb-4">
                Set up your profile first to generate a personalized plan.
              </p>
              <Link href="/profile">
                <a className="px-5 py-2.5 bg-emerald-500 rounded-xl text-white font-medium text-sm hover:bg-emerald-400 transition">
                  Complete Profile
                </a>
              </Link>
            </div>
          ) : (
            <>
              {/* Active preference summary pill */}
              {prefSummary && (
                <div className="flex items-center gap-2.5 px-4 py-2.5 bg-emerald-500/8 border border-emerald-500/20 rounded-xl flex-wrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-sm text-gray-300">
                    Using{" "}
                    <strong className="text-emerald-400">
                      {prefSummary.count} preferred ingredient
                      {prefSummary.count !== 1 ? "s" : ""}
                    </strong>{" "}
                    <span className="text-gray-500">· {prefSummary.mode}</span>
                  </span>
                  <button
                    onClick={() => setActiveTab("ingredients")}
                    className="text-xs text-emerald-400 hover:text-emerald-300 underline transition ml-auto"
                  >
                    Edit preferences
                  </button>
                </div>
              )}

              {/* Warning: too few ingredients in strict mode */}
              {tooFewWarning && (
                <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/8 border border-amber-500/20 rounded-xl">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-300">
                    You have strict mode on with only {prefs.selectedIds.length} ingredient
                    {prefs.selectedIds.length !== 1 ? "s" : ""} selected. Some meals may be
                    empty. Select at least one Protein, Carb, and Vegetable for full meals.
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={generate}
                  disabled={generating}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {generating
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Zap className="w-4 h-4" />}
                  {generating ? "Generating…" : plan ? "Regenerate Plan" : "Generate My Plan"}
                </button>

                {plan && (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white font-medium text-sm hover:bg-gray-700 transition"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving…" : "Save Plan"}
                  </button>
                )}
              </div>

              {savedMsg && (
                <p className={`text-sm ${savedMsg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}>
                  {savedMsg}
                </p>
              )}
            </>
          )}

          {/* Generated plan */}
          {plan && (
            <div className="space-y-4">
              {/* Macro summary grid */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Total Calories", value: plan.totalCalories, unit: "kcal", icon: Flame,    color: "orange" },
                  { label: "Protein",        value: plan.totalProtein,  unit: "g",    icon: Beef,     color: "purple" },
                  { label: "Carbs",          value: plan.totalCarbs,    unit: "g",    icon: Wheat,    color: "yellow" },
                  { label: "Fats",           value: plan.totalFats,     unit: "g",    icon: Droplets, color: "blue"   },
                ].map(({ label, value, unit, icon: Icon, color }) => (
                  <div
                    key={label}
                    className={`bg-${color}-500/10 border border-${color}-500/20 rounded-2xl p-4 text-center`}
                  >
                    <Icon className={`w-5 h-5 text-${color}-400 mx-auto mb-2`} />
                    <p className={`text-xl font-bold text-${color}-300`}>
                      {Math.round(value)}{unit}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Fallback summary (shown only when there are fallback items) */}
              {fallbackCount > 0 && (
                <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/8 border border-amber-500/20 rounded-xl">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-300">
                    <strong>{fallbackCount} item{fallbackCount !== 1 ? "s" : ""}</strong> in this
                    plan came from the full database (not your preferred list) because no preferred
                    ingredient matched that slot. They're marked{" "}
                    <span className="px-1 py-0.5 bg-amber-500/20 rounded text-amber-400 text-xs">
                      fallback
                    </span>.
                  </p>
                </div>
              )}

              {/* Empty plan warning */}
              {[plan.breakfast, plan.lunch, plan.dinner, plan.snacks].every((m) => m.items.length === 0) && (
                <div className="flex items-start gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <UtensilsCrossed className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">
                    No meals were generated — none of your preferred ingredients matched any meal slot in strict mode. Add more ingredients or turn off strict mode.
                  </p>
                </div>
              )}

              <MealCard meal={plan.breakfast} defaultOpen={true} />
              <MealCard meal={plan.lunch} />
              <MealCard meal={plan.dinner} />
              <MealCard meal={plan.snacks} />
            </div>
          )}
        </div>
      )}

      {/* ── Saved tab ─────────────────────────────────────────────────────── */}
      {activeTab === "saved" && (
        <div className="space-y-3">
          {saved.length === 0 ? (
            <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 text-center">
              <Star className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No saved plans yet. Generate and save a plan to see it here.</p>
            </div>
          ) : (
            saved.map((s) => (
              <div key={s.id} className="bg-gray-900/60 border border-white/10 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="font-semibold text-white">{s.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {s.targetCalories} kcal · {getGoalLabel(s.goal as Parameters<typeof getGoalLabel>[0])}
                    </p>
                  </div>
                  <button
                    onClick={() => s.id && handleDelete(s.id)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-3 flex-wrap text-xs">
                  <span className="text-orange-400">{Math.round(s.plan.totalCalories)} kcal</span>
                  <span className="text-purple-400">{Math.round(s.plan.totalProtein)}g protein</span>
                  <span className="text-yellow-400">{Math.round(s.plan.totalCarbs)}g carbs</span>
                  <span className="text-blue-400">{Math.round(s.plan.totalFats)}g fats</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Ingredients tab ───────────────────────────────────────────────── */}
      {activeTab === "ingredients" && (
        <div className="space-y-5">
          <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
            {/* Gradient accent bar */}
            <div className="h-0.5 w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500" />

            <div className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
                <div>
                  <h2 className="font-semibold text-white text-lg">Preferred Ingredients</h2>
                  <p className="text-gray-400 text-sm mt-0.5">
                    Select the ingredients you want your meal plans built around.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {prefsSavedMsg && (
                    <span
                      className={`text-sm ${prefsSavedMsg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}
                    >
                      {prefsSavedMsg}
                    </span>
                  )}
                  <button
                    onClick={handleSavePrefs}
                    disabled={savingPrefs}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-medium text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all duration-200 disabled:opacity-60"
                  >
                    {savingPrefs ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {savingPrefs ? "Saving…" : "Save Preferences"}
                  </button>
                </div>
              </div>

              {/* Loading skeleton */}
              {loadingPrefs ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-14 bg-gray-800/40 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <IngredientsSelector prefs={prefs} onChange={setPrefs} />
              )}
            </div>
          </div>

          {/* Reminder to generate */}
          {prefs.selectedIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-emerald-500/8 border border-emerald-500/20 rounded-xl">
              <p className="text-sm text-gray-300">
                Preferences saved — head to <strong className="text-emerald-400">Generate</strong> to build your personalised plan.
              </p>
              <button
                onClick={() => setActiveTab("generate")}
                className="flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 font-medium shrink-0 transition"
              >
                <Zap className="w-4 h-4" /> Generate
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Food DB tab ───────────────────────────────────────────────────── */}
      {activeTab === "foods" && <FoodSearchCard />}
    </div>
  );
}
