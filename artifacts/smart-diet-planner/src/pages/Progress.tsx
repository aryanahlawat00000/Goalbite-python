import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { logProgress, getProgressHistory, type ProgressEntry } from "@/lib/firestoreService";
import { calculateNutrition } from "@/lib/calculations";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { Scale, Flame, Droplets, Beef, Plus, TrendingUp, TrendingDown, Minus, Check, Clock } from "lucide-react";
import { motion } from "framer-motion";

const tooltipStyle = {
  contentStyle: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, fontSize: 13, fontWeight: 600, boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" },
  labelStyle: { color: "#64748b", marginBottom: 4 },
};

export default function Progress() {
  const { user, profile } = useAuth();
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    weight: "", calories: "", protein: "", carbs: "", fats: "", water: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const stats = profile?.stats ? calculateNutrition(profile.stats) : null;

  useEffect(() => {
    if (!user) return;
    getProgressHistory(user.uid, 30).then((data) => {
      setEntries(data);
    }).finally(() => setLoading(false));
  }, [user]);

  async function handleLog(e: React.FormEvent) {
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
    : "text-slate-400";

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Progress Tracking</h1>
        <p className="text-slate-500 text-base font-medium mt-1">Log your daily stats and visualize your journey over time.</p>
      </div>

      {latest && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {[
            { label: "Current Weight", value: `${latest.weight}`, unit: "kg", icon: Scale, color: "blue", sub: prev ? `${weightTrend > 0 ? "+" : ""}${weightTrend.toFixed(1)}kg vs last` : "First entry" },
            { label: "Calories Logged", value: `${latest.calories}`, unit: "kcal", icon: Flame, color: "orange", sub: stats ? `Goal: ${stats.calories} kcal` : "No goal set" },
            { label: "Protein", value: `${latest.protein}`, unit: "g", icon: Beef, color: "purple", sub: stats ? `Goal: ${stats.protein}g` : "No goal set" },
            { label: "Water", value: `${latest.water}`, unit: "/ 8", icon: Droplets, color: "cyan", sub: "Glasses today" },
          ].map(({ label, value, unit, icon: Icon, color, sub }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
                <div className={`w-10 h-10 rounded-xl bg-${color}-50 border border-${color}-100 flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 text-${color}-600`} />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {value}
                <span className="text-base font-semibold text-slate-400 ml-1">{unit}</span>
              </p>
              <p className="text-sm font-semibold text-slate-500 mt-2 bg-slate-50 inline-block px-2 py-1 rounded-md">{sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className={`w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center`}>
              <TrendIcon className={`w-5 h-5 ${trendColor}`} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Weight Progress</h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="wgLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={36} domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip {...tooltipStyle} itemStyle={{ color: "#0ea5e9" }} />
                <Area type="monotone" dataKey="weight" stroke="#0ea5e9" strokeWidth={3} fill="url(#wgLight)" dot={{ fill: "#fff", stroke: "#0ea5e9", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-400 font-medium bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              Log your first entry below
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className={`w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center`}>
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Calorie Intake</h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={40} />
                <Tooltip {...tooltipStyle} itemStyle={{ color: "#f97316" }} cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="calories" fill="#f97316" radius={[6, 6, 0, 0]} maxBarSize={40} />
                {stats && <Bar dataKey={() => stats.calories} fill="#f1f5f9" radius={[6, 6, 0, 0]} name="Target" maxBarSize={40} />}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-400 font-medium bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No data yet
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px]" />
          
          <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10">
              <Plus className="w-5 h-5 text-emerald-400" />
            </div>
            Log Today
          </h2>
          
          <form onSubmit={handleLog} className="space-y-4 relative z-10">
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
              className="w-full mt-4 flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {saving ? "Saving..." : "Save Entry"}
            </button>
            {msg && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className={`text-sm font-bold text-center mt-3 ${msg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}>
                {msg}
              </motion.div>
            )}
          </form>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-100 flex items-center gap-3">
             <div className={`w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center`}>
              <Clock className="w-5 h-5 text-slate-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">History Log</h2>
          </div>
          
          {entries.length > 0 ? (
            <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10">
                  <tr>
                    {["Date", "Weight", "Calories", "Macros", "Water"].map((h) => (
                      <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.slice(0, 10).map((e, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{e.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600 bg-blue-50/30">{e.weight} kg</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-orange-600 bg-orange-50/30">{e.calories}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 text-xs font-bold">
                          <span className="text-purple-600">{e.protein}P</span>
                          <span className="text-slate-300">/</span>
                          <span className="text-yellow-600">{e.carbs}C</span>
                          <span className="text-slate-300">/</span>
                          <span className="text-slate-600">{e.fats}F</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-cyan-600">{e.water} 💧</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Droplets className="w-8 h-8 text-slate-300" />
                </div>
                <p className="font-medium">No history found. Start logging to see your data.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
