import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export default function NotFound() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-[#0B1120] transition-colors duration-300 relative">
      <div className="absolute top-8 right-8">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors
            ${isDark ? "bg-slate-800 text-amber-400 hover:bg-slate-700" : "bg-white text-slate-600 hover:bg-slate-50 shadow-sm border border-slate-200"}`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      <Card className="w-full max-w-md mx-4 dark:bg-[#1E293B] dark:border-slate-700 shadow-xl dark:shadow-none">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600 dark:text-slate-400">
            Did you forget to add the page to the router?
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
