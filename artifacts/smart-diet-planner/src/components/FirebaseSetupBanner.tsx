import { isFirebaseConfigured } from "@/lib/firebase";
import { AlertTriangle, ExternalLink } from "lucide-react";

const REQUIRED_VARS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
];

export default function FirebaseSetupBanner() {
  if (isFirebaseConfigured) return null;

  const missing = REQUIRED_VARS.filter((k) => !import.meta.env[k]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800/50 shadow-sm px-4 py-3 backdrop-blur-md">
      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200 font-semibold text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-500" />
          Firebase setup required — the app is running in demo mode (auth & data storage disabled)
        </div>
        <p className="text-amber-700/90 dark:text-amber-300/80 text-xs leading-relaxed">
          1. Create a Firebase project at{" "}
          <a
            href="https://console.firebase.google.com"
            target="_blank"
            rel="noreferrer"
            className="underline inline-flex items-center gap-0.5 hover:text-amber-900 dark:hover:text-amber-100"
          >
            console.firebase.google.com <ExternalLink className="w-3 h-3" />
          </a>{" "}
          — enable <strong>Email/Password Authentication</strong> and <strong>Firestore Database</strong>.
          <br />
          2. Go to Project Settings → Your apps → Web app → copy the config values.
          <br />
          3. Add these as <strong>Replit Secrets</strong> (click the lock icon in the left sidebar):
        </p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {missing.map((v) => (
            <code
              key={v}
              className="text-xs bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-700/50 text-amber-700 dark:text-amber-400 px-2 py-1 rounded font-mono shadow-sm"
            >
              {v}
            </code>
          ))}
        </div>
      </div>
    </div>
  );
}
