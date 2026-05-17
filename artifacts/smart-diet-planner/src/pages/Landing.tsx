import { Link } from "wouter";
import { Leaf, Zap, BarChart3, Salad, ChevronRight, Check, Target, Clock, Shield, Star, Award, HeartPulse } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: Zap, title: "Smart Calorie Calculator", desc: "Automatically calculates BMR, TDEE, and custom calorie targets based on your unique body metrics and specific health goals." },
  { icon: Salad, title: "Dynamic Meal Plans", desc: "AI-powered meal generation with precise serving sizes tailored to your macro targets. No generic templates, ever." },
  { icon: BarChart3, title: "Progress Analytics", desc: "Track your weight, macros, and water intake with beautiful, interactive charts and weekly trend analysis." },
  { icon: Target, title: "Goal-Oriented", desc: "Whether you're looking for fat loss, muscle gain, or maintenance, we adjust your macros to fit your objective." },
  { icon: Clock, title: "Meal Timing", desc: "Get scientifically-backed recommendations on when to eat your meals to optimize energy levels throughout the day." },
  { icon: Shield, title: "Dietary Preferences", desc: "Strict vegetarian, vegan, or Jain? We respect your dietary boundaries and generate plans that work for you." },
];

const testimonials = [
  { name: "Sarah J.", goal: "Fat Loss", text: "GoalBite completely changed how I approach food. The meal plans are realistic, and I don't feel like I'm starving. Down 15lbs and counting!" },
  { name: "Michael T.", goal: "Muscle Gain", text: "As someone who struggled to hit protein targets, having exact gram amounts for every meal has been a game changer for my workouts." },
  { name: "Emily R.", goal: "Maintenance", text: "I just wanted to eat healthier without the stress of counting every single calorie. GoalBite does the heavy lifting for me." },
];

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-xl tracking-tight">GoalBite</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition px-2 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-full transition shadow-sm hover:shadow-md"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 lg:px-12 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-100/40 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-semibold mb-8 shadow-sm">
            <HeartPulse className="w-4 h-4" />
            Your Personal Nutrition Coach
          </motion.div>
          <motion.h1 variants={fadeIn} className="text-5xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight text-slate-900 mb-8">
            Eat smarter. <br />
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              Live better.
            </span>
          </motion.h1>
          <motion.p variants={fadeIn} className="text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Stop guessing your macros. GoalBite calculates your perfect targets, generates tailored meal plans, and tracks your progress—all powered by real nutrition science.
          </motion.p>

          <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              href="/signup"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-full font-bold text-white shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 text-lg"
            >
              Start Free Today
              <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <motion.div variants={fadeIn} className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-slate-500">
            {["No credit card required", "Works for all goals", "Built on real science"].map((t) => (
              <div key={t} className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                </div>
                {t}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Stats/Social Proof Banner */}
      <section className="border-y border-slate-200 bg-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-slate-100">
          {[
            { label: "Active Users", value: "50k+" },
            { label: "Meals Planned", value: "2M+" },
            { label: "Dietary Filters", value: "4+" },
            { label: "App Rating", value: "4.9/5" }
          ].map((stat, i) => (
            <div key={i} className="text-center px-4">
              <p className="text-3xl font-extrabold text-slate-900 mb-1">{stat.value}</p>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto relative">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Everything you need to succeed</h2>
          <p className="text-slate-600 text-lg">
            We handle the complex calculations so you can focus on executing the plan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-6">
                <Icon className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
              <p className="text-slate-600 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 lg:px-12 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Real people, real results</h2>
            <p className="text-slate-400 text-lg">Don't just take our word for it.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 backdrop-blur-sm">
                <div className="flex items-center gap-1 mb-6 text-emerald-400">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-slate-300 italic mb-6 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{t.name}</span>
                  <span className="text-xs font-medium px-2.5 py-1 bg-slate-700 rounded-lg text-slate-300">{t.goal}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 lg:px-12 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[400px] bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-3xl mx-auto bg-white/60 backdrop-blur-2xl border border-slate-200 rounded-[2.5rem] p-12 lg:p-20 shadow-xl shadow-slate-200/50">
          <Award className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight">Ready to transform your diet?</h2>
          <p className="text-slate-600 text-xl mb-10 max-w-xl mx-auto">
            Join thousands of users who have stopped guessing and started progressing with GoalBite.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 px-10 py-5 bg-slate-900 hover:bg-slate-800 rounded-full font-bold text-white shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 text-lg w-full sm:w-auto"
          >
            Create Your Free Account
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-12 px-6 text-center">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <Leaf className="w-5 h-5 text-emerald-500" />
          <span className="font-bold text-slate-900 text-lg">GoalBite</span>
        </div>
        <p className="text-slate-500 font-medium">© 2025 GoalBite. Built for healthy living.</p>
      </footer>
    </div>
  );
}
