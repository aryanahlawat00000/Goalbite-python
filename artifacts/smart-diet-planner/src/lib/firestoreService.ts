import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { UserStats } from "./calculations";
import type { DietPlan, IngredientPreferences } from "./foodDatabase";

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  stats?: UserStats;
  /** Saved directly on the user document for instant access at plan-generation time */
  ingredientPreferences?: IngredientPreferences;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProgressEntry {
  id?: string;
  weight: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
  date: string;
  createdAt?: Timestamp;
}

export interface SavedPlan {
  id?: string;
  name: string;
  plan: DietPlan;
  targetCalories: number;
  goal: string;
  createdAt?: Timestamp;
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function saveUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  const ref = doc(db, "users", uid);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

// ─── Ingredient Preferences ───────────────────────────────────────────────────
//
// Stored directly on the user document:
//   users/{uid}.ingredientPreferences: { selectedIds, strictMode, allowFallback }
//
// This avoids an extra Firestore read — the preferences travel with the profile.

/**
 * Persist ingredient preferences for a user.
 * Uses merge: true so other profile fields are not overwritten.
 */
export async function saveIngredientPreferences(
  uid: string,
  prefs: IngredientPreferences,
): Promise<void> {
  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    { ingredientPreferences: prefs, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/**
 * Read ingredient preferences for a user.
 * Returns null if the user has never saved any preferences.
 */
export async function getIngredientPreferences(
  uid: string,
): Promise<IngredientPreferences | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as UserProfile;
  return data.ingredientPreferences ?? null;
}

// ─── Progress ─────────────────────────────────────────────────────────────────

export async function logProgress(
  uid: string,
  entry: Omit<ProgressEntry, "id" | "createdAt">,
): Promise<string> {
  const ref = collection(db, "users", uid, "progress");
  const docRef = await addDoc(ref, { ...entry, createdAt: serverTimestamp() });
  return docRef.id;
}

export async function getProgressHistory(
  uid: string,
  limitCount = 30,
): Promise<ProgressEntry[]> {
  const ref = collection(db, "users", uid, "progress");
  const q = query(ref, orderBy("createdAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ProgressEntry));
}

export async function updateProgressEntry(
  uid: string,
  entryId: string,
  data: Partial<ProgressEntry>,
): Promise<void> {
  const ref = doc(db, "users", uid, "progress", entryId);
  await updateDoc(ref, data);
}

// ─── Saved Plans ──────────────────────────────────────────────────────────────

export async function saveDietPlan(
  uid: string,
  plan: Omit<SavedPlan, "id" | "createdAt">,
): Promise<string> {
  const ref = collection(db, "users", uid, "savedPlans");
  const docRef = await addDoc(ref, { ...plan, createdAt: serverTimestamp() });
  return docRef.id;
}

export async function getSavedPlans(uid: string): Promise<SavedPlan[]> {
  const ref = collection(db, "users", uid, "savedPlans");
  const q = query(ref, orderBy("createdAt", "desc"), limit(10));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as SavedPlan));
}

export async function deleteSavedPlan(uid: string, planId: string): Promise<void> {
  const ref = doc(db, "users", uid, "savedPlans", planId);
  await deleteDoc(ref);
}
