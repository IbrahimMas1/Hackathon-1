import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

type ReminderLog = {
  at: string; // ISO string
  channel: "SMS" | "Email" | "In-app";
  vaccine: string;
  status: "dueNow" | "dueSoon" | "overdue" | "notEligible";
  dueDate: string | null;
};

function StatusDot({ status }: { status: ReminderLog["status"] }) {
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

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

function emptyBox(text: string) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-10 text-center shadow-sm">
      <h2 className="text-xl font-semibold">No reminders yet</h2>
      <p className="mt-2 text-neutral-500">{text}</p>
      <div className="mt-6">
        <Link
          to="/dashboard"
          className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function Reminders() {
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [tab, setTab] = useState<"sent" | "all">("sent");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("qdoc_reminders") || "[]";
    try {
      const parsed = JSON.parse(raw);
      setLogs(Array.isArray(parsed) ? parsed : []);
    } catch {
      setLogs([]);
    }
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((r) => {
      if (tab === "sent") {
        // everything in this log is "sent" since we only write on send
      }
      if (!q) return true;
      return (
        r.vaccine.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      );
    });
  }, [logs, tab, query]);

  const counts = useMemo(() => {
    return {
      total: logs.length,
      overdue: logs.filter((l) => l.status === "overdue").length,
      dueSoon: logs.filter((l) => l.status === "dueSoon").length,
      dueNow: logs.filter((l) => l.status === "dueNow").length,
    };
  }, [logs]);

  function clearAll() {
    localStorage.setItem("qdoc_reminders", "[]");
    setLogs([]);
  }

  if (logs.length === 0) {
    return emptyBox("Send a reminder from the Dashboard to see it appear here.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-neutral-500">Reminders</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Inbox</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Logged reminders from the demo system (stored locally in your browser).
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={clearAll}
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Clear all
          </button>
          <Link
            to="/dashboard"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total sent", counts.total],
          ["Overdue", counts.overdue],
          ["Due soon", counts.dueSoon],
          ["Due now", counts.dueNow],
        ].map(([label, val]) => (
          <div key={label} className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
            <p className="text-xs text-neutral-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{val as number}</p>
            <p className="mt-1 text-xs text-neutral-500">Demo log</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-black/10 bg-white p-1 text-sm">
          <button
            onClick={() => setTab("sent")}
            className={[
              "rounded-full px-4 py-2 text-sm",
              tab === "sent" ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-black/5",
            ].join(" ")}
          >
            Sent
          </button>
          <button
            onClick={() => setTab("all")}
            className={[
              "rounded-full px-4 py-2 text-sm",
              tab === "all" ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-black/5",
            ].join(" ")}
          >
            All
          </button>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search vaccine, channel, status…"
          className="w-full max-w-md rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/20"
        />
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
        <div className="bg-neutral-50 px-5 py-3 text-xs text-neutral-500">
          Showing {filtered.length} of {logs.length}
        </div>

        <div className="divide-y divide-black/5">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">No results.</div>
          ) : (
            filtered.map((r, idx) => (
              <div key={idx} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusDot status={r.status} />
                      <p className="text-sm font-semibold">{r.vaccine}</p>
                      <Pill>{r.channel}</Pill>
                      <Pill>{r.status === "overdue" ? "Overdue" : r.status === "dueSoon" ? "Due soon" : r.status === "dueNow" ? "Due now" : "Not eligible"}</Pill>
                    </div>
                    <p className="mt-2 text-xs text-neutral-500">
                      Sent: {formatWhen(r.at)}
                      {r.dueDate ? ` • Due: ${r.dueDate}` : ""}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `Reminder (${r.channel}) — ${r.vaccine} — status: ${r.status}${r.dueDate ? ` — due: ${r.dueDate}` : ""} — sent: ${r.at}`
                      );
                    }}
                    className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <p className="text-xs text-neutral-500">
        Prototype note: this page reads reminder logs from localStorage (“qdoc_reminders”).
      </p>
    </div>
  );
}