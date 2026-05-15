import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { logProgress, getProgressHistory, type ProgressEntry } from "@/lib/firestoreService";
import { calculateNutrition } from "@/lib/calculations";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { Scale, Flame, Droplets, Beef, Plus, TrendingUp, TrendingDown, Minus } from "lucide-react";

const tooltipStyle = {
  contentStyle: { background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 },
  labelStyle: { color: "#9ca3af" },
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
    ? "text-emerald-400"
    : weightTrend > 0 && profile?.stats?.goal === "muscle_gain"
    ? "text-emerald-400"
    : "text-gray-400";

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-2xl font-bold text-white">Progress Tracking</h1>
        <p className="text-gray-400 text-sm mt-0.5">Log your daily stats and track your nutrition journey.</p>
      </div>

      {latest && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Current Weight", value: `${latest.weight} kg`, icon: Scale, color: "blue", sub: prev ? `${weightTrend > 0 ? "+" : ""}${weightTrend.toFixed(1)}kg from last` : "" },
            { label: "Calories Logged", value: `${latest.calories} kcal`, icon: Flame, color: "orange", sub: stats ? `Goal: ${stats.calories} kcal` : "" },
            { label: "Protein", value: `${latest.protein}g`, icon: Beef, color: "purple", sub: stats ? `Goal: ${stats.protein}g` : "" },
            { label: "Water", value: `${latest.water} glasses`, icon: Droplets, color: "cyan", sub: "Goal: 8 glasses" },
          ].map(({ label, value, icon: Icon, color, sub }) => (
            <div key={label} className={`bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4`}>
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
                <div className={`w-7 h-7 rounded-lg bg-${color}-500/15 flex items-center justify-center`}>
                  <Icon className={`w-3.5 h-3.5 text-${color}-400`} />
                </div>
              </div>
              <p className="text-lg font-bold text-white">{value}</p>
              {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendIcon className={`w-4 h-4 ${trendColor}`} />
            Weight Progress
          </h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} width={32} domain={["auto", "auto"]} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2} fill="url(#wg)" dot={{ fill: "#10b981", r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-gray-600 text-sm">
              Log your first entry below
            </div>
          )}
        </div>

        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400" />
            Daily Calorie Intake
          </h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} width={38} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="calories" fill="#f97316" radius={[4, 4, 0, 0]} />
                {stats && <Bar dataKey={() => stats.calories} fill="rgba(16,185,129,0.2)" radius={[4, 4, 0, 0]} name="target" />}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-gray-600 text-sm">
              No data yet
            </div>
          )}
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Protein Intake Trend</h2>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="protein" stroke="#a855f7" strokeWidth={2} dot={{ fill: "#a855f7", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-400" />
          Log Today's Stats
        </h2>
        <form onSubmit={handleLog} className="space-y-4 w-full max-w-full">
          <div className="grid grid-cols-2 gap-2 w-full">
            {[
              { key: "date", label: "Date", type: "date", placeholder: "" },
              { key: "weight", label: "Weight (kg)", type: "number", placeholder: "e.g. 72.5" },
              { key: "calories", label: "Calories (kcal)", type: "number", placeholder: stats ? `Target: ${stats.calories}` : "e.g. 1800" },
              { key: "protein", label: "Protein (g)", type: "number", placeholder: stats ? `Target: ${stats.protein}g` : "e.g. 120" },
              { key: "carbs", label: "Carbs (g)", type: "number", placeholder: stats ? `Target: ${stats.carbs}g` : "e.g. 200" },
              { key: "fats", label: "Fats (g)", type: "number", placeholder: stats ? `Target: ${stats.fats}g` : "e.g. 60" },
              { key: "water", label: "Water (glasses)", type: "number", placeholder: "Target: 8" },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key} className="min-w-0">
                <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
                <input
                  type={type}
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  step={type === "number" ? "0.1" : undefined}
                  className="w-full min-w-0 max-w-full bg-gray-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              {saving ? "Saving..." : "Log Entry"}
            </button>
            {msg && <p className={`text-sm ${msg.includes("Failed") ? "text-red-400" : "text-emerald-400"}`}>{msg}</p>}
          </div>
        </form>
      </div>

      {entries.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="font-semibold text-white">History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {["Date", "Weight", "Calories", "Protein", "Carbs", "Fats", "Water"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.slice(0, 10).map((e, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/2 transition">
                    <td className="px-4 py-3 text-gray-300">{e.date}</td>
                    <td className="px-4 py-3 text-blue-400">{e.weight} kg</td>
                    <td className="px-4 py-3 text-orange-400">{e.calories}</td>
                    <td className="px-4 py-3 text-purple-400">{e.protein}g</td>
                    <td className="px-4 py-3 text-yellow-400">{e.carbs}g</td>
                    <td className="px-4 py-3 text-blue-400">{e.fats}g</td>
                    <td className="px-4 py-3 text-cyan-400">{e.water}💧</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
