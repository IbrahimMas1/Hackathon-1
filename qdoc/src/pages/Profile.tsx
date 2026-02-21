import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import type { Profile as ProfileType } from "../lib/evaluate";

type RiskKey =
  | "pregnant"
  | "immunocompromised"
  | "chronic"
  | "healthcareWorker"
  | "smoker"
  | "travel";

const VACCINE_OPTIONS = [
  "Tdap",
  "Influenza",
  "COVID-19",
  "HPV",
  "Hep B",
  "Men-C-ACYW",
  "Pneu-C-20",
  "MMR",
  "Varicella",
];

const RISK_OPTIONS: { key: RiskKey; label: string }[] = [
  { key: "pregnant", label: "Pregnant" },
  { key: "immunocompromised", label: "Immunocompromised" },
  { key: "chronic", label: "Chronic condition" },
  { key: "healthcareWorker", label: "Healthcare worker" },
  { key: "smoker", label: "Smoker" },
  { key: "travel", label: "Travel planned" },
];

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
    <section className="q-surface p-6">
      <div>
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 text-xs q-muted-2">{subtitle}</p>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function Profile() {
  const nav = useNavigate();

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState<"unspecified" | "male" | "female">("unspecified");


  const [risks, setRisks] = useState<Record<RiskKey, boolean>>({
    pregnant: false,
    immunocompromised: false,
    chronic: false,
    healthcareWorker: false,
    smoker: false,
    travel: false,
  });

  const [history, setHistory] = useState<{ vaccine: string; date: string }[]>([]);

  const age = useMemo(() => {
    if (!dob) return null;
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    return a;
  }, [dob]);

  function toggleRisk(key: RiskKey) {
    setRisks((r) => ({ ...r, [key]: !r[key] }));
  }

  function addDose() {
    setHistory((h) => [
      { vaccine: "Tdap", date: new Date().toISOString().slice(0, 10) },
      ...h,
    ]);
  }

  function updateDose(i: number, patch: Partial<{ vaccine: string; date: string }>) {
    setHistory((h) => h.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }

  function removeDose(i: number) {
    setHistory((h) => h.filter((_, idx) => idx !== i));
  }

  function loadDemo() {
    setFullName("Demo Patient");
    setDob("1959-06-14");
    setSex("male");
    setRisks({
      pregnant: false,
      immunocompromised: false,
      chronic: true,
      healthcareWorker: false,
      smoker: false,
      travel: false,
    });
    setHistory([
      { vaccine: "Tdap", date: "2011-02-10" },
      { vaccine: "Influenza", date: "2024-10-15" },
      { vaccine: "COVID-19", date: "2023-11-20" },
    ]);
  }

  function submit() {
    const payload: ProfileType = {
      fullName,
      dob,
      sex,
      gestWeeks: "",
      risks,
      history,
    };

    localStorage.setItem("qdoc_profile", JSON.stringify(payload));
    nav("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs q-muted-2">Patient Profile</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Eligibility input
          </h1>
          <p className="mt-2 max-w-2xl text-sm q-muted">
            Enter patient details and vaccination history.
          </p>
        </div>

        <div className="flex gap-2">
          <button onClick={loadDemo} className="q-btn">
            Load demo
          </button>
          <button onClick={submit} className="q-btn-primary">
            Generate timeline
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Patient details"
          subtitle="Used for age-based eligibility"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              className="q-input"
            />

            <div>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="q-input"
              />
              {age !== null && (
                <p className="mt-1 text-xs q-muted-2">Age: {age}</p>
              )}
            </div>

            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as any)}
              className="q-input"
            >
              <option value="unspecified">Unspecified</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </Card>

        <Card
          title="Risk factors"
          subtitle="Toggle any that apply"
        >
          <div className="flex flex-wrap gap-2">
            {RISK_OPTIONS.map((r) => (
              <button
                key={r.key}
                onClick={() => toggleRisk(r.key)}
                className={[
                  "rounded-full px-3 py-1.5 text-xs transition border",
                  risks[r.key]
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-black"
                    : "border-black/10 dark:border-white/10",
                ].join(" ")}
              >
                {r.label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card
        title="Vaccination history"
        subtitle="Add known doses"
      >
        <div className="flex justify-between mb-4">
          <span className="text-sm q-muted">
            {history.length} records
          </span>
          <button onClick={addDose} className="q-btn">
            Add dose
          </button>
        </div>

        {history.length === 0 ? (
          <div className="q-surface-soft p-6 text-center q-muted-2">
            No vaccination records yet.
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((row, i) => (
              <div key={i} className="q-surface-soft p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={row.vaccine}
                    onChange={(e) =>
                      updateDose(i, { vaccine: e.target.value })
                    }
                    className="q-input"
                  >
                    {VACCINE_OPTIONS.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) =>
                      updateDose(i, { date: e.target.value })
                    }
                    className="q-input"
                  />

                  <button
                    onClick={() => removeDose(i)}
                    className="q-btn"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6">
          <Link to="/" className="text-sm q-muted-2 hover:underline">
            Back to overview
          </Link>
        </div>
      </Card>
    </div>
  );
}