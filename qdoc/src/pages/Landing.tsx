import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="py-2">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        
        {/* Left side */}
        <div>
          <p className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1 text-xs text-neutral-600
                        dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 transition-colors">
            Prototype • Smart vaccine eligibility + reminders
          </p>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Immunizations,{" "}
            <span className="text-neutral-500 dark:text-neutral-400">
              made simple.
            </span>
          </h1>

          <p className="mt-4 text-neutral-600 dark:text-neutral-300">
            Enter a patient profile, instantly see what’s due, overdue, and coming up —
            with a clean timeline and smart reminders.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="rounded-full bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800
                         dark:bg-white dark:text-black dark:hover:bg-neutral-200 transition-colors"
            >
              Check eligibility
            </Link>

            <Link
              to="/timeline"
              className="rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium hover:bg-black/5
                         dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-white/10 transition-colors"
            >
              View demo timeline
            </Link>
          </div>

          <p className="mt-6 text-xs text-neutral-500 dark:text-neutral-400">
            For demonstration only. Not medical advice.
          </p>
        </div>

        {/* Right preview card */}
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm
                        dark:border-white/10 dark:bg-neutral-900 transition-colors">
          
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Today’s Status</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Updated just now
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Due now", "2"],
              ["Due soon", "1"],
              ["Overdue", "1"],
              ["Not eligible", "4"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-black/5 bg-neutral-50 p-4
                           dark:border-white/10 dark:bg-neutral-950/40 transition-colors"
              >
                <p className="text-xs text-neutral-600 dark:text-neutral-300">
                  {label}
                </p>
                <p className="mt-2 text-2xl font-semibold tracking-tight">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-black/5 bg-white p-4
                          dark:border-white/10 dark:bg-neutral-950/40 transition-colors">
            <p className="text-xs text-neutral-600 dark:text-neutral-300">
              Next recommended
            </p>
            <p className="mt-2 text-sm font-medium">
              Tdap booster
            </p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Suggested within 30 days
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}   