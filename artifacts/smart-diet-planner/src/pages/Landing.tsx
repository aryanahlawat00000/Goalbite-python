import { Link } from "wouter";
import { Leaf, Zap, BarChart3, Salad, ChevronRight, Check } from "lucide-react";

const features = [
  { icon: Zap, title: "Smart Calorie Calculator", desc: "Automatically calculates BMR, TDEE, and custom calorie targets based on your body and goals." },
  { icon: Salad, title: "Dynamic Meal Plans", desc: "AI-powered meal generation with real serving sizes tailored to your goals — no two plans are the same." },
  { icon: BarChart3, title: "Progress Analytics", desc: "Track your weight, macros, and water intake with beautiful charts and weekly trends." },
];

const goals = ["Fat Loss", "Muscle Gain", "Maintenance"];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">Smart Diet Planner</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-gray-400 hover:text-white transition px-4 py-2 rounded-lg hover:bg-white/5"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-emerald-500/25"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="relative z-10 px-6 lg:px-12 pt-20 pb-16 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-6">
          <Leaf className="w-3.5 h-3.5" />
          Your Personal Nutrition Coach
        </div>
        <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
          Eat Smarter,{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            Live Better
          </span>
        </h1>
        <p className="text-gray-400 text-lg lg:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Calculate your perfect calorie and macro targets, generate personalized meal plans, and track your progress — all powered by real nutrition science.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            href="/signup"
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-semibold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5"
          >
            Start Free Today
            <ChevronRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-medium text-white hover:bg-white/10 transition-all duration-300"
          >
            Sign In
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
          {["No credit card required", "Works for all goals", "Built on real nutrition science"].map((t) => (
            <div key={t} className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              {t}
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 px-6 lg:px-12 py-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goals.map((g) => (
            <div key={g} className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center hover:border-emerald-500/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/20 to-teal-600/20 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{g}</h3>
              <p className="text-gray-400 text-sm">Optimized meal plan for your specific goal</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 px-6 lg:px-12 py-16 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4">Everything you need to succeed</h2>
        <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto">
          Science-backed calculations combined with smart meal planning to help you reach your nutrition goals.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-emerald-500/20 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 px-6 lg:px-12 py-20 text-center">
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-3xl p-10 backdrop-blur-xl">
          <h2 className="text-3xl font-bold mb-4">Ready to transform your diet?</h2>
          <p className="text-gray-400 mb-8">Join thousands of users achieving their nutrition goals with Smart Diet Planner.</p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-semibold text-white shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-300 hover:-translate-y-0.5"
          >
            Create Your Free Account
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-6 text-center text-gray-600 text-sm">
        © 2025 Smart Diet Planner. Built for healthy living.
      </footer>
    </div>
  );
}
