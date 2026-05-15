import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { calculateNutrition, getBMICategory, getGoalLabel, getActivityLabel } from "@/lib/calculations";
import { getProgressHistory, type ProgressEntry } from "@/lib/firestoreService";
import {
  Flame, Beef, Droplets, Scale, Target,
  TrendingUp, ChevronRight, Plus, Zap, Clock
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

function StatCard({ label, value, unit, icon: Icon, color, sub }: {
  label: string; value: string | number; unit?: string; icon: React.ElementType;
  color: string; sub?: string;
}) {
  return (
    <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <div className={`w-8 h-8 rounded-xl bg-${color}-500/15 flex items-center justify-center`}>
          <Icon className={`w-4 h-4 text-${color}-400`} />
        </div>
      </div>
      <p className="text-2xl font-bold text-white">
        {value}
        {unit && <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>}
      </p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

function MacroBar({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const pct = Math.min((current / target) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-300 font-medium">{current}g / {target}g</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-${color}-400 rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [progress, setProgress] = useState<ProgressEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    getProgressHistory(user.uid, 14).then(setProgress).catch(() => {});
  }, [user]);

  const stats = profile?.stats ? calculateNutrition(profile.stats) : null;
  const bmiInfo = stats ? getBMICategory(stats.bmi) : null;
  const latest = progress[0];
  const chartData = [...progress].reverse().slice(-7).map((p) => ({
    date: p.date?.slice(5) || "",
    weight: p.weight,
  }));

  const todayCalories = latest?.calories || 0;
  const todayWater = latest?.water || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Hey, {profile?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">Here's your nutrition overview for today.</p>
        </div>
        <Link
          href="/progress"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition"
        >
          <Plus className="w-4 h-4" />
          Log Today
        </Link>
      </div>

      {!profile?.stats && (
        <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">Complete your profile</h3>
            <p className="text-gray-400 text-sm mt-0.5">Add your body stats to get personalized calorie and macro targets.</p>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 rounded-xl text-white text-sm font-medium hover:bg-emerald-400 transition shrink-0"
          >
            Set up <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Daily Calories" value={stats.calories} unit="kcal" icon={Flame} color="orange" sub={`TDEE: ${stats.tdee} kcal`} />
          <StatCard label="BMI" value={stats.bmi} icon={Scale} color="blue" sub={bmiInfo?.label} />
          <StatCard label="Protein Target" value={stats.protein} unit="g/day" icon={Beef} color="purple" sub={`${(stats.protein * 4 / stats.calories * 100).toFixed(0)}% of calories`} />
          <StatCard label="Goal" value={getGoalLabel(profile!.stats!.goal)} icon={Target} color="emerald" sub={getActivityLabel(profile!.stats!.activityLevel)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">Today's Intake</h2>
            <Link href="/progress" className="text-xs text-emerald-400 hover:text-emerald-300 transition">
              Update →
            </Link>
          </div>

          {stats ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{todayCalories}</p>
                  <p className="text-xs text-gray-500">consumed</p>
                </div>
                <div className="flex-1 mx-4">
                  <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min((todayCalories / stats.calories) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-1">
                    {Math.max(stats.calories - todayCalories, 0)} kcal remaining
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-400">{stats.calories}</p>
                  <p className="text-xs text-gray-500">target</p>
                </div>
              </div>
              <MacroBar label="Protein" current={latest?.protein || 0} target={stats.protein} color="purple" />
              <MacroBar label="Carbs" current={latest?.carbs || 0} target={stats.carbs} color="yellow" />
              <MacroBar label="Fats" current={latest?.fats || 0} target={stats.fats} color="orange" />
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Flame className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Set up your profile to track macros</p>
            </div>
          )}
        </div>

        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">Water Intake</h2>
            <Link href="/progress" className="text-xs text-emerald-400 hover:text-emerald-300 transition">
              Update →
            </Link>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative w-24 h-24 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="#1f2937" strokeWidth="3.5" />
                <circle
                  cx="18" cy="18" r="16" fill="none"
                  stroke="url(#waterGrad)" strokeWidth="3.5"
                  strokeDasharray={`${Math.min((todayWater / 8) * 100, 100)} 100`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="waterGrad">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-lg font-bold text-white">{todayWater}</p>
                <p className="text-xs text-gray-500">/ 8</p>
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{todayWater} <span className="text-sm font-normal text-gray-400">glasses</span></p>
              <p className="text-gray-400 text-sm mt-1">Goal: 8 glasses per day</p>
              <p className="text-xs text-blue-400 mt-1">
                {todayWater >= 8 ? "Great job! Goal achieved!" : `${8 - todayWater} more to reach goal`}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300
                  ${i < todayWater ? "bg-blue-500/30 border border-blue-400/40" : "bg-gray-800/60 border border-white/5"}`}
              >
                <Droplets className={`w-4 h-4 ${i < todayWater ? "text-blue-400" : "text-gray-600"}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {chartData.length > 1 && (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">Weight Progress (Last 7 Days)</h2>
            <Link href="/progress" className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition">
              <TrendingUp className="w-3.5 h-3.5" />
              Full history
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} width={35} />
              <Tooltip
                contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                labelStyle={{ color: "#9ca3af" }}
                itemStyle={{ color: "#10b981" }}
              />
              <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2} fill="url(#weightGrad)" dot={{ fill: "#10b981", r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Link
          href="/diet-planner"
          className="block bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 hover:border-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-white">Generate Diet Plan</h3>
          </div>
          <p className="text-gray-400 text-sm">Get a smart, personalized meal plan based on your goals and macros.</p>
          <div className="flex items-center gap-1.5 mt-3 text-emerald-400 text-sm font-medium">
            Open Planner <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className="font-semibold text-white">Meal Timing</h3>
          </div>
          <div className="space-y-2">
            {[
              { time: "7–8 AM", meal: "Breakfast", dot: "emerald" },
              { time: "12:30–1:30 PM", meal: "Lunch", dot: "yellow" },
              { time: "4–5 PM", meal: "Snack", dot: "orange" },
              { time: "7–8 PM", meal: "Dinner", dot: "blue" },
            ].map(({ time, meal, dot }) => (
              <div key={meal} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full bg-${dot}-400 shrink-0`} />
                <span className="text-xs text-gray-400 w-28">{time}</span>
                <span className="text-sm text-gray-300">{meal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-400 mb-1">BMR</p>
            <p className="text-xl font-bold text-white">{stats.bmr}</p>
            <p className="text-xs text-gray-500">kcal/day base</p>
          </div>
          <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-400 mb-1">TDEE</p>
            <p className="text-xl font-bold text-white">{stats.tdee}</p>
            <p className="text-xs text-gray-500">maintenance</p>
          </div>
          <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-400 mb-1">BMI</p>
            <p className="text-xl font-bold" style={{ color: bmiInfo?.color }}>{stats.bmi}</p>
            <p className="text-xs text-gray-500">{bmiInfo?.label}</p>
          </div>
        </div>
      )}
    </div>
  );
}
