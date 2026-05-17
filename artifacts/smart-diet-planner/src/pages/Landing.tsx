import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { 
  Leaf, Zap, BarChart3, Salad, ChevronRight, Check, Target, Clock, Shield, Star, 
  Award, HeartPulse, Activity, Brain, ArrowRight, Play
} from "lucide-react";

const features = [
  { icon: Zap, title: "Smart Calorie Calculator", desc: "Calculates BMR, TDEE, and custom calorie targets based on precise body metrics and goals." },
  { icon: Brain, title: "AI Meal Plans", desc: "Dynamic meal generation with precise serving sizes tailored to your exact macro targets." },
  { icon: Activity, title: "Progress Analytics", desc: "Track weight, macros, and hydration with interactive charts and weekly trend analysis." },
  { icon: Target, title: "Goal-Oriented Nutrition", desc: "Whether fat loss, muscle gain, or maintenance, your macros automatically adjust to fit your objective." },
  { icon: Clock, title: "Meal Timing Intelligence", desc: "Get scientifically-backed recommendations on when to eat to optimize energy levels throughout the day." },
  { icon: Shield, title: "Dietary Preferences", desc: "Strict vegetarian, vegan, or Jain? We respect boundaries and generate plans that work for you." },
];

const testimonials = [
  { name: "Sarah J.", role: "Product Manager", goal: "Fat Loss", text: "GoalBite brought clarity to my nutrition. The precision of the AI recommendations removed all the guesswork. It feels like having a professional dietitian on call." },
  { name: "Michael T.", role: "Software Engineer", goal: "Muscle Gain", text: "As someone who appreciates data, GoalBite's approach is exactly what I needed. The macro targeting is incredibly precise, and the UI is a joy to use daily." },
  { name: "Emily R.", role: "Design Director", goal: "Maintenance", text: "Finally, a health app that isn't cluttered or overwhelming. It's clean, intelligent, and fits perfectly into a busy professional lifestyle." },
];

