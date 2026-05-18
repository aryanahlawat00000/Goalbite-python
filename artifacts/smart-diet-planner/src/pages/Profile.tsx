import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  calculateNutrition,
  getBMICategory,
  getGoalLabel,
  getMealTimingAdvice,
  getWorkoutRecommendations,
  type UserStats,
  type Goal,
  type ActivityLevel,
  type Gender,
} from "@/lib/calculations";
import { saveUserProfile } from "@/lib/firestoreService";
import {
  User, Scale, Target, Activity, Save, Check, Dumbbell, Clock, Info, Flame
} from "lucide-react";
import { motion } from "framer-motion";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">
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
      className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${
        active
          ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-800 dark:text-emerald-400 shadow-sm"
          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50"
      }`}
    >
      <div className="flex items-center justify-center gap-2">
        {active && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
        {label}
      </div>
    </button>
  );
}

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();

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
      setTimeout(() => setSaved(false), 3000);
    } catch {
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Profile & Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-base font-medium mt-1">
            Configure your body metrics to get accurate nutrition planning.
          </p>
        </div>
        
        {saved && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-sm font-bold text-sm">
            <Check className="w-4 h-4" />
            Profile updated successfully
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <form id="profile-form" onSubmit={handleSave} className="space-y-6">
            
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </div>
                Personal Info
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
                <Field label="Full Name">
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all box-border"
                    placeholder="Your name"
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-500 dark:text-slate-400 font-bold cursor-not-allowed box-border opacity-70"
                  />
                </Field>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-700/30 flex items-center justify-center">
                  <Scale className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                Body Stats
              </h2>
              <div className="space-y-6">
                <Field label="Biological Sex">
                  <div className="flex gap-3">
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full">
                  <Field label="Age (years)">
                    <input
                      type="number"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all box-border"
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
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all box-border"
                      placeholder="70.5"
                      step="0.1"
                    />
                  </Field>
                  <Field label="Height (cm)">
                    <input
                      type="number"
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all box-border"
                      placeholder="175"
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-100 dark:border-purple-700/30 flex items-center justify-center">
                  <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                Goal & Activity
              </h2>
              <div className="space-y-8">
                <Field label="Primary Objective">
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    {([
                      ["fat_loss", "Fat Loss"],
                      ["maintenance", "Maintenance"],
                      ["muscle_gain", "Muscle Gain"],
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

                <Field label="Daily Activity Level">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {([
                      ["sedentary", "Sedentary",  "Desk job, little to no exercise"],
                      ["light",     "Light",       "1-3 days/week of light exercise"],
                      ["moderate",  "Moderate",    "3-5 days/week of moderate exercise"],
                      ["heavy",     "Very Active", "6-7 days/week of intense exercise"],
                    ] as [ActivityLevel, string, string][]).map(([v, l, sub]) => {
                      const active = v === form.activityLevel;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setForm({ ...form, activityLevel: v })}
                          className={`p-4 rounded-xl text-left transition-all duration-200 border-2 ${
                            active
                              ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 shadow-sm ring-4 ring-emerald-500/10"
                              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-base font-bold ${active ? "text-emerald-800 dark:text-emerald-400" : "text-slate-900 dark:text-slate-100"}`}>
                              {l}
                            </span>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-600"}`}>
                              {active && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                          <span className={`text-sm font-medium ${active ? "text-emerald-600/80 dark:text-emerald-500/80" : "text-slate-500 dark:text-slate-400"}`}>{sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>
            </div>

            <button
              type="submit"
              form="profile-form"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-xl text-white font-bold shadow-xl shadow-slate-900/10 dark:shadow-emerald-900/10 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 text-lg"
            >
              {saving ? "Saving..." : "Save Profile Settings"}
            </button>
          </form>
        </div>

        <div className="xl:col-span-1 space-y-6">
          {nutrition ? (
            <div className="bg-slate-900 dark:bg-[#1E293B] border border-slate-800 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
              
              <h2 className="text-xl font-bold mb-8 flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10">
                  <Activity className="w-5 h-5 text-emerald-400" />
                </div>
                Your Targets
              </h2>
              
              <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                <div className="col-span-2 bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Calories</p>
                    <p className="text-3xl font-extrabold text-white">{nutrition.calories} <span className="text-base font-semibold text-slate-400">kcal</span></p>
                  </div>
                  <Flame className="w-10 h-10 text-orange-400 opacity-80" />
                </div>
                
                {[
                  { label: "Protein", value: nutrition.protein, color: "purple" },
                  { label: "Carbs", value: nutrition.carbs, color: "yellow" },
                  { label: "Fats", value: nutrition.fats, color: "blue" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm text-center">
                    <p className="text-2xl font-extrabold text-white mb-1">{value}<span className="text-sm font-semibold text-slate-400 ml-1">g</span></p>
                    <p className={`text-xs font-bold uppercase tracking-wider text-${color}-400`}>{label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 relative z-10 border-t border-white/10 pt-6">
                <div className="flex justify-between items-center bg-white/5 px-4 py-3 rounded-xl">
                  <span className="text-sm font-semibold text-slate-400">Basal Metabolic Rate</span>
                  <span className="font-bold text-white">{nutrition.bmr} kcal</span>
                </div>
                <div className="flex justify-between items-center bg-white/5 px-4 py-3 rounded-xl">
                  <span className="text-sm font-semibold text-slate-400">Total Daily Energy</span>
                  <span className="font-bold text-white">{nutrition.tdee} kcal</span>
                </div>
                <div className="flex justify-between items-center bg-white/5 px-4 py-3 rounded-xl">
                  <span className="text-sm font-semibold text-slate-400">BMI Category</span>
                  <span className="font-bold px-2 py-1 rounded bg-white/10" style={{ color: bmiInfo?.color }}>
                    {nutrition.bmi} ({bmiInfo?.label})
                  </span>
                </div>
              </div>
            </div>
          ) : (
             <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-3xl p-8 text-center flex flex-col items-center justify-center h-64">
                <Info className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-4" />
                <p className="text-slate-500 dark:text-slate-400 font-medium">Fill out your body stats to calculate your personalized nutrition targets.</p>
             </div>
          )}

          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Workout Advice
            </h2>
            <div className="space-y-3">
              {workouts.map(({ name, desc, frequency }) => (
                <div key={name} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-slate-900 dark:text-slate-100">{name}</p>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-md">{frequency}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
