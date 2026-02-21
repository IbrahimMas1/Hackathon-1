import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { evaluate, type Profile, type VaccineItem, type Status } from "../lib/evaluate";

function StatusDot({ status }: { status: Status }) {
  const cls =
    status === "overdue"
      ? "bg-red-500"
      : status === "dueSoon"
      ? "bg-amber-500"
      : status === "dueNow"
      ? "bg-blue-500"
      : "bg-neutral-300";
  return <span className={`inline-block h-2 w-2 rounded-full ${cls}`} />;
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-black/10 bg-white px-2.5 py-1 text-xs text-neutral-600">
      {children}
    </span>
  );
}

function statusLabel(s: Status) {
  return (
    {
      dueNow: "Due now",
      dueSoon: "Due soon",
      overdue: "Overdue",
      notEligible: "Not eligible",
    } as const
  )[s];
}

function latestDoseDate(profile: Profile, vaccineName: string) {
  const matches = profile.history
    .filter((h) => h.vaccine === vaccineName && !!h.date)
    .map((h) => h.date)
    .sort()
    .reverse();
  return matches[0] ?? null;
}

export default function Timeline() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("qdoc_profile");
    if (!raw) return;
    try {
      setProfile(JSON.parse(raw));
    } catch {
      setProfile(null);
    }
  }, []);

  const items: VaccineItem[] = useMemo(() => {
    if (!profile) return [];
    return evaluate(profile);
  }, [profile]);

  if (!profile) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-semibold">No profile found</h2>
        <p className="mt-2 text-neutral-500">
          Create a profile to generate a timeline.
        </p>
        <div className="mt-6">
          <Link
            to="/profile"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Go to Profile
          </Link>
        </div>
      </div>
    );
  }

  const displayName = profile.fullName?.trim() || "Patient";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-neutral-500">Timeline</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Immunization timeline for {displayName}
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Uses the same simplified rule results as the Dashboard.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/dashboard"
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Back to Dashboard
          </Link>
          <Link
            to="/profile"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Edit profile
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
        <div className="bg-neutral-50 px-5 py-3 text-xs text-neutral-500">
          {items.length} vaccines evaluated
        </div>

        <div className="divide-y divide-black/5">
          {items.map((v) => {
            const last = latestDoseDate(profile, v.name === "Tdap booster" ? "Tdap" : v.name);
            // Note: for “Tdap booster” we store history as “Tdap”
            const lastDisplay = last ?? "—";
            const dueDisplay = v.dueDate ?? "—";

            return (
              <div key={v.key} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusDot status={v.status} />
                      <p className="text-sm font-semibold">{v.name}</p>
                      <Pill>{statusLabel(v.status)}</Pill>
                    </div>

                    <p className="mt-2 text-xs text-neutral-500">
                      Last dose: {lastDisplay} • Next due: {dueDisplay}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {v.reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to="/reminders"
                      className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                    >
                      View reminders
                    </Link>
                  </div>
                </div>

                {/* Simple “progress bar” vibe */}
                <div className="mt-4">
                  <div className="relative h-[2px] bg-neutral-200">
                    <div className="absolute left-0 top-[-4px] h-3 w-3 rounded-full bg-neutral-400" />
                    <div
                      className={`absolute right-0 top-[-4px] h-3 w-3 rounded-full ${
                        v.status === "overdue"
                          ? "bg-red-500"
                          : v.status === "dueSoon"
                          ? "bg-amber-500"
                          : v.status === "dueNow"
                          ? "bg-blue-500"
                          : "bg-neutral-300"
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-neutral-500">
        Prototype note: This is a simplified visualization; rules are mocked for hackathon demo.
      </p>
    </div>
  );
}