// Reusable 3D Floating Elements
const FloatingElement = ({ children, delay = 0, duration = 4, className = "" }: any) => (
  <motion.div
    animate={{ y: [-10, 10, -10], rotate: [0, 5, -5, 0] }}
    transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    className={`absolute pointer-events-none ${className}`}
  >
    {children}
  </motion.div>
);

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const yHero = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacityHero = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 overflow-hidden">
      {/* Sticky Navbar */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
          scrolled ? "bg-white/80 backdrop-blur-xl border-slate-200/50 shadow-sm py-3" : "bg-transparent border-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-sm">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-xl tracking-tight">GoalBite</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">How It Works</a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">Pricing</a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">About</a>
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
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 lg:px-12 max-w-7xl mx-auto">
        {/* Soft Background Gradients */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-emerald-50/50 rounded-full blur-[100px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-cyan-50/50 rounded-full blur-[100px] -z-10 pointer-events-none" />

        {/* 3D Floating Objects */}
        <FloatingElement delay={0} duration={6} className="top-20 left-10 opacity-60">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-100 to-white border border-white/40 shadow-xl backdrop-blur-md" />
        </FloatingElement>
        <FloatingElement delay={1} duration={7} className="bottom-20 left-1/4 opacity-40">
          <div className="w-24 h-24 rounded-3xl rotate-12 bg-gradient-to-tr from-cyan-100 to-white/50 border border-white/60 shadow-lg backdrop-blur-xl" />
        </FloatingElement>
        <FloatingElement delay={2} duration={5} className="top-40 right-10 opacity-70 hidden lg:block">
          <div className="w-20 h-20 rounded-full bg-gradient-to-bl from-slate-100 to-white border border-white/80 shadow-2xl backdrop-blur-sm flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100" />
          </div>
        </FloatingElement>

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{ y: yHero, opacity: opacityHero }}
            className="max-w-2xl relative z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100/50 text-emerald-700 text-xs font-semibold mb-6 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Science-Backed Nutrition Intelligence
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-slate-900 mb-6">
              Precision nutrition for <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-500">high performers.</span>
            </h1>
            
            <p className="text-lg lg:text-xl text-slate-500 mb-8 leading-relaxed">
              Stop guessing. GoalBite uses advanced metabolic modeling to generate precise macro targets and highly personalized meal plans. Calm, data-driven, and built for results.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
              <Link
                href="/signup"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 hover:bg-slate-800 rounded-full font-bold text-white shadow-lg shadow-slate-900/10 transition-all hover:-translate-y-0.5 text-base"
              >
                Start Your Journey
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-full font-bold text-slate-700 transition-all text-base">
                <Play className="w-4 h-4 text-slate-400" />
                Watch Demo
              </button>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${i}&backgroundColor=e2e8f0`} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="text-sm font-medium text-slate-500">
                <span className="text-slate-900 font-bold">Loved by professionals</span><br />
                who take health seriously
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative lg:ml-auto w-full max-w-lg"
          >
            {/* Dashboard Mockup */}
            <div className="relative z-10 bg-white border border-slate-200/60 rounded-3xl shadow-2xl shadow-slate-200/50 p-6 backdrop-blur-sm overflow-hidden">
              {/* Mockup Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-slate-900">Good morning, Alex</h3>
                  <p className="text-xs text-slate-500">Your nutrition overview</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <Target className="w-5 h-5 text-emerald-600" />
                </div>
              </div>

              {/* Mockup Rings */}
              <div className="bg-slate-50/50 rounded-2xl p-5 mb-6 border border-slate-100/50">
                <div className="flex justify-between items-center">
                  <div className="relative w-24 h-24">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="75 100" strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-bold text-slate-900">1,840</span>
                      <span className="text-[10px] text-slate-500 font-medium uppercase">kcal</span>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1 ml-6">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500 font-medium">Protein</span>
                        <span className="text-slate-900 font-semibold">140g / 180g</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-400 rounded-full w-[78%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500 font-medium">Carbs</span>
                        <span className="text-slate-900 font-semibold">120g / 200g</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full w-[60%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500 font-medium">Fats</span>
                        <span className="text-slate-900 font-semibold">45g / 65g</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-400 rounded-full w-[69%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mockup Meals */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Next Meal</h4>
                <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <Salad className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-900">Grilled Salmon Bowl</h5>
                      <p className="text-xs text-slate-500">540 kcal • 45g P</p>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">12:30 PM</div>
                </div>
              </div>
            </div>

            {/* Decorative Mockup Background Elements */}
            <div className="absolute -top-10 -right-10 w-full h-full bg-gradient-to-br from-emerald-100/40 to-transparent rounded-3xl -z-10 rotate-6" />
            <div className="absolute -bottom-10 -left-10 w-full h-full bg-gradient-to-tr from-cyan-100/40 to-transparent rounded-3xl -z-10 -rotate-3" />
          </motion.div>
        </div>
      </section>

      {/* Trust Badge Section */}
      <section className="border-y border-slate-100 bg-slate-50/50 py-10">
        <div className="max-w-7xl mx-auto px-6 text-center flex flex-col items-center">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">Designed with strict adherence to clinical nutrition principles</p>
          <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {/* Minimalist Trust Badges built with Lucide icons */}
            <div className="flex items-center gap-2 font-bold text-slate-800 text-lg"><Shield className="w-6 h-6" /> Evidence Based</div>
            <div className="flex items-center gap-2 font-bold text-slate-800 text-lg"><Activity className="w-6 h-6" /> Metabolic Modeling</div>
            <div className="flex items-center gap-2 font-bold text-slate-800 text-lg"><Target className="w-6 h-6" /> Precision Targeting</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 lg:py-32 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16">
          <h2 className="text-sm font-bold text-emerald-600 uppercase tracking-widest mb-3">Intelligence Inside</h2>
          <h3 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight">Everything you need to execute perfectly.</h3>
          <p className="text-lg text-slate-500 leading-relaxed">
            We abstract away the complex calculations and nutritional science, giving you clear, actionable directives so you can focus on execution.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 group-hover:bg-emerald-50 group-hover:border-emerald-100 group-hover:text-emerald-600 transition-colors">
                <Icon className="w-5 h-5 text-slate-600 group-hover:text-emerald-600 transition-colors" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">{title}</h4>
              <p className="text-slate-500 leading-relaxed text-sm">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 lg:py-32 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight">A framework for success.</h2>
            <p className="text-lg text-slate-500">Three simple steps to transition from guesswork to data-driven nutritional execution.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {[
              { num: "01", title: "Establish Baseline", desc: "Input your body metrics, activity levels, and specific physiological goals." },
              { num: "02", title: "Generate Directives", desc: "Our engine calculates precise macro targets and generates compliant meal plans." },
              { num: "03", title: "Track & Optimize", desc: "Log intake effortlessly. The system learns and adjusts as your metabolism adapts." }
            ].map((step, i) => (
              <div key={step.num} className="relative z-10 text-center">
                <div className="w-24 h-24 mx-auto bg-white rounded-full border border-slate-100 shadow-xl shadow-slate-200/50 flex items-center justify-center mb-8">
                  <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-emerald-500 to-cyan-500">{step.num}</span>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h4>
                <p className="text-slate-500 text-sm max-w-xs mx-auto leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 lg:py-32 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4 tracking-tight">Trusted by health-conscious professionals.</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-emerald-400 text-emerald-400" />)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-8">"{t.text}"</p>
              </div>
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{t.role}</p>
                </div>
                <div className="px-3 py-1 bg-slate-50 rounded-lg text-xs font-semibold text-slate-500 border border-slate-100">
                  {t.goal}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-12 max-w-6xl mx-auto">
        <div className="relative rounded-[3rem] overflow-hidden bg-slate-900 px-6 py-20 lg:py-32 text-center shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 mix-blend-overlay" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400/30 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-400/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">Ready to transform your nutrition?</h2>
            <p className="text-lg text-slate-300 mb-10 leading-relaxed font-medium">
              Join health-conscious professionals who demand precision, clarity, and results from their nutrition.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 hover:bg-slate-50 rounded-full font-bold shadow-xl transition-all hover:-translate-y-0.5 text-base"
              >
                Get Started Free
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-4 bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 rounded-full font-bold transition-all text-base"
              >
                Explore Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white pt-20 pb-10 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-16">
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
                <Leaf className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="font-bold text-slate-900 text-xl tracking-tight">GoalBite</span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Precision nutrition intelligence for high performers. Stop guessing, start executing.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-900 mb-4">Product</h4>
            <ul className="space-y-3">
              <li><a href="#features" className="text-sm text-slate-500 hover:text-emerald-600 transition">Features</a></li>
              <li><a href="#how-it-works" className="text-sm text-slate-500 hover:text-emerald-600 transition">How It Works</a></li>
              <li><a href="#pricing" className="text-sm text-slate-500 hover:text-emerald-600 transition">Pricing</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-900 mb-4">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">About</a></li>
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">Blog</a></li>
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">Careers</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-900 mb-4">Resources</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">Docs</a></li>
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">Privacy Policy</a></li>
              <li><a href="#" className="text-sm text-slate-500 hover:text-emerald-600 transition">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm font-medium text-slate-400">© 2025 GoalBite. All rights reserved.</p>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition cursor-pointer text-slate-400 hover:text-slate-600"><span className="text-xs font-bold">X</span></div>
            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition cursor-pointer text-slate-400 hover:text-slate-600"><span className="text-xs font-bold">in</span></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
