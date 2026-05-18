import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  LayoutDashboard,
  Salad,
  TrendingUp,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import logo from "@/assets/branding/goalbite-logo.png";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/diet-planner", label: "Diet Planner", icon: Salad },
  { path: "/progress", label: "Progress", icon: TrendingUp },
  { path: "/profile", label: "Profile", icon: User },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location] = useLocation();
  const { user, profile, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen flex font-sans transition-colors duration-300 ${isDark ? "bg-[#0B1120] text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 backdrop-blur-sm z-20 lg:hidden ${isDark ? "bg-slate-900/60" : "bg-slate-900/20"}`}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed top-0 left-0 h-full w-64 z-30 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col shadow-sm
          ${isDark ? "bg-[#1E293B] border-r border-slate-700/50" : "bg-white border-r border-slate-200"}
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className={`p-6 flex items-center gap-3 border-b ${isDark ? "border-slate-700/50" : "border-slate-100"}`}>
          <img src={logo} alt="GoalBite" className="w-10 h-10 rounded-xl object-cover shadow-md" />
          <p className={`font-bold text-lg tracking-tight leading-tight ${isDark ? "text-white" : "text-slate-900"}`}>GoalBite</p>
        </div>

        <div className={`p-4 border-b ${isDark ? "border-slate-700/50" : "border-slate-100"}`}>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className={`w-9 h-9 rounded-full border flex items-center justify-center text-sm font-bold
              ${isDark ? "bg-emerald-900/30 border-emerald-700/40 text-emerald-400" : "bg-emerald-100 border-emerald-200 text-emerald-700"}`}>
              {(profile?.name || user?.displayName || user?.email || "U")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold truncate ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                {profile?.name || user?.displayName || "User"}
              </p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = location === path || location.startsWith(path);
            return (
              <Link
                key={path}
                href={path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                  ${active
                    ? isDark
                      ? "bg-emerald-900/25 text-emerald-400 border border-emerald-700/30"
                      : "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100/50"
                    : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-slate-700/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
              >
                <Icon className={`w-4 h-4 transition-colors
                  ${active
                    ? "text-emerald-500"
                    : isDark ? "text-slate-500 group-hover:text-emerald-400" : "text-slate-400 group-hover:text-emerald-500"
                  }`} />
                {label}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-emerald-500 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        <div className={`p-4 border-t ${isDark ? "border-slate-700/50" : "border-slate-100"}`}>
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
              ${isDark ? "text-slate-400 hover:bg-red-900/20 hover:text-red-400" : "text-slate-600 hover:bg-red-50 hover:text-red-600"}`}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className={`sticky top-0 z-10 backdrop-blur-xl border-b px-4 lg:px-8 h-16 flex items-center gap-4 shadow-sm
          ${isDark ? "bg-[#0B1120]/90 border-slate-700/50" : "bg-white/80 border-slate-200"}`}>
          <button
            onClick={() => setSidebarOpen(true)}
            className={`lg:hidden w-10 h-10 rounded-xl flex items-center justify-center transition
              ${isDark ? "bg-slate-800 hover:bg-slate-700 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex-1" />
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors
              ${isDark ? "bg-slate-800 text-amber-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden overflow-y-auto w-full max-w-full">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
