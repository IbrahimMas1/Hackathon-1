import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { applyTheme, getInitialTheme, type Theme } from "../lib/theme";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const t = getInitialTheme();
    setTheme(t);
    applyTheme(t);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors">
      <header className="sticky top-0 z-50 border-b border-black/5 bg-white/70 backdrop-blur
                         dark:border-white/10 dark:bg-neutral-950/70 transition-colors">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">

          {/* Left side */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-xl bg-neutral-900 dark:bg-white" />
            <span className="text-sm font-semibold tracking-tight">QDoc</span>
          </div>

          {/* Center nav */}
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/" className="rounded-full px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10">
              Overview
            </Link>
            <Link to="/timeline" className="rounded-full px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10">
              Timeline
            </Link>
            <Link to="/reminders" className="rounded-full px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10">
              Reminders
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-full border border-black/10 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-black/5
                         dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-white/10"
              title="Toggle dark mode"
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>

            <Link
              to="/profile"
              className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800
                         dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Check eligibility
            </Link>
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        {children}
      </main>
    </div>
  );
}