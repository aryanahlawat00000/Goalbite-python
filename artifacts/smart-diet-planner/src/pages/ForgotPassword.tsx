import { useState } from "react";
import { Link } from "wouter";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import {
  Leaf, Mail, AlertCircle, CheckCircle2, ArrowLeft, Loader2, KeyRound,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Forgot Password page
//
// Uses Firebase Auth's built-in sendPasswordResetEmail — no backend needed.
// Firebase sends a secure, time-limited reset link to the user's inbox.
// After clicking it the user sets a new password on Firebase's hosted page,
// then returns to sign in normally.
//
// States:
//   "idle"    → user is typing their email
//   "loading" → waiting for Firebase response
//   "sent"    → success screen with instructions
//   "error"   → inline error with a retry button
// ---------------------------------------------------------------------------

type Status = "idle" | "loading" | "sent" | "error";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setErrorMsg("");

    // Guard: Firebase must be configured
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

      // Map Firebase error codes to friendly messages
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
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      {/* Ambient blobs — same as Login / Signup */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">Smart Diet Planner</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Reset your password</h1>
          <p className="text-gray-400 mt-1">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          {/* Decorative gradient top bar */}
          <div className="h-1 w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500" />

          <div className="p-8">
            {/* ── Success state ── */}
            {status === "sent" ? (
              <div className="flex flex-col items-center text-center py-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/10">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-white mb-2">Check your inbox</h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-2">
                  We sent a password reset link to
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-6">
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300 text-sm font-medium truncate max-w-[220px]">
                    {email}
                  </span>
                </div>
                <div className="w-full bg-gray-800/40 border border-white/5 rounded-xl p-4 text-left mb-6 space-y-2">
                  {[
                    "Open the email from Smart Diet Planner",
                    'Click the "Reset password" link (valid for 1 hour)',
                    "Set your new password",
                    "Return here to sign in",
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-xs text-emerald-400 font-bold">{i + 1}</span>
                      </div>
                      <p className="text-sm text-gray-300">{step}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mb-5">
                  Didn't receive it? Check your spam folder or{" "}
                  <button
                    onClick={() => setStatus("idle")}
                    className="text-emerald-500 hover:text-emerald-400 transition underline"
                  >
                    try a different address
                  </button>
                  .
                </p>
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-semibold text-sm text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all duration-300 hover:-translate-y-0.5"
                >
                  Back to Sign In
                </Link>
              </div>
            ) : (
              /* ── Form / error state ── */
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Icon */}
                <div className="flex justify-center mb-2">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                    <KeyRound className="w-6 h-6 text-emerald-400" />
                  </div>
                </div>

                {/* Error message */}
                {status === "error" && (
                  <div className="flex items-start gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-red-400">{errorMsg}</p>
                  </div>
                )}

                {/* Email input */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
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
                      className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
                    />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === "loading" || !email.trim()}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-semibold text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending reset link…
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>

                {/* Back to login */}
                <div className="text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Sign In
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
