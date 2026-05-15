import { useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Leaf, Mail, Lock, Eye, EyeOff, User, AlertCircle } from "lucide-react";
import OtpModal from "@/components/OtpModal";

// ---------------------------------------------------------------------------
// Signup page — 2-step flow
//
//  Step 1 ("form"):  User fills name / email / password and clicks
//                    "Create Account". We call POST /api/auth/send-otp.
//                    The account is NOT created yet.
//
//  Step 2 ("otp"):   OtpModal appears. User enters the 6-digit code.
//                    On success we call signup() which creates the Firebase
//                    account and saves the profile, then navigate to /profile.
//
// The raw password never leaves the browser — only email + name go to the
// API server for OTP purposes.
// ---------------------------------------------------------------------------

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // "form" → collecting credentials  |  "otp" → verifying email
  const [step, setStep] = useState<"form" | "otp">("form");

  const [formError, setFormError] = useState("");
  const [otpError, setOtpError] = useState("");

  const [sendingOtp, setSendingOtp] = useState(false);   // loading on "Create Account"
  const [verifying, setVerifying] = useState(false);     // loading on "Verify"
  const [resending, setResending] = useState(false);     // loading on "Resend"

  const { signup } = useAuth();
  const [, navigate] = useLocation();

  // ── Step 1: Validate form + send OTP ──────────────────────────────────────
  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !email.trim() || !password) {
      setFormError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setSendingOtp(true);
    try {
      await requestOtp();
      setStep("otp");
    } catch (err: unknown) {
      setFormError((err as Error).message || "Failed to send verification code. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  }

  // ── Shared: call the send-otp API endpoint ────────────────────────────────
  async function requestOtp() {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), name: name.trim() }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      // Map backend error codes to user-friendly messages
      const msg: Record<string, string> = {
        too_soon: "Please wait 30 seconds before requesting a new code.",
        invalid_email: "Please enter a valid email address.",
        email_failed: "Failed to send the email. Please check the address and try again.",
      };
      throw new Error(msg[data.error] || data.message || "Failed to send verification code.");
    }

    // Development/demo mode: backend couldn't send a real email
    if (data.demo) {
      console.info(`[DEV] OTP for ${email}: ${data._devOtp}`);
    }
  }

  // ── Step 2: Verify OTP → create Firebase account ─────────────────────────
  const handleVerify = useCallback(async (otp: string) => {
    setOtpError("");
    setVerifying(true);

    try {
      // 1. Verify OTP with the backend
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg: Record<string, string> = {
          expired: "This code has expired. Please request a new one.",
          invalid: "Incorrect code. Please try again.",
          not_found: "No pending code found. Please go back and request a new one.",
          too_many_attempts: "Too many incorrect attempts. Please go back and request a new code.",
        };
        setOtpError(msg[data.error] || data.message || "Verification failed. Please try again.");
        return;
      }

      // 2. OTP is valid → create Firebase account
      try {
        await signup(email.trim(), password, name.trim());
        navigate("/profile");
      } catch (err: unknown) {
        const msg = (err as { message?: string })?.message || "Account creation failed";
        if (msg.includes("email-already-in-use")) {
          setOtpError("This email is already registered. Please sign in instead.");
        } else {
          setOtpError(msg);
        }
      }
    } finally {
      setVerifying(false);
    }
  }, [email, password, name, signup, navigate]);

  // ── Resend OTP ────────────────────────────────────────────────────────────
  const handleResend = useCallback(async () => {
    setOtpError("");
    setResending(true);
    try {
      await requestOtp();
    } catch (err: unknown) {
      setOtpError((err as Error).message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, name]);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      {/* Ambient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -right-20 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo + heading */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">Smart Diet Planner</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 mt-1">Start your nutrition journey today — free forever</p>
        </div>

        {/* Signup form card */}
        <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Form-level error */}
            {formError && (
              <div className="flex items-start gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <p className="text-sm text-red-400">{formError}</p>
              </div>
            )}

            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-800/60 border border-white/10 rounded-xl pl-10 pr-11 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition"
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={sendingOtp}
              className="w-full py-3 mt-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-semibold text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {sendingOtp ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending code…
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* OTP Modal — rendered above everything when step === "otp" */}
      {step === "otp" && (
        <OtpModal
          email={email.trim()}
          onVerify={handleVerify}
          onResend={handleResend}
          onClose={() => { setStep("form"); setOtpError(""); }}
          loading={verifying}
          resendLoading={resending}
          error={otpError}
        />
      )}
    </div>
  );
}
