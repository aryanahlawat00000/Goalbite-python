import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { logProgress, getProgressHistory, type ProgressEntry } from "@/lib/firestoreService";
import { calculateNutrition } from "@/lib/calculations";
import { FOODS, searchFoods, type Food } from "@/lib/foodDatabase";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { Scale, Flame, Droplets, Beef, Plus, TrendingUp, TrendingDown, Minus,
  Check, Clock, Search, X, ChefHat, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FoodLogItem {
  food: Food;
  servings: number;
}

export default function Progress() {
  const { user, profile } = useAuth();
  const { isDark } = useTheme();
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [logTab, setLogTab] = useState<"food" | "manual">("food");

  // Manual form
  const [form, setForm] = useState({
    weight: "", calories: "", protein: "", carbs: "", fats: "", water: "",
    date: new Date().toISOString().slice(0, 10),
  });

  // Food builder state
  const [foodSearch, setFoodSearch] = useState("");
  const [addedFoods, setAddedFoods] = useState<FoodLogItem[]>([]);
  const [fbWeight, setFbWeight] = useState("");
  const [fbWater, setFbWater] = useState("");
  const [fbDate, setFbDate] = useState(new Date().toISOString().slice(0, 10));
  const [activeCategory, setActiveCategory] = useState<"all" | Food["category"]>("all");

  const stats = profile?.stats ? calculateNutrition(profile.stats) : null;

  useEffect(() => {
    if (!user) return;
    getProgressHistory(user.uid, 30).then((data) => {
      setEntries(data);
    }).finally(() => setLoading(false));
  }, [user]);

  // Food search results
  const searchResults = useMemo(() => {
    const base = searchFoods(foodSearch);
    return activeCategory === "all"
      ? base
      : base.filter((f) => f.category === activeCategory);
  }, [foodSearch, activeCategory]);

  // Food builder totals
  const foodTotals = useMemo(() =>
    addedFoods.reduce(
      (acc, { food, servings }) => ({
        calories: acc.calories + Math.round(food.calories * servings),
        protein: Math.round((acc.protein + food.protein * servings) * 10) / 10,
        carbs: Math.round((acc.carbs + food.carbs * servings) * 10) / 10,
        fats: Math.round((acc.fats + food.fats * servings) * 10) / 10,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    ),
    [addedFoods]
  );

  function addFood(food: Food) {
    setAddedFoods((prev) => {
      const existing = prev.find((i) => i.food.id === food.id);
      if (existing) {
        return prev.map((i) =>
          i.food.id === food.id ? { ...i, servings: Math.round((i.servings + 1) * 10) / 10 } : i
        );
      }
      return [...prev, { food, servings: 1 }];
    });
    setFoodSearch("");
  }

  function removeFood(id: string) {
    setAddedFoods((prev) => prev.filter((i) => i.food.id !== id));
  }

  function updateServings(id: string, raw: string) {
    const val = parseFloat(raw);
    if (isNaN(val) || val < 0) return;
    setAddedFoods((prev) =>
      prev.map((i) => (i.food.id === id ? { ...i, servings: val } : i))
    );
  }

  async function handleFoodLog(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await logProgress(user.uid, {
        weight: Number(fbWeight) || 0,
        calories: foodTotals.calories,
        protein: foodTotals.protein,
        carbs: foodTotals.carbs,
        fats: foodTotals.fats,
        water: Number(fbWater) || 0,
        date: fbDate,
      });
      setMsg("Logged successfully!");
      const updated = await getProgressHistory(user.uid, 30);
      setEntries(updated);
      setAddedFoods([]);
      setFbWeight("");
      setFbWater("");
      setFbDate(new Date().toISOString().slice(0, 10));
      setTimeout(() => setMsg(""), 2500);
    } catch {
      setMsg("Failed to log.");
    } finally {
      setSaving(false);
    }
  }

  async function handleManualLog(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await logProgress(user.uid, {
        weight: Number(form.weight) || 0,
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fats: Number(form.fats) || 0,
        water: Number(form.water) || 0,
        date: form.date,
      });
      setMsg("Logged successfully!");
      const updated = await getProgressHistory(user.uid, 30);
      setEntries(updated);
      setForm({ weight: "", calories: "", protein: "", carbs: "", fats: "", water: "", date: new Date().toISOString().slice(0, 10) });
      setTimeout(() => setMsg(""), 2500);
    } catch {
      setMsg("Failed to log.");
    } finally {
      setSaving(false);
    }
  }

  const chartData = [...entries].reverse().slice(-14).map((e) => ({
    date: e.date?.slice(5) || "",
    weight: e.weight,
    calories: e.calories,
    protein: e.protein,
    water: e.water,
  }));

  const latest = entries[0];
  const prev = entries[1];
  const weightTrend = latest && prev ? latest.weight - prev.weight : 0;

  const TrendIcon = weightTrend > 0 ? TrendingUp : weightTrend < 0 ? TrendingDown : Minus;
  const trendColor = weightTrend < 0 && profile?.stats?.goal === "fat_loss"
    ? "text-emerald-500"
    : weightTrend > 0 && profile?.stats?.goal === "muscle_gain"
    ? "text-emerald-500"
    : isDark ? "text-slate-500" : "text-slate-400";

  const card = isDark
    ? "bg-[#1E293B] border-slate-700/50"
    : "bg-white border-slate-200";
  const text = isDark ? "text-slate-100" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-500";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-emerald-500/20"
    : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20";

  const tooltipStyle = {
    contentStyle: {
      background: isDark ? "#1E293B" : "#ffffff",
      border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
      borderRadius: 16,
      fontSize: 13,
      fontWeight: 600,
      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    },
    labelStyle: { color: isDark ? "#94a3b8" : "#64748b", marginBottom: 4 },
  };

  const categoryTabs = [
    { key: "all", label: "All" },
    { key: "protein", label: "Protein" },
    { key: "carbs", label: "Carbs" },
    { key: "fats", label: "Fats" },
    { key: "vegetables", label: "Veggies" },
  ] as const;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className={`w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin`} />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className={`text-3xl font-extrabold tracking-tight ${text}`}>Progress Tracking</h1>
        <p className={`text-base font-medium mt-1 ${subtext}`}>Log your daily nutrition and visualize your journey over time.</p>
      </div>

      {latest && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {[
            { label: "Current Weight", value: `${latest.weight}`, unit: "kg", icon: Scale, color: "blue", sub: prev ? `${weightTrend > 0 ? "+" : ""}${weightTrend.toFixed(1)}kg vs last` : "First entry" },
            { label: "Calories Logged", value: `${latest.calories}`, unit: "kcal", icon: Flame, color: "orange", sub: stats ? `Goal: ${stats.calories} kcal` : "No goal set" },
            { label: "Protein", value: `${latest.protein}`, unit: "g", icon: Beef, color: "purple", sub: stats ? `Goal: ${stats.protein}g` : "No goal set" },
            { label: "Water", value: `${latest.water}`, unit: "/ 8", icon: Droplets, color: "cyan", sub: "Glasses today" },
          ].map(({ label, value, unit, icon: Icon, color, sub }) => (
            <div key={label} className={`${card} border rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow`}>
              <div className="flex items-start justify-between mb-4">
                <p className={`text-xs font-bold uppercase tracking-wider ${subtext}`}>{label}</p>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? `bg-${color}-900/30 border border-${color}-700/30` : `bg-${color}-50 border border-${color}-100`}`}>
                  <Icon className={`w-5 h-5 text-${color}-${isDark ? "400" : "600"}`} />
                </div>
              </div>
              <p className={`text-3xl font-extrabold tracking-tight ${text}`}>
                {value}
                <span className={`text-base font-semibold ml-1 ${subtext}`}>{unit}</span>
              </p>
              <p className={`text-sm font-semibold mt-2 inline-block px-2 py-1 rounded-md ${isDark ? "bg-slate-800 text-slate-400" : "bg-slate-50 text-slate-500"}`}>{sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${card} border rounded-3xl p-6 sm:p-8 shadow-sm`}>
          <div className="flex items-center gap-3 mb-8">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-slate-800 border border-slate-700" : "bg-slate-50 border border-slate-100"}`}>
              <TrendIcon className={`w-5 h-5 ${trendColor}`} />
            </div>
            <h2 className={`text-xl font-bold ${text}`}>Weight Progress</h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="wgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={isDark ? "#1e293b" : "#f1f5f9"} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: isDark ? "#64748b" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: isDark ? "#64748b" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={36} domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip {...tooltipStyle} itemStyle={{ color: "#0ea5e9" }} />
                <Area type="monotone" dataKey="weight" stroke="#0ea5e9" strokeWidth={3} fill="url(#wgGrad)" dot={{ fill: isDark ? "#1e293b" : "#fff", stroke: "#0ea5e9", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className={`h-44 flex items-center justify-center font-medium rounded-2xl border border-dashed ${isDark ? "bg-slate-800/40 border-slate-700 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
              Log your first entry below
            </div>
          )}
        </div>

        <div className={`${card} border rounded-3xl p-6 sm:p-8 shadow-sm`}>
          <div className="flex items-center gap-3 mb-8">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-orange-900/20 border border-orange-700/30" : "bg-orange-50 border border-orange-100"}`}>
              <Flame className={`w-5 h-5 ${isDark ? "text-orange-400" : "text-orange-500"}`} />
            </div>
            <h2 className={`text-xl font-bold ${text}`}>Calorie Intake</h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="4 4" stroke={isDark ? "#1e293b" : "#f1f5f9"} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: isDark ? "#64748b" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: isDark ? "#64748b" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={40} />
                <Tooltip {...tooltipStyle} itemStyle={{ color: "#f97316" }} cursor={{ fill: isDark ? "rgba(255,255,255,0.03)" : "#f8fafc" }} />
                <Bar dataKey="calories" fill="#f97316" radius={[6, 6, 0, 0]} maxBarSize={40} />
                {stats && <Bar dataKey={() => stats.calories} fill={isDark ? "#1e293b" : "#f1f5f9"} radius={[6, 6, 0, 0]} name="Target" maxBarSize={40} />}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={`h-44 flex items-center justify-center font-medium rounded-2xl border border-dashed ${isDark ? "bg-slate-800/40 border-slate-700 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
              No data yet
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-1 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border ${isDark ? "bg-slate-900 border-slate-700/50" : "bg-slate-900 border-slate-800"}`}>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px]" />

          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10">
              <Plus className="w-5 h-5 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-white">Log Today</h2>
          </div>

          <div className="flex rounded-xl overflow-hidden border border-white/10 mb-6 relative z-10">
            {[
              { key: "food" as const, icon: ChefHat, label: "Food Builder" },
              { key: "manual" as const, icon: SlidersHorizontal, label: "Manual" },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setLogTab(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors
                  ${logTab === key ? "bg-emerald-500 text-white" : "text-slate-400 hover:text-white"}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {logTab === "food" ? (
            <form onSubmit={handleFoodLog} className="space-y-4 relative z-10">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 ml-1">Search Food</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    placeholder="Search 120+ foods..."
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-slate-500 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                  />
                </div>

                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {categoryTabs.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveCategory(key)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors
                        ${activeCategory === key ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white border border-slate-700"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {(foodSearch || activeCategory !== "all") && searchResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-slate-700 bg-slate-800 divide-y divide-slate-700/50 custom-scrollbar"
                    >
                      {searchResults.slice(0, 12).map((food) => (
                        <button
                          key={food.id}
                          type="button"
                          onClick={() => addFood(food)}
                          className="w-full text-left px-3 py-2 hover:bg-slate-700/60 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-bold text-white leading-none">{food.name}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {food.calories} cal · {food.protein}g P · {food.carbs}g C · {food.fats}g F
                                <span className="ml-1 text-slate-600">per {food.servingSize} {food.servingUnit}</span>
                              </p>
                            </div>
                            <Plus className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {addedFoods.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 ml-1">Added Foods</p>
                  <div className="max-h-44 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                    {addedFoods.map(({ food, servings }) => (
                      <div key={food.id} className="flex items-center gap-2 bg-slate-800/60 rounded-xl px-3 py-2 border border-slate-700/50">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate">{food.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {Math.round(food.calories * servings)} cal · {Math.round(food.protein * servings * 10) / 10}P · {Math.round(food.carbs * servings * 10) / 10}C · {Math.round(food.fats * servings * 10) / 10}F
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateServings(food.id, String(Math.max(0.5, servings - 0.5)))}
                            className="w-5 h-5 rounded-md bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-slate-600"
                          >-</button>
                          <input
                            type="number"
                            min="0.1"
                            step="0.5"
                            value={servings}
                            onChange={(e) => updateServings(food.id, e.target.value)}
                            className="w-10 text-center bg-slate-700 border border-slate-600 rounded-md text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => updateServings(food.id, String(servings + 0.5))}
                            className="w-5 h-5 rounded-md bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-slate-600"
                          >+</button>
                          <button
                            type="button"
                            onClick={() => removeFood(food.id)}
                            className="w-5 h-5 rounded-md bg-red-900/30 text-red-400 flex items-center justify-center hover:bg-red-900/50"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-xl px-4 py-3">
                    <p className="text-xs font-bold text-emerald-400 mb-1">Today's Totals</p>
                    <div className="flex gap-3 text-xs font-bold">
                      <span className="text-white">{foodTotals.calories} <span className="text-slate-400 font-medium">kcal</span></span>
                      <span className="text-purple-400">{foodTotals.protein}g P</span>
                      <span className="text-yellow-400">{foodTotals.carbs}g C</span>
                      <span className="text-slate-300">{foodTotals.fats}g F</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "fbDate", label: "Date", type: "date", value: fbDate, onChange: setFbDate },
                  { key: "fbWeight", label: "Weight", type: "number", placeholder: "kg", value: fbWeight, onChange: setFbWeight },
                  { key: "fbWater", label: "Water", type: "number", placeholder: "glasses", value: fbWater, onChange: setFbWater },
                ].map(({ key, label, type, placeholder, value, onChange }) => (
                  <div key={key} className={key === "fbDate" ? "col-span-2" : "col-span-1"}>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 ml-1">{label}</label>
                    <input
                      type={type}
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      placeholder={placeholder}
                      step={type === "number" ? "0.1" : undefined}
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {saving ? "Saving..." : `Save Entry${addedFoods.length > 0 ? ` (${addedFoods.length} foods)` : ""}`}
              </button>

              {msg && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-sm font-bold text-center ${msg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}
                >
                  {msg}
                </motion.div>
              )}
            </form>
          ) : (
            <form onSubmit={handleManualLog} className="space-y-4 relative z-10">
              <div className="grid grid-cols-2 gap-3 w-full">
                {[
                  { key: "date", label: "Date", type: "date", placeholder: "" },
                  { key: "weight", label: "Weight", type: "number", placeholder: "kg" },
                  { key: "calories", label: "Calories", type: "number", placeholder: "kcal" },
                  { key: "water", label: "Water", type: "number", placeholder: "glasses" },
                  { key: "protein", label: "Protein", type: "number", placeholder: "g" },
                  { key: "carbs", label: "Carbs", type: "number", placeholder: "g" },
                  { key: "fats", label: "Fats", type: "number", placeholder: "g" },
                ].map(({ key, label, type, placeholder }) => (
                  <div key={key} className={key === "date" ? "col-span-2" : "col-span-1"}>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 ml-1">{label}</label>
                    <input
                      type={type}
                      value={form[key as keyof typeof form]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      placeholder={placeholder}
                      step={type === "number" ? "0.1" : undefined}
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {saving ? "Saving..." : "Save Entry"}
              </button>
              {msg && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-sm font-bold text-center ${msg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}
                >
                  {msg}
                </motion.div>
              )}
            </form>
          )}
        </div>

        <div className={`lg:col-span-2 ${card} border rounded-3xl overflow-hidden shadow-sm flex flex-col`}>
          <div className={`px-6 sm:px-8 py-6 border-b ${isDark ? "border-slate-700/50" : "border-slate-100"} flex items-center gap-3`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-slate-800 border border-slate-700" : "bg-slate-50 border border-slate-100"}`}>
              <Clock className={`w-5 h-5 ${isDark ? "text-slate-400" : "text-slate-600"}`} />
            </div>
            <h2 className={`text-xl font-bold ${text}`}>History Log</h2>
          </div>

          {entries.length > 0 ? (
            <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className={`sticky top-0 z-10 ${isDark ? "bg-slate-800/80" : "bg-slate-50"}`}>
                  <tr>
                    {["Date", "Weight", "Calories", "Macros", "Water"].map((h) => (
                      <th key={h} className={`px-6 py-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap ${subtext}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? "divide-slate-700/50" : "divide-slate-100"}`}>
                  {entries.slice(0, 10).map((e, i) => (
                    <tr key={i} className={`transition-colors ${isDark ? "hover:bg-slate-800/30" : "hover:bg-slate-50/50"}`}>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${text}`}>{e.date}</td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${isDark ? "text-blue-400 bg-blue-900/10" : "text-blue-600 bg-blue-50/30"}`}>{e.weight} kg</td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${isDark ? "text-orange-400 bg-orange-900/10" : "text-orange-600 bg-orange-50/30"}`}>{e.calories}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 text-xs font-bold">
                          <span className={isDark ? "text-purple-400" : "text-purple-600"}>{e.protein}P</span>
                          <span className={isDark ? "text-slate-600" : "text-slate-300"}>/</span>
                          <span className={isDark ? "text-yellow-400" : "text-yellow-600"}>{e.carbs}C</span>
                          <span className={isDark ? "text-slate-600" : "text-slate-300"}>/</span>
                          <span className={isDark ? "text-slate-400" : "text-slate-600"}>{e.fats}F</span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${isDark ? "text-cyan-400" : "text-cyan-600"}`}>{e.water} glasses</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
                <Droplets className={`w-8 h-8 ${isDark ? "text-slate-600" : "text-slate-300"}`} />
              </div>
              <p className={`font-medium ${subtext}`}>No history found. Start logging to see your data.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
