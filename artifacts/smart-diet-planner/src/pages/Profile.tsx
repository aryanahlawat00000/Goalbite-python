/**
 * Profile & Settings page
 *
 * Sections:
 *   1. Personal Info      — name, email (read-only)
 *   2. Body Stats         — age, gender, weight, height
 *   3. Goal & Activity    — fat_loss / muscle_gain / maintenance + activity level
 *   4. Nutrition Targets  — computed BMR / TDEE / BMI / macros (read-only output)
 *   5. Workout Recommendations
 *   6. Meal Timing Advice
 */

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  calculateNutrition,
  getBMICategory,
  getGoalLabel,
  getActivityLabel,
  getMealTimingAdvice,
  getWorkoutRecommendations,
  type UserStats,
  type Goal,
  type ActivityLevel,
  type Gender,
} from "@/lib/calculations";
import { saveUserProfile } from "@/lib/firestoreService";
import {
  User, Scale, Target, Activity, Save, Check, Dumbbell, Clock,
} from "lucide-react";

// ─── Small helpers ────────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
        {label}
      </label>
      {children}
    </div>
  );
}

function SelectButton({
  value, current, label, onClick,
}: {
  value: string; current: string; label: string; onClick: () => void;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
        active
          ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
          : "bg-gray-800/60 border border-white/10 text-gray-400 hover:text-white hover:border-white/20"
      }`}
    >
      {active && <Check className="inline w-3 h-3 mr-1" />}
      {label}
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();

  // ── Profile form state ──
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<{
    name: string;
    age: string;
    gender: Gender;
    weight: string;
    height: string;
    activityLevel: ActivityLevel;
    goal: Goal;
  }>({
    name: "",
    age: "",
    gender: "male",
    weight: "",
    height: "",
    activityLevel: "moderate",
    goal: "maintenance",
  });

  // Populate form from loaded profile
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        age: profile.stats?.age?.toString() || "",
        gender: profile.stats?.gender || "male",
        weight: profile.stats?.weight?.toString() || "",
        height: profile.stats?.height?.toString() || "",
        activityLevel: profile.stats?.activityLevel || "moderate",
        goal: profile.stats?.goal || "maintenance",
      });
    }
  }, [profile]);

  // ── Derived nutrition ──
  const statsValid = form.age && form.weight && form.height;
  const stats: UserStats | null = statsValid
    ? {
        age: Number(form.age),
        gender: form.gender,
        weight: Number(form.weight),
        height: Number(form.height),
        activityLevel: form.activityLevel,
        goal: form.goal,
      }
    : null;

  const nutrition = stats ? calculateNutrition(stats) : null;
  const bmiInfo = nutrition ? getBMICategory(nutrition.bmi) : null;
  const workouts = getWorkoutRecommendations(form.goal);
  const timings = getMealTimingAdvice(form.goal);

  // ── Save profile ──
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const updateData: Record<string, unknown> = { name: form.name };
      if (statsValid) {
        updateData.stats = {
          age: Number(form.age),
          gender: form.gender,
          weight: Number(form.weight),
          height: Number(form.height),
          activityLevel: form.activityLevel,
          goal: form.goal,
        };
      }
      await saveUserProfile(user.uid, updateData);
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // silently ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile & Settings</h1>
        <p className="text-gray-400 text-sm mt-0.5">
          Update your body stats and food preferences for accurate nutrition plans.
        </p>
      </div>

      {/* ── Profile form ──────────────────────────────────────────────────── */}
      <form onSubmit={handleSave} className="space-y-5">
        {/* Personal Info */}
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400" />
            Personal Info
          </h2>
          <div className="grid grid-cols-2 gap-2 w-full">
            <Field label="Full Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-w-0 max-w-full bg-gray-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                placeholder="Your full name"
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full min-w-0 max-w-full bg-gray-800/30 border border-white/5 rounded-xl px-3 py-2.5 text-gray-500 text-sm cursor-not-allowed box-border"
              />
            </Field>
          </div>
        </div>

        {/* Body Stats */}
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <Scale className="w-4 h-4 text-blue-400" />
            Body Stats
          </h2>
          <div className="space-y-5">
            <Field label="Gender">
              <div className="flex gap-2">
                {(["male", "female"] as const).map((g) => (
                  <SelectButton
                    key={g}
                    value={g}
                    current={form.gender}
                    label={g.charAt(0).toUpperCase() + g.slice(1)}
                    onClick={() => setForm({ ...form, gender: g })}
                  />
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-2 w-full sm:grid-cols-3">
              <Field label="Age (years)">
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full min-w-0 max-w-full bg-gray-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                  placeholder="25"
                  min="10"
                  max="120"
                />
              </Field>
              <Field label="Weight (kg)">
                <input
                  type="number"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="w-full min-w-0 max-w-full bg-gray-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                  placeholder="70"
                  step="0.1"
                />
              </Field>
              <Field label="Height (cm)">
                <input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                  className="w-full min-w-0 max-w-full bg-gray-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition box-border"
                  placeholder="170"
                />
              </Field>
            </div>
          </div>
        </div>

        {/* Goal & Activity */}
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Goal & Activity
          </h2>
          <div className="space-y-5">
            <Field label="Your Goal">
              <div className="flex flex-wrap gap-2 w-full">
                {([
                  ["fat_loss", "Fat Loss"],
                  ["muscle_gain", "Muscle Gain"],
                  ["maintenance", "Maintenance"],
                ] as [Goal, string][]).map(([v, l]) => (
                  <SelectButton
                    key={v}
                    value={v}
                    current={form.goal}
                    label={l}
                    onClick={() => setForm({ ...form, goal: v })}
                  />
                ))}
              </div>
            </Field>

            <Field label="Activity Level">
              <div className="grid grid-cols-2 gap-2">
                {([
                  ["sedentary", "Sedentary",  "Little or no exercise"],
                  ["light",     "Light",       "1-3 days/week"],
                  ["moderate",  "Moderate",    "3-5 days/week"],
                  ["heavy",     "Very Active", "6-7 days/week"],
                ] as [ActivityLevel, string, string][]).map(([v, l, sub]) => {
                  const active = v === form.activityLevel;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm({ ...form, activityLevel: v })}
                      className={`p-3.5 rounded-xl text-left transition-all ${
                        active
                          ? "bg-emerald-500/20 border border-emerald-500/30"
                          : "bg-gray-800/60 border border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-sm font-medium ${active ? "text-emerald-400" : "text-white"}`}>
                          {l}
                        </span>
                        {active && <Check className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <span className="text-xs text-gray-500">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "Saved!" : saving ? "Saving…" : "Save Profile"}
        </button>
      </form>

      {/* ── Nutrition targets (read-only) ─────────────────────────────────── */}
      {nutrition && (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" />
            Your Nutrition Targets
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {[
              { label: "Daily Calories", value: nutrition.calories, unit: "kcal",  color: "orange" },
              { label: "Protein",        value: nutrition.protein,  unit: "g/day", color: "purple" },
              { label: "Carbs",          value: nutrition.carbs,    unit: "g/day", color: "yellow" },
              { label: "Fats",           value: nutrition.fats,     unit: "g/day", color: "blue"   },
            ].map(({ label, value, unit, color }) => (
              <div
                key={label}
                className={`bg-${color}-500/10 border border-${color}-500/20 rounded-xl p-4 text-center`}
              >
                <p className={`text-2xl font-bold text-${color}-300`}>{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{unit}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10 w-full">
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-1">BMR</p>
              <p className="text-lg font-bold text-white">
                {nutrition.bmr}{" "}
                <span className="text-sm font-normal text-gray-500">kcal</span>
              </p>
              <p className="text-xs text-gray-500">basal metabolic rate</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-1">TDEE</p>
              <p className="text-lg font-bold text-white">
                {nutrition.tdee}{" "}
                <span className="text-sm font-normal text-gray-500">kcal</span>
              </p>
              <p className="text-xs text-gray-500">total daily energy</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-1">BMI</p>
              <p className="text-lg font-bold" style={{ color: bmiInfo?.color }}>
                {nutrition.bmi}
              </p>
              <p className="text-xs" style={{ color: bmiInfo?.color }}>
                {bmiInfo?.label}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Recommendations ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-emerald-400" />
            Workout Recommendations
          </h2>
          <div className="space-y-3">
            {workouts.map(({ name, desc, frequency }) => (
              <div
                key={name}
                className="flex items-start gap-3 p-3.5 bg-gray-800/40 rounded-xl"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white">{name}</p>
                    <span className="text-xs text-emerald-400 shrink-0">{frequency}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            Meal Timing Advice
          </h2>
          <div className="space-y-2.5">
            {timings.map((tip, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs text-blue-400 font-bold">{i + 1}</span>
                </div>
                <p className="text-sm text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
