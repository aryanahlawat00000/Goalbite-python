import { useState } from "react";
import { Link } from "wouter";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { useTheme } from "@/contexts/ThemeContext";
import {
  Mail, AlertCircle, CheckCircle2, ArrowLeft, Loader2, KeyRound, Sun, Moon
} from "lucide-react";
import logo from "@/assets/branding/goalbite-logo.png";
import { motion } from "framer-motion";

type Status = "idle" | "loading" | "sent" | "error";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const { isDark, toggleTheme } = useTheme();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setErrorMsg("");

    if (!isFirebaseConfigured) {
      setErrorMsg(
        "Firebase is not configured yet. Add your Firebase environment variables as Replit Secrets to enable password reset.",
      );
      setStatus("error");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setStatus("sent");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";

      const messages: Record<string, string> = {
        "auth/user-not-found":
          "No account found with this email. Please check the address or create a new account.",
        "auth/invalid-email":
          "That doesn't look like a valid email address. Please double-check and try again.",
        "auth/too-many-requests":
          "Too many reset requests. Please wait a few minutes and try again.",
        "auth/network-request-failed":
          "Network error. Please check your connection and try again.",
      };

      setErrorMsg(messages[code] || "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] flex items-center justify-center px-4 font-sans relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-[0%] right-[10%] w-[40%] h-[40%] bg-emerald-100/50 dark:bg-emerald-900/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[0%] left-[10%] w-[40%] h-[40%] bg-cyan-100/50 dark:bg-cyan-900/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="absolute top-8 right-8 z-20">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors
            ${isDark ? "bg-slate-800 text-amber-400 hover:bg-slate-700" : "bg-white text-slate-600 hover:bg-slate-50 shadow-sm border border-slate-200"}`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-[400px] relative z-10"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center gap-2.5 mb-8">
            <img src={logo} alt="GoalBite" className="w-10 h-10 rounded-xl object-cover shadow-md" />
            <span className="font-bold text-slate-900 dark:text-slate-100 text-2xl tracking-tight">GoalBite</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Reset password</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Enter your email to get a reset link</p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden relative">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />

          {status === "sent" ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-700/50 flex items-center justify-center mb-6 shadow-inner">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Check your inbox</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
                We sent a password reset link to
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full mb-8">
                <Mail className="w-4 h-4 text-emerald-500" />
                <span className="text-slate-700 dark:text-slate-300 text-sm font-semibold truncate max-w-[220px]">
                  {email}
                </span>
              </div>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6">
                Didn't receive it? Check spam or{" "}
                <button
                  onClick={() => setStatus("idle")}
                  className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition font-bold"
                >
                  try another address
                </button>
                .
              </p>
              <Link
                href="/login"
                className="w-full flex justify-center items-center gap-2 px-6 py-3.5 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-xl font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
              >
                Back to Sign In
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-inner">
                  <KeyRound className="w-8 h-8 text-emerald-500" />
                </div>
              </div>

              {status === "error" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-start gap-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">{errorMsg}</p>
                </motion.div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === "loading" || !email.trim()}
                className="w-full py-4 mt-2 bg-slate-900 dark:bg-emerald-600 rounded-xl font-bold text-white shadow-lg shadow-slate-900/20 dark:shadow-emerald-900/10 hover:shadow-slate-900/30 hover:bg-slate-800 dark:hover:bg-emerald-500 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending link…
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
