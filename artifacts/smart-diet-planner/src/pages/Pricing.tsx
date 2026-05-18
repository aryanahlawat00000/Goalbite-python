import { Link } from "wouter";
import { Check, X, Zap, Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";

const FREE_FEATURES = [
  { text: "AI-generated daily diet plans", included: true },
  { text: "Basic macro tracking (calories, protein, carbs, fats)", included: true },
  { text: "Progress charts (14-day history)", included: true },
  { text: "4 dietary filters (All / Vegetarian / Vegan / Jain)", included: true },
  { text: "Food database (120+ ingredients)", included: true },
  { text: "Weight & water logging", included: true },
  { text: "Unlimited saved plans", included: false },
  { text: "Ingredient-based food logging", included: false },
  { text: "Advanced analytics & trends", included: false },
  { text: "Priority support", included: false },
];

const PRO_FEATURES = [
  { text: "Everything in Free", included: true },
  { text: "Unlimited saved diet plans", included: true },
  { text: "Ingredient-based food logging", included: true },
  { text: "Full 90-day progress history", included: true },
  { text: "Advanced analytics & trends", included: true },
  { text: "Custom macro targets", included: true },
  { text: "Export reports (PDF / CSV)", included: true },
  { text: "Early access to new features", included: true },
  { text: "Priority support", included: true },
  { text: "API access (beta)", included: true },
];

export default function Pricing() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen ${isDark ? "bg-[#0B1120] text-slate-100" : "bg-slate-50 text-slate-900"} transition-colors duration-300`}>
      <nav className={`sticky top-0 z-50 border-b ${isDark ? "bg-[#0B1120]/90 border-slate-800" : "bg-white/90 border-slate-200"} backdrop-blur-xl px-6 py-4`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center">
              <Leaf className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">GoalBite</span>
          </Link>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isDark ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <Link href="/login" className={`text-sm font-semibold ${isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"} transition-colors`}>
              Sign In
            </Link>
            <Link href="/signup" className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-xl transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-6 ${isDark ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
            <Zap className="w-3 h-3" />
            Simple, transparent pricing
          </span>
          <h1 className="text-5xl font-extrabold tracking-tight mb-5">
            Invest in your
            <span className="text-emerald-500"> nutrition</span>
          </h1>
          <p className={`text-xl font-medium max-w-2xl mx-auto ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            Start free and upgrade when you need more. No hidden fees, no surprises.
          </p>
        </motion.div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={`rounded-3xl border p-8 ${isDark ? "bg-[#1E293B] border-slate-700" : "bg-white border-slate-200"} shadow-sm`}
          >
            <div className="mb-8">
              <h2 className="text-xl font-extrabold mb-1">Free</h2>
              <p className={`text-sm font-medium mb-6 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Everything you need to get started
              </p>
              <div className="flex items-end gap-1 mb-6">
                <span className="text-5xl font-extrabold">₹0</span>
                <span className={`text-base font-semibold mb-2 ${isDark ? "text-slate-400" : "text-slate-500"}`}>/month</span>
              </div>
              <Link
                href="/signup"
                className={`block w-full text-center px-6 py-3.5 rounded-xl font-bold text-sm transition-all border-2 ${isDark ? "border-slate-600 text-white hover:border-emerald-500 hover:text-emerald-400" : "border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-600"}`}
              >
                Start for Free
              </Link>
            </div>
            <ul className="space-y-3">
              {FREE_FEATURES.map((f) => (
                <li key={f.text} className={`flex items-start gap-3 text-sm font-medium ${!f.included ? (isDark ? "text-slate-600" : "text-slate-400") : (isDark ? "text-slate-300" : "text-slate-700")}`}>
                  {f.included ? (
                    <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  ) : (
                    <X className={`w-4 h-4 mt-0.5 shrink-0 ${isDark ? "text-slate-600" : "text-slate-300"}`} />
                  )}
                  {f.text}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl border-2 border-emerald-500 p-8 bg-gradient-to-b from-emerald-500/10 to-transparent relative shadow-xl shadow-emerald-500/10"
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="px-4 py-1.5 bg-emerald-500 text-white text-xs font-extrabold rounded-full tracking-wide uppercase">
                Most Popular
              </span>
            </div>

            <div className="mb-8">
              <h2 className={`text-xl font-extrabold mb-1 ${isDark ? "text-white" : "text-slate-900"}`}>Pro</h2>
              <p className={`text-sm font-medium mb-6 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                For serious athletes and nutrition-focused individuals
              </p>
              <div className="flex items-end gap-1 mb-2">
                <span className={`text-5xl font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>₹299</span>
                <span className={`text-base font-semibold mb-2 ${isDark ? "text-slate-400" : "text-slate-500"}`}>/month</span>
              </div>
              <p className={`text-xs font-semibold mb-6 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                Billed monthly — cancel anytime
              </p>
              <div className={`block w-full text-center px-6 py-3.5 rounded-xl font-bold text-sm ${isDark ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                Coming Soon — Join Waitlist
              </div>
            </div>
            <ul className="space-y-3">
              {PRO_FEATURES.map((f) => (
                <li key={f.text} className={`flex items-start gap-3 text-sm font-medium ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  {f.text}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`mt-16 rounded-3xl p-8 text-center border ${isDark ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-100"}`}
        >
          <h3 className={`text-xl font-extrabold mb-2 ${isDark ? "text-white" : "text-slate-900"}`}>
            Need help choosing?
          </h3>
          <p className={`text-sm font-medium mb-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            Start with the Free plan — you can always upgrade later. No credit card required.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5"
          >
            Start for Free
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
