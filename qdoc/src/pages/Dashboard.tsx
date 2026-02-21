import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { evaluate, calcAge, type Profile, type VaccineItem, type Status } from "../lib/evaluate";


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

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          {subtitle ? <p className="mt-1 text-xs text-neutral-500">{subtitle}</p> : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-2xl border border-black/5 bg-neutral-50 p-4 text-sm text-neutral-500">{text}</p>;
}








// --- Simplified “MVP” rules (good enough for demo) ---


function formatDue(due?: string) {
  if (!due) return "—";
  return due;
}

function ReminderModal({
  open,
  onClose,
  vaccine,
  channel,
}: {
  open: boolean;
  onClose: () => void;
  vaccine: VaccineItem | null;
  channel: "SMS" | "Email" | "In-app";
}) {
  if (!open || !vaccine) return null;

  const subject = `Reminder: ${vaccine.name} is ${vaccine.status === "overdue" ? "overdue" : "due soon"}`;
  const body =
    `Hi,\n\n` +
    `Our records indicate your ${vaccine.name} is ${vaccine.status === "overdue" ? "overdue" : "recommended soon"}.\n` +
    (vaccine.dueDate ? `Due date: ${vaccine.dueDate}\n` : "") +
    `Reason: ${vaccine.reason}\n\n` +
    `Book an appointment or contact your clinic.\n\n` +
    `— QDoc (prototype)`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        aria-label="Close overlay"
        onClick={onClose}
        className="absolute inset-0 bg-black/30"
      />
      <div className="relative w-full max-w-xl rounded-3xl border border-black/10 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-neutral-500">Preview • {channel}</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight">{subject}</h3>
            <p className="mt-1 text-xs text-neutral-500">
              This is a simulation for the hackathon demo.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium hover:bg-black/5"
          >
            Close
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-black/10 bg-neutral-50 p-4">
          <pre className="whitespace-pre-wrap text-sm text-neutral-700">{body}</pre>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              const log = JSON.parse(localStorage.getItem("qdoc_reminders") || "[]");
              log.unshift({
                at: new Date().toISOString(),
                channel,
                vaccine: vaccine.name,
                status: vaccine.status,
                dueDate: vaccine.dueDate ?? null,
              });
              localStorage.setItem("qdoc_reminders", JSON.stringify(log));
              onClose();
            }}
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Send (simulated)
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalVaccine, setModalVaccine] = useState<VaccineItem | null>(null);
  const [modalChannel, setModalChannel] = useState<"SMS" | "Email" | "In-app">("SMS");

  useEffect(() => {
    const raw = localStorage.getItem("qdoc_profile");
    if (!raw) return;
    try {
      setProfile(JSON.parse(raw));
    } catch {
      setProfile(null);
    }
  }, []);

  const items = useMemo(() => {
    if (!profile) return [];
    return evaluate(profile);
  }, [profile]);

  const grouped = useMemo(() => {
    const g: Record<Status, VaccineItem[]> = {
      dueNow: [],
      dueSoon: [],
      overdue: [],
      notEligible: [],
    };
    for (const it of items) g[it.status].push(it);
    return g;
  }, [items]);

  function openReminder(v: VaccineItem, channel: "SMS" | "Email" | "In-app") {
    setModalVaccine(v);
    setModalChannel(channel);
    setModalOpen(true);
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-neutral-500">Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Results</h1>
            <p className="mt-2 text-sm text-neutral-600">No profile found. Create one to see eligibility results.</p>
          </div>
          <Link
            to="/profile"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Go to Profile
          </Link>
        </div>

        <Card title="Nothing to show yet">
          <EmptyState text="Create a profile to generate your eligibility timeline." />
        </Card>
      </div>
    );
  }

  const displayName = profile.fullName?.trim() || "Patient";
  const age = profile.dob ? calcAge(profile.dob) : null;

  return (
    <div className="space-y-6">
      <ReminderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        vaccine={modalVaccine}
        channel={modalChannel}
      />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-neutral-500">Dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Results for {displayName}
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {age !== null ? `Age ${age}. ` : ""}Updated just now • Prototype rules
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/profile"
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Edit profile
          </Link>
          <Link
            to="/timeline"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            View timeline
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm"
        >
        {(
          [
            ["Due now", grouped.dueNow.length, "dueNow"],
            ["Due soon", grouped.dueSoon.length, "dueSoon"],
            ["Overdue", grouped.overdue.length, "overdue"],
            ["Not eligible", grouped.notEligible.length, "notEligible"],
          ] as const
        ).map(([label, count, status]) => (
          <div key={label} className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs text-neutral-500">{label}</p>
              <StatusDot status={status} />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{count}</p>
            <p className="mt-1 text-xs text-neutral-500">Simplified evaluation</p>
          </div>
        ))}
      </motion.div>

      {/* Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Action needed" subtitle="Prioritize overdue and due-now vaccines">
          <div className="space-y-3">
            {[...grouped.overdue, ...grouped.dueNow].length === 0 ? (
              <EmptyState text="No urgent items found for this profile." />
            ) : (
              [...grouped.overdue, ...grouped.dueNow].map((v) => (
                <div
                  key={v.key}
                  className="rounded-2xl border border-black/10 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusDot status={v.status} />
                        <p className="text-sm font-semibold">{v.name}</p>
                        <Pill>{statusLabel(v.status)}</Pill>
                      </div>
                      <p className="mt-2 text-xs text-neutral-500">
                        Due: {formatDue(v.dueDate)} • {v.reason}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openReminder(v, "SMS")}
                        className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                      >
                        SMS
                      </button>
                      <button
                        onClick={() => openReminder(v, "Email")}
                        className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                      >
                        Email
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Coming up" subtitle="Due soon within 30 days (simplified)">
          <div className="space-y-3">
            {grouped.dueSoon.length === 0 ? (
              <EmptyState text="Nothing due soon within 30 days." />
            ) : (
              grouped.dueSoon.map((v) => (
                <div key={v.key} className="rounded-2xl border border-black/10 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusDot status={v.status} />
                        <p className="text-sm font-semibold">{v.name}</p>
                        <Pill>{statusLabel(v.status)}</Pill>
                      </div>
                      <p className="mt-2 text-xs text-neutral-500">
                        Due: {formatDue(v.dueDate)} • {v.reason}
                      </p>
                    </div>

                    <button
                      onClick={() => openReminder(v, "In-app")}
                      className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      Notify
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card title="Not eligible" subtitle="Shown for transparency (simplified)">
        <div className="grid gap-3 sm:grid-cols-2">
          {grouped.notEligible.length === 0 ? (
            <EmptyState text="Nothing in this category." />
          ) : (
            grouped.notEligible.map((v) => (
              <div key={v.key} className="rounded-2xl border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2">
                  <StatusDot status={v.status} />
                  <p className="text-sm font-semibold">{v.name}</p>
                </div>
                <p className="mt-2 text-xs text-neutral-500">{v.reason}</p>
              </div>
            ))
          )}
        </div>

        <p className="mt-4 text-xs text-neutral-500">
          Prototype disclaimer: rules are simplified for the hackathon demo.
        </p>
      </Card>
    </div>
  );
}