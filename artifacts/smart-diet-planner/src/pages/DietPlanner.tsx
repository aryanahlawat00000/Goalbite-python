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
  Zap, Save, Trash2, Search, ChevronDown, ChevronUp,
  Clock, Flame, Beef, Wheat, Droplets, Star, BookOpen,
  UtensilsCrossed, AlertTriangle, Heart, CheckCircle2, Loader2,
} from "lucide-react";
import IngredientsSelector from "@/components/IngredientsSelector";
import { motion, AnimatePresence } from "framer-motion";

function MealCard({ meal, defaultOpen = false }: { meal: Meal; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const colors: Record<string, string> = {
    Breakfast: "emerald", Lunch: "blue", Dinner: "purple", Snacks: "orange",
  };
  const c = colors[meal.name] || "emerald";
  const fallbackCount = meal.items.filter((i) => i.isFallback).length;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex flex-col sm:flex-row sm:items-center gap-4 p-6 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-center gap-4 flex-1">
          <div className={`w-12 h-12 rounded-2xl bg-${c}-50 border border-${c}-100 flex items-center justify-center shrink-0 shadow-sm`}>
            <Flame className={`w-6 h-6 text-${c}-600`} />
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <p className="text-xl font-bold text-slate-900">{meal.name}</p>
              {fallbackCount > 0 && (
                <span className="text-xs font-bold px-2 py-1 bg-amber-100 text-amber-800 rounded-md">
                  {fallbackCount} fallback
                </span>
              )}
              {meal.items.length === 0 && (
                <span className="text-xs font-bold px-2 py-1 bg-red-100 text-red-800 rounded-md">
                  empty
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-slate-500 font-medium">
              <Clock className="w-4 h-4" />
              <span className="text-sm">{meal.time}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:text-right mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial">
            <p className={`text-2xl font-extrabold text-${c}-600`}>{meal.totalCalories}</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">kcal</p>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">{meal.totalProtein}g</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">protein</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 ml-auto sm:ml-2 shrink-0">
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: "auto", opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-100 bg-slate-50/50 p-6 space-y-4">
              {meal.items.length === 0 ? (
                <div className="text-center py-6 bg-white border border-dashed border-slate-300 rounded-2xl">
                  <p className="text-sm font-medium text-slate-500">
                    No items — no preferred ingredient matched this meal slot in strict mode.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-4 text-sm font-semibold pb-4 border-b border-slate-200">
                    <span className="text-slate-900">Macros:</span>
                    <span className="text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">{meal.totalProtein}g protein</span>
                    <span className="text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-md">{meal.totalCarbs}g carbs</span>
                    <span className="text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">{meal.totalFats}g fats</span>
                  </div>
                  <div className="space-y-3">
                    {meal.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-3 h-3 rounded-full ${item.isFallback ? "bg-amber-400" : `bg-${c}-500`} shadow-sm shrink-0`} />
                          <span className="text-base font-bold text-slate-900 truncate">{item.food.name}</span>
                          <span className="text-sm font-medium text-slate-500 shrink-0 bg-slate-100 px-2 py-0.5 rounded-md">
                            {item.quantity}
                            {item.food.servingUnit === "g" || item.food.servingUnit === "ml"
                              ? item.food.servingUnit
                              : ` ${item.food.servingUnit}`}
                          </span>
                          {item.isFallback && (
                            <span className="text-xs font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md shrink-0">
                              fallback
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm font-bold shrink-0">
                          <span className="text-orange-600">{item.calories} kcal</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FoodSearchCard() {
  const [query, setQuery] = useState("");
  const results = query ? searchFoods(query) : FOODS.slice(0, 10);
  const catColor: Record<string, string> = {
    protein: "purple", carbs: "yellow", fats: "orange", vegetables: "emerald",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Search className="w-5 h-5" />
        </div>
        Food Database
      </h3>
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods (paneer, oats, chicken...)"
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 placeholder-slate-400 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
        />
      </div>
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {results.map((food: Food) => (
          <div
            key={food.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-100 hover:border-slate-300 rounded-2xl hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-3">
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-md bg-${catColor[food.category]}-50 text-${catColor[food.category]}-700 border border-${catColor[food.category]}-200 capitalize`}
              >
                {food.category}
              </span>
              <span className="text-base font-bold text-slate-900">{food.name}</span>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
              <span className="text-orange-600 font-extrabold">{food.calories} kcal</span>
              <span className="text-slate-400 font-medium text-sm">/ {food.servingSize}{food.servingUnit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DietPlanner() {
  const { user, profile } = useAuth();

  const [plan, setPlan] = useState<DietPlan | null>(null);
  const [saved, setSaved] = useState<SavedPlan[]>([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"generate" | "saved" | "ingredients" | "foods">("generate");

  const [prefs, setPrefs] = useState<IngredientPreferences>(DEFAULT_PREFS);
  const [loadingPrefs, setLoadingPrefs] = useState(true);

  const stats = profile?.stats ? calculateNutrition(profile.stats) : null;

  useEffect(() => {
    if (!user) return;
    getSavedPlans(user.uid).then(setSaved).catch(() => {});
    setLoadingPrefs(true);
    getIngredientPreferences(user.uid)
      .then((saved) => {
        if (saved) setPrefs(saved);
      })
      .catch(() => {})
      .finally(() => setLoadingPrefs(false));
  }, [user]);

  function generate() {
    if (!stats) return;
    setGenerating(true);
    setTimeout(() => {
      setPlan(generateDietPlan(stats.calories, profile!.stats!.goal, Date.now(), prefs));
      setGenerating(false);
    }, 800);
  }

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
      setSavedMsg("Plan saved successfully!");
      const updated = await getSavedPlans(user.uid);
      setSaved(updated);
      setTimeout(() => setSavedMsg(""), 3000);
    } catch {
      setSavedMsg("Failed to save plan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!user) return;
    await deleteSavedPlan(user.uid, id);
    setSaved(saved.filter((s) => s.id !== id));
  }

  const prefSummary = (() => {
    if (prefs.selectedIds.length === 0) return null;
    const mode = prefs.strictMode ? "Strict" : prefs.allowFallback ? "Preferred + fallback" : "Preferred only";
    return { count: prefs.selectedIds.length, mode };
  })();

  const fallbackCount = plan
    ? [plan.breakfast, plan.lunch, plan.dinner, plan.snacks]
        .flatMap((m) => m.items)
        .filter((i) => i.isFallback).length
    : 0;

  const tooFewWarning =
    prefs.selectedIds.length > 0 &&
    prefs.strictMode &&
    prefs.selectedIds.length < 3;

  return (
    <div className="space-y-8 w-full max-w-5xl mx-auto pb-12 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Diet Planner</h1>
          <p className="text-slate-500 text-base font-medium mt-1">
            Generate smart, customized meal plans.
          </p>
        </div>
        {stats && (
          <div className="flex items-center gap-2.5 px-5 py-2.5 bg-orange-50 border border-orange-200 rounded-full text-orange-700 shadow-sm">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-bold text-sm">Target: {stats.calories} kcal</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-1.5 bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm">
        {(["generate", "saved", "ingredients", "foods"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 px-1 sm:px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === tab
                ? "bg-slate-900 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {tab === "generate"    && <Zap      className={`w-4 h-4 shrink-0 ${activeTab===tab ? 'text-emerald-400' : ''}`} />}
            {tab === "saved"       && <Star     className={`w-4 h-4 shrink-0 ${activeTab===tab ? 'text-yellow-400' : ''}`} />}
            {tab === "ingredients" && <Heart    className={`w-4 h-4 shrink-0 ${activeTab===tab ? 'text-pink-400' : ''}`} />}
            {tab === "foods"       && <BookOpen className={`w-4 h-4 shrink-0 ${activeTab===tab ? 'text-blue-400' : ''}`} />}
            <span className="leading-tight text-center">
              {tab === "generate"    ? "Generate"
                : tab === "saved"    ? <span>Saved<span className="hidden sm:inline"> ({saved.length})</span></span>
                : tab === "ingredients" ? <span>Prefs</span>
                : "DB"}
            </span>
            {tab === "ingredients" && prefs.selectedIds.length > 0 && activeTab !== tab && (
              <span className="text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-md hidden sm:inline">
                {prefs.selectedIds.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "generate" && (
            <div className="space-y-6">
              {!profile?.stats ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm">
                  <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Zap className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-3">Profile Incomplete</h3>
                  <p className="text-slate-500 text-lg mb-8 max-w-md mx-auto font-medium">
                    We need your body stats to calculate accurate macros before generating a plan.
                  </p>
                  <Link href="/profile" className="inline-flex px-8 py-4 bg-emerald-600 hover:bg-emerald-700 rounded-full text-white font-bold shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-1">
                    Complete Profile
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex-1 space-y-3">
                      {prefSummary ? (
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              Using {prefSummary.count} preferred ingredient{prefSummary.count !== 1 ? "s" : ""}
                            </p>
                            <p className="text-xs font-medium text-slate-500 mt-1">{prefSummary.mode} mode active</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-slate-500">Generating from all available foods.</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                      <button
                        onClick={generate}
                        disabled={generating}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 rounded-xl text-white font-bold shadow-md transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 text-sm"
                      >
                        {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 text-emerald-400" />}
                        {generating ? "Generating…" : plan ? "Regenerate" : "Generate Plan"}
                      </button>

                      {plan && (
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="flex items-center justify-center gap-2 px-5 py-3.5 bg-white border-2 border-slate-200 hover:border-slate-300 rounded-xl text-slate-900 font-bold shadow-sm transition-all hover:-translate-y-0.5 disabled:opacity-70 text-sm"
                        >
                          <Save className="w-5 h-5" />
                          {saving ? "Saving…" : "Save"}
                        </button>
                      )}
                    </div>
                  </div>

                  {tooFewWarning && (
                    <div className="flex items-start gap-3 px-5 py-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-sm">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-sm font-medium text-amber-800 leading-relaxed">
                        <strong>Strict mode warning:</strong> You only have {prefs.selectedIds.length} ingredients selected. Some meals may be empty.
                      </p>
                    </div>
                  )}

                  {savedMsg && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`p-4 rounded-xl font-bold text-center border shadow-sm ${savedMsg.includes("Failed") ? "bg-red-50 border-red-200 text-red-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>
                      {savedMsg}
                    </motion.div>
                  )}

                  {plan && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {[
                          { label: "Total Calories", value: plan.totalCalories, unit: "kcal", icon: Flame, color: "orange" },
                          { label: "Protein",        value: plan.totalProtein,  unit: "g",    icon: Beef, color: "purple" },
                          { label: "Carbs",          value: plan.totalCarbs,    unit: "g",    icon: Wheat, color: "yellow" },
                          { label: "Fats",           value: plan.totalFats,     unit: "g",    icon: Droplets, color: "blue" },
                        ].map(({ label, value, unit, icon: Icon, color }) => (
                          <div key={label} className={`bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-sm relative overflow-hidden`}>
                            <div className={`absolute -right-4 -top-4 w-16 h-16 bg-${color}-50 rounded-full blur-xl`} />
                            <Icon className={`w-8 h-8 text-${color}-500 mx-auto mb-3 relative z-10`} />
                            <p className="text-3xl font-extrabold text-slate-900 relative z-10">{Math.round(value)}<span className="text-base font-semibold text-slate-400 ml-1">{unit}</span></p>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mt-2 relative z-10">{label}</p>
                          </div>
                        ))}
                      </div>

                      {fallbackCount > 0 && (
                        <div className="flex items-start gap-3 px-5 py-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-sm">
                          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          <p className="text-sm font-medium text-amber-800 leading-relaxed">
                            <strong>{fallbackCount} items</strong> came from outside your preferred list (marked as fallback) to hit your macro targets.
                          </p>
                        </div>
                      )}

                      {[plan.breakfast, plan.lunch, plan.dinner, plan.snacks].every((m) => m.items.length === 0) && (
                        <div className="flex items-start gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl shadow-sm">
                          <UtensilsCrossed className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                          <p className="text-sm font-bold text-red-800">
                            No meals generated. Your strict preferences resulted in an empty plan.
                          </p>
                        </div>
                      )}

                      <div className="space-y-4">
                        <MealCard meal={plan.breakfast} defaultOpen={true} />
                        <MealCard meal={plan.lunch} />
                        <MealCard meal={plan.dinner} />
                        <MealCard meal={plan.snacks} />
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === "saved" && (
            <div className="space-y-4">
              {saved.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center shadow-sm">
                  <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Star className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">No saved plans</h3>
                  <p className="text-slate-500 font-medium">Generate and save a meal plan to see it here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {saved.map((s) => (
                    <div key={s.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow relative group overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
                      <div className="flex items-start justify-between gap-4 mb-6 relative z-10">
                        <div>
                          <p className="text-lg font-bold text-slate-900 leading-tight">{s.name}</p>
                          <p className="text-sm font-semibold text-slate-500 mt-1">
                            {s.targetCalories} kcal · <span className="text-emerald-600">{getGoalLabel(s.goal as any)}</span>
                          </p>
                        </div>
                        <button
                          onClick={() => s.id && handleDelete(s.id)}
                          className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-2 text-center mb-6 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-sm font-extrabold text-orange-600">{Math.round(s.plan.totalCalories)}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">kcal</p>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-purple-600">{Math.round(s.plan.totalProtein)}g</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">pro</p>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-yellow-600">{Math.round(s.plan.totalCarbs)}g</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">carb</p>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-blue-600">{Math.round(s.plan.totalFats)}g</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">fat</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          setPlan(s.plan);
                          setActiveTab("generate");
                        }}
                        className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold rounded-xl transition-colors text-sm"
                      >
                        View Full Plan
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
              <IngredientsSelector
                prefs={prefs}
                onChange={async (newPrefs) => {
                  setPrefs(newPrefs);
                  if (user) await saveIngredientPreferences(user.uid, newPrefs);
                }}
              />
            </div>
          )}

          {activeTab === "foods" && (
            <FoodSearchCard />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
