// The factory's own rules. The river's answer must match the plan it is attached to.
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const RIVER_PAGE = "https://shanto070.github.io/nodi/river/";
const VERDICTS = { object: "The river objects", measure_first: "The river says: measure first", no_objection_on_oxygen: "No objection on oxygen" };

/** The same fingerprint the river puts in the middle of its answer_id. */
export function planCode({ litres_per_day, bod_mg_per_litre, months }) {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(`${Number(litres_per_day)}|${Number(bod_mg_per_litre)}|${[...months].map(Number).sort((a, b) => a - b).join(",")}`)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36).padStart(7, "0");
}

/** Cuts a long text after a whole sentence. */
const whole = (text, max) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max), end = Math.max(...[". ", "; "].map((e) => cut.lastIndexOf(e)));
  return end > 0 ? cut.slice(0, end) + "." : cut.slice(0, cut.lastIndexOf(" ")) + "…";
};

export class Desk {
  constructor() { this.plan = { litres_per_day: 400000, bod_mg_per_litre: 45, months: MONTHS.map((_, i) => i + 1) }; this.answer = null; this.filed = []; this.version = 1; }

  state() { return { plan: { ...this.plan, month_names: this.plan.months.map((m) => MONTHS[m - 1]) }, river_answer: this.answer, can_file: this.check().ok, why_not: this.check().reason || null, filed: this.filed, version: this.version, check_the_river_yourself: this.riverLink() }; }
  riverLink() { const p = this.plan; return `${RIVER_PAGE}#plan=${p.litres_per_day},${p.bod_mg_per_litre},${p.months.join(".")}`; }

  setPlan(next) {
    const p = { ...this.plan, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined)) };
    const months = [...new Set((p.months || []).map(Number))].filter((m) => m >= 1 && m <= 12).sort((a, b) => a - b);
    if (!(p.litres_per_day > 0 && p.litres_per_day <= 1e9)) return { ok: false, reason: "Litres a day must be more than 0 and at most 1,000,000,000." };
    if (!(p.bod_mg_per_litre >= 0 && p.bod_mg_per_litre <= 100000)) return { ok: false, reason: "BOD must be a number from a laboratory test, in mg per litre." };
    if (!months.length) return { ok: false, reason: "Choose at least one month." };
    this.plan = { litres_per_day: Number(p.litres_per_day), bod_mg_per_litre: Number(p.bod_mg_per_litre), months };
    this.answer = null; this.version += 1; // An answer belongs to one plan only.
    return { ok: true, ...this.state() };
  }

  attach({ answer_id, verdict, summary }) {
    const parts = /^([a-z0-9]+)-([a-z0-9]{7})-([a-z0-9]{7})$/.exec(String(answer_id || ""));
    if (!parts) return { ok: false, reason: "That is not an answer number from the river. Ask the river about this plan first." };
    if (parts[2] !== planCode(this.plan)) return { ok: false, reason: "That answer is about a different plan. Ask the river about the plan as it is now." };
    if (!VERDICTS[verdict]) return { ok: false, reason: "The verdict must be object, measure_first or no_objection_on_oxygen." };
    this.answer = { answer_id, verdict, says: VERDICTS[verdict], summary: whole(String(summary || ""), 360) }; this.version += 1;
    return { ok: true, ...this.state() };
  }

  check() {
    if (!this.answer) return { ok: false, reason: "The river has not been asked about this plan. Nothing can be filed without its answer." };
    return { ok: true };
  }

  file(expectedVersion) {
    const c = this.check(); if (!c.ok) return c;
    if (expectedVersion !== this.version) return { ok: false, reason: "The plan changed since you read it. Read it again." };
    const entry = { number: `DEMO-${String(this.filed.length + 1).padStart(3, "0")}`, plan: { ...this.plan }, river_answer: { ...this.answer } };
    this.filed.push(entry); this.answer = null; this.version += 1;
    return { ok: true, filed: entry, note: "Filed in this page's demo register, with the river's answer on top. No real office received anything." };
  }
}
