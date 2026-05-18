import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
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
    <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
        <div className={`w-10 h-10 rounded-xl bg-${color}-50 dark:bg-${color}-900/30 border border-${color}-100 dark:border-${color}-700/30 flex items-center justify-center`}>
          <Icon className={`w-5 h-5 text-${color}-600 dark:text-${color}-400`} />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
        {value}
        {unit && <span className="text-base font-semibold text-slate-400 dark:text-slate-500 ml-1">{unit}</span>}
      </p>
      {sub && <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">{sub}</p>}
    </div>
  );
}

function MacroBar({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const pct = Math.min((current / target) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-2 font-medium">
        <span className="text-slate-600 dark:text-slate-400">{label}</span>
        <span className="text-slate-900 dark:text-slate-100">{current}g <span className="text-slate-400 dark:text-slate-500">/ {target}g</span></span>
      </div>
      <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
        <div
          className={`h-full bg-${color}-500 rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const { isDark } = useTheme();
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Good morning, {profile?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base font-medium mt-1">Here's your nutrition overview for today.</p>
        </div>
        <Link
          href="/progress"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-full text-white text-sm font-bold shadow-md shadow-slate-900/10 transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          Log Today
        </Link>
      </div>

      {!profile?.stats && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-100 dark:border-emerald-800 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-emerald-100 dark:border-emerald-800 shadow-sm flex items-center justify-center shrink-0">
            <Target className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Complete your profile</h3>
            <p className="text-slate-600 dark:text-slate-400 font-medium mt-1">Add your body stats to get personalized calorie and macro targets.</p>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 rounded-full text-white text-sm font-bold hover:bg-emerald-700 transition shadow-sm shrink-0"
          >
            Set up <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard label="Daily Calories" value={stats.calories} unit="kcal" icon={Flame} color="orange" sub={`TDEE: ${stats.tdee} kcal`} />
          <StatCard label="BMI" value={stats.bmi} icon={Scale} color="blue" sub={bmiInfo?.label} />
          <StatCard label="Protein Target" value={stats.protein} unit="g" icon={Beef} color="purple" sub={`${(stats.protein * 4 / stats.calories * 100).toFixed(0)}% of calories`} />
          <StatCard label="Goal" value={getGoalLabel(profile!.stats!.goal)} icon={Target} color="emerald" sub={getActivityLabel(profile!.stats!.activityLevel)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Today's Intake</h2>
            <Link href="/progress" className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition">
              Update →
            </Link>
          </div>

          {stats ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{todayCalories}</p>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mt-1">consumed</p>
                </div>
                <div className="flex-1 mx-6">
                  <div className="h-3.5 bg-slate-200/60 dark:bg-slate-700/60 rounded-full overflow-hidden border border-slate-200 dark:border-slate-600 inset-shadow-sm">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${Math.min((todayCalories / stats.calories) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400 text-center mt-3">
                    <span className="text-slate-900 dark:text-slate-100">{Math.max(stats.calories - todayCalories, 0)}</span> kcal remaining
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-400 dark:text-slate-500">{stats.calories}</p>
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-1">target</p>
                </div>
              </div>
              <MacroBar label="Protein" current={latest?.protein || 0} target={stats.protein} color="purple" />
              <MacroBar label="Carbs" current={latest?.carbs || 0} target={stats.carbs} color="yellow" />
              <MacroBar label="Fats" current={latest?.fats || 0} target={stats.fats} color="orange" />
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <Flame className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
              <p className="font-medium text-slate-500 dark:text-slate-400">Set up your profile to track macros</p>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Water Intake</h2>
            <Link href="/progress" className="text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 transition">
              Update →
            </Link>
          </div>
          <div className="flex items-center gap-8 mb-8">
            <div className="relative w-32 h-32 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke={isDark ? "#334155" : "#f1f5f9"} strokeWidth="4" />
                <circle
                  cx="18" cy="18" r="16" fill="none"
                  stroke="url(#waterGrad)" strokeWidth="4"
                  strokeDasharray={`${Math.min((todayWater / 8) * 100, 100)} 100`}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="waterGrad">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{todayWater}</p>
                <p className="text-sm font-bold text-slate-400 dark:text-slate-500">/ 8</p>
              </div>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-2">{todayWater} <span className="text-xl font-semibold text-slate-400 dark:text-slate-500">glasses</span></p>
              <p className="text-slate-500 dark:text-slate-400 font-medium">Goal: 8 glasses per day</p>
              <p className="text-sm font-bold text-cyan-600 dark:text-cyan-400 mt-2 bg-cyan-50 dark:bg-cyan-900/30 inline-block px-3 py-1 rounded-md">
                {todayWater >= 8 ? "Goal achieved!" : `${8 - todayWater} more to reach goal`}
              </p>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300
                  ${i < todayWater ? "bg-cyan-100 dark:bg-cyan-900/40 border border-cyan-200 dark:border-cyan-700/50 shadow-inner" : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"}`}
              >
                <Droplets className={`w-5 h-5 ${i < todayWater ? "text-cyan-500 dark:text-cyan-400" : "text-slate-300 dark:text-slate-600"}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {chartData.length > 1 && (
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Weight Progress</h2>
            <Link href="/progress" className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition">
              <TrendingUp className="w-4 h-4" />
              Full history
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="weightGradLight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={40} dx={-10} domain={['dataMin - 1', 'dataMax + 1']} />
              <Tooltip
                {...tooltipStyle}
                itemStyle={{ color: "#10b981" }}
              />
              <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} fill="url(#weightGradLight)" dot={{ fill: isDark ? "#1E293B" : "#ffffff", stroke: "#10b981", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Link
          href="/diet-planner"
          className="block bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] group-hover:bg-emerald-500/30 transition-colors" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-bold text-white">Generate Plan</h3>
            </div>
            <p className="text-slate-300 text-base font-medium mb-8 leading-relaxed max-w-sm">
              Get a smart, personalized meal plan based on your exact goals, preferences, and macro targets.
            </p>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-full font-bold text-sm">
              Open Planner <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </Link>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-700/30 flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Meal Timing</h3>
          </div>
          <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
            {[
              { time: "7–8 AM", meal: "Breakfast", dot: "emerald" },
              { time: "12:30–1:30 PM", meal: "Lunch", dot: "yellow" },
              { time: "4–5 PM", meal: "Snack", dot: "orange" },
              { time: "7–8 PM", meal: "Dinner", dot: "blue" },
            ].map(({ time, meal, dot }) => (
              <div key={meal} className="flex items-center gap-4 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className={`w-3 h-3 rounded-full bg-${dot}-500 shrink-0`} />
                <span className="text-sm font-bold text-slate-600 dark:text-slate-400 w-32">{time}</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">{meal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
