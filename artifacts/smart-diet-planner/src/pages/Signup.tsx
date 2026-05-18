import { useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Mail, Lock, Eye, EyeOff, User, AlertCircle, Loader2, Sun, Moon } from "lucide-react";
import logo from "@/assets/branding/goalbite-logo.png";
import OtpModal from "@/components/OtpModal";
import { motion } from "framer-motion";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [step, setStep] = useState<"form" | "otp">("form");

  const [formError, setFormError] = useState("");
  const [otpError, setOtpError] = useState("");

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const { signup } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [, navigate] = useLocation();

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

  async function requestOtp() {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), name: name.trim() }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg: Record<string, string> = {
        too_soon: "Please wait 30 seconds before requesting a new code.",
        invalid_email: "Please enter a valid email address.",
        email_failed: "Failed to send the email. Please check the address and try again.",
      };
      throw new Error(msg[data.error] || data.message || "Failed to send verification code.");
    }

    if (data.demo) {
      console.info(`[DEV] OTP for ${email}: ${data._devOtp}`);
    }
  }

  const handleVerify = useCallback(async (otp: string) => {
    setOtpError("");
    setVerifying(true);

    try {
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
  }, [email, name]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] flex items-center justify-center px-4 font-sans relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-100/50 dark:bg-teal-900/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/50 dark:bg-emerald-900/10 rounded-full blur-[100px] pointer-events-none" />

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
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Create your account</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Start your nutrition journey today — free</p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
          <form onSubmit={handleFormSubmit} className="space-y-5">
            {formError && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-start gap-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm font-medium text-red-700 dark:text-red-400">{formError}</p>
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Full name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-12 pr-12 py-3.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={sendingOtp}
              className="w-full py-4 mt-2 bg-slate-900 dark:bg-emerald-600 rounded-xl font-bold text-white shadow-lg shadow-slate-900/20 dark:shadow-emerald-900/10 hover:shadow-slate-900/30 hover:bg-slate-800 dark:hover:bg-emerald-500 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {sendingOtp ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending code…
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-600 dark:text-emerald-400 font-bold transition">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>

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
