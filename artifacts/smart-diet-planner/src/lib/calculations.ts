export type Goal = "fat_loss" | "muscle_gain" | "maintenance";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "heavy";
export type Gender = "male" | "female";

export interface UserStats {
  age: number;
  gender: Gender;
  weight: number;
  height: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  bmi: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  heavy: 1.725,
};

export function calculateBMR(stats: UserStats): number {
  if (stats.gender === "male") {
    return 10 * stats.weight + 6.25 * stats.height - 5 * stats.age + 5;
  } else {
    return 10 * stats.weight + 6.25 * stats.height - 5 * stats.age - 161;
  }
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function calculateCalories(tdee: number, goal: Goal): number {
  switch (goal) {
    case "fat_loss":
      return Math.round(tdee - 500);
    case "muscle_gain":
      return Math.round(tdee + 300);
    case "maintenance":
      return tdee;
  }
}

export function calculateMacros(calories: number, weight: number, goal: Goal) {
  let proteinPerKg: number;
  switch (goal) {
    case "fat_loss":
      proteinPerKg = 2.2;
      break;
    case "muscle_gain":
      proteinPerKg = 2.5;
      break;
    case "maintenance":
      proteinPerKg = 1.8;
      break;
  }

  const protein = Math.round(weight * proteinPerKg);
  const proteinCals = protein * 4;

  let fatPercentage: number;
  switch (goal) {
    case "fat_loss":
      fatPercentage = 0.25;
      break;
    case "muscle_gain":
      fatPercentage = 0.25;
      break;
    case "maintenance":
      fatPercentage = 0.3;
      break;
  }

  const fats = Math.round((calories * fatPercentage) / 9);
  const fatCals = fats * 9;
  const remainingCals = calories - proteinCals - fatCals;
  const carbs = Math.round(remainingCals / 4);

  return { protein, carbs, fats };
}

export function calculateBMI(weight: number, height: number): number {
  const heightM = height / 100;
  return parseFloat((weight / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: "Underweight", color: "#60a5fa" };
  if (bmi < 25) return { label: "Normal", color: "#34d399" };
  if (bmi < 30) return { label: "Overweight", color: "#fbbf24" };
  return { label: "Obese", color: "#f87171" };
}

export function calculateNutrition(stats: UserStats): NutritionTargets {
  const bmr = Math.round(calculateBMR(stats));
  const tdee = calculateTDEE(bmr, stats.activityLevel);
  const calories = calculateCalories(tdee, stats.goal);
  const { protein, carbs, fats } = calculateMacros(calories, stats.weight, stats.goal);
  const bmi = calculateBMI(stats.weight, stats.height);

  return { bmr, tdee, calories, protein, carbs, fats, bmi };
}

export function getGoalLabel(goal: Goal): string {
  return { fat_loss: "Fat Loss", muscle_gain: "Muscle Gain", maintenance: "Maintenance" }[goal];
}

export function getActivityLabel(level: ActivityLevel): string {
  return {
    sedentary: "Sedentary",
    light: "Lightly Active",
    moderate: "Moderately Active",
    heavy: "Very Active",
  }[level];
}

export function getMealTimingAdvice(goal: Goal): string[] {
  const base = [
    "Eat breakfast within 1 hour of waking",
    "Space meals 3-4 hours apart",
    "Drink water before each meal",
    "Avoid eating 2-3 hours before bed",
  ];
  if (goal === "muscle_gain") {
    return [...base, "Consume protein within 30 min post-workout", "Have a protein snack before bed"];
  }
  if (goal === "fat_loss") {
    return [...base, "Eat your largest meal at breakfast or lunch", "Avoid late-night eating"];
  }
  return base;
}

export function getWorkoutRecommendations(goal: Goal): { name: string; desc: string; frequency: string }[] {
  if (goal === "fat_loss") {
    return [
      { name: "HIIT Cardio", desc: "High-intensity intervals to maximize calorie burn", frequency: "3-4x / week" },
      { name: "Weight Training", desc: "Compound lifts to preserve muscle mass", frequency: "3x / week" },
      { name: "Brisk Walking", desc: "Low-impact steady-state cardio", frequency: "Daily" },
      { name: "Jump Rope", desc: "Quick fat-burning session", frequency: "4-5x / week" },
    ];
  }
  if (goal === "muscle_gain") {
    return [
      { name: "Progressive Overload", desc: "Increase weights gradually every week", frequency: "4-5x / week" },
      { name: "Compound Lifts", desc: "Squats, deadlifts, bench press, rows", frequency: "4x / week" },
      { name: "Isolation Exercises", desc: "Target specific muscle groups", frequency: "3-4x / week" },
      { name: "Rest & Recovery", desc: "Essential for muscle growth", frequency: "2x / week" },
    ];
  }
  return [
    { name: "Mixed Training", desc: "Combination of cardio and strength", frequency: "3-4x / week" },
    { name: "Yoga / Stretching", desc: "Improve flexibility and mobility", frequency: "2-3x / week" },
    { name: "Swimming", desc: "Full-body low-impact workout", frequency: "2x / week" },
    { name: "Cycling", desc: "Improve cardiovascular health", frequency: "3x / week" },
  ];
}
