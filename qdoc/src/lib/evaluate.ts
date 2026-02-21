export type Profile = {
  fullName: string;
  dob: string;
  sex: "unspecified" | "male" | "female";
  gestWeeks: number | "";
  risks: Record<string, boolean>;
  history: { vaccine: string; date: string }[];
};

export type Status = "dueNow" | "dueSoon" | "overdue" | "notEligible";

export type VaccineItem = {
  key: string;
  name: string;
  status: Status;
  dueDate?: string; // YYYY-MM-DD
  reason: string;
};

function daysBetween(a: Date, b: Date) {
  const ms = 24 * 60 * 60 * 1000;
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((db - da) / ms);
}

function parseDate(ymd?: string) {
  if (!ymd) return null;
  const d = new Date(ymd);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function calcAge(dob: string) {
  const d = parseDate(dob);
  if (!d) return null;
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}

function latestDose(history: Profile["history"], vaccineName: string) {
  const matches = history
    .filter((h) => h.vaccine === vaccineName && !!h.date)
    .map((h) => h.date)
    .sort()
    .reverse();
  return matches[0] ?? null;
}

export function evaluate(profile: Profile): VaccineItem[] {
  const today = new Date();
  const age = profile.dob ? calcAge(profile.dob) : null;
  const withinDays = 30;

  const items: VaccineItem[] = [];

  // Tdap: every 10 years (simplified)
  {
    const last = latestDose(profile.history, "Tdap");
    if (!last) {
      items.push({
        key: "tdap",
        name: "Tdap booster",
        status: "dueNow",
        reason: "No Tdap on record (simplified rule)",
      });
    } else {
      const lastD = parseDate(last)!;
      const due = new Date(lastD);
      due.setFullYear(due.getFullYear() + 10);

      const diff = daysBetween(today, due);
      const status: Status =
        diff < 0 ? "overdue" : diff <= withinDays ? "dueSoon" : "notEligible";

      items.push({
        key: "tdap",
        name: "Tdap booster",
        status,
        dueDate: due.toISOString().slice(0, 10),
        reason: "Recommended every 10 years (simplified)",
      });
    }
  }

  // Influenza: yearly (simplified)
  {
    const last = latestDose(profile.history, "Influenza");
    if (!last) {
      items.push({
        key: "flu",
        name: "Influenza (annual)",
        status: "dueNow",
        reason: "No flu shot on record (simplified)",
      });
    } else {
      const lastD = parseDate(last)!;
      const due = new Date(lastD);
      due.setDate(due.getDate() + 365);

      const diff = daysBetween(today, due);
      const status: Status =
        diff < 0 ? "overdue" : diff <= withinDays ? "dueSoon" : "notEligible";

      items.push({
        key: "flu",
        name: "Influenza (annual)",
        status,
        dueDate: due.toISOString().slice(0, 10),
        reason: "Recommended yearly (simplified)",
      });
    }
  }

  // Pneu-C-20: age 65 lifetime (simplified)
  {
    if (age === null) {
      items.push({
        key: "pneu",
        name: "Pneu-C-20",
        status: "notEligible",
        reason: "Enter DOB to evaluate age-based vaccines",
      });
    } else {
      const had = !!latestDose(profile.history, "Pneu-C-20");
      if (had) {
        items.push({
          key: "pneu",
          name: "Pneu-C-20",
          status: "notEligible",
          reason: "Already received (simplified lifetime dose)",
        });
      } else if (age >= 65) {
        items.push({
          key: "pneu",
          name: "Pneu-C-20",
          status: "dueNow",
          reason: "Age ≥ 65 (simplified)",
        });
      } else {
        items.push({
          key: "pneu",
          name: "Pneu-C-20",
          status: "notEligible",
          reason: "Recommended at age 65 (simplified)",
        });
      }
    }
  }

  // Grade 6 proxy = age 11–12 (simplified)
  const grade6Min = 11;
  const grade6Max = 12;

  for (const v of ["HPV", "Hep B"] as const) {
    const had = !!latestDose(profile.history, v);
    if (had) {
      items.push({
        key: v.toLowerCase().replace(" ", "-"),
        name: v,
        status: "notEligible",
        reason: "Already received (simplified)",
      });
      continue;
    }
    if (age === null) {
      items.push({
        key: v.toLowerCase().replace(" ", "-"),
        name: v,
        status: "notEligible",
        reason: "Enter DOB to evaluate age-based vaccines",
      });
      continue;
    }
    if (age >= grade6Min && age <= grade6Max) {
      items.push({
        key: v.toLowerCase().replace(" ", "-"),
        name: v,
        status: "dueNow",
        reason: "Age approximates Grade 6 (simplified)",
      });
    } else {
      items.push({
        key: v.toLowerCase().replace(" ", "-"),
        name: v,
        status: "notEligible",
        reason: "Grade 6 schedule (simplified age proxy)",
      });
    }
  }

  // Men-C-ACYW: simplified
  {
    const had = !!latestDose(profile.history, "Men-C-ACYW");
    if (had) {
      items.push({
        key: "men-c-acyw",
        name: "Men-C-ACYW",
        status: "notEligible",
        reason: "Already received (simplified)",
      });
    } else if (age !== null && age >= grade6Min && age <= grade6Max) {
      items.push({
        key: "men-c-acyw",
        name: "Men-C-ACYW",
        status: "dueNow",
        reason: "Grade 6 schedule (simplified age proxy)",
      });
    } else {
      items.push({
        key: "men-c-acyw",
        name: "Men-C-ACYW",
        status: "notEligible",
        reason: "Routine schedule timing (simplified)",
      });
    }
  }

  return items;
}