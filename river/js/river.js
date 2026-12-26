// The river's own rules. No page, no network, no AI: numbers in, answer out.
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export class River {
  constructor(record) { this.record = record; }

  /** What is known about one month: its readings and the lowest of them. */
  month(number) {
    const readings = this.record.readings.filter((r) => r.month === number);
    const lowest = readings.length ? Math.min(...readings.map((r) => r.oxygen)) : null;
    const need = this.record.standards.oxygenMin.value;
    return { number, name: MONTHS[number - 1], readings, lowest, state: lowest === null ? "unknown" : lowest < need ? "starved" : "breathing" };
  }

  year() { return MONTHS.map((_, i) => this.month(i + 1)); }

  /**
   * Answer a plan to let waste water into the river.
   * plan: { litres_per_day, bod_mg_per_litre, months: [1..12] }
   * Returns { ok: false, reason } or the answer, with a reason and source per line.
   */
  answer(plan) {
    const litres = Number(plan?.litres_per_day), bod = Number(plan?.bod_mg_per_litre);
    const months = [...new Set((plan?.months || []).map(Number))].filter((m) => m >= 1 && m <= 12).sort((a, b) => a - b);
    if (!(litres > 0 && litres <= 1e9)) return { ok: false, reason: "Tell me how many litres a day, more than 0 and up to 1,000,000,000.", field: "litres_per_day" };
    if (!(bod >= 0 && bod <= 100000)) return { ok: false, reason: "Tell me the biochemical oxygen demand (BOD) of the waste water in mg per litre. A laboratory test gives it.", field: "bod_mg_per_litre" };
    if (!months.length) return { ok: false, reason: "Tell me in which months you would let it in.", field: "months" };
    const { standards } = this.record;
    const load = (litres * bod) / 1e6; // mg to kg
    const overLimit = bod > standards.effluentBod.value;
    const perMonth = months.map((number) => {
      const m = this.month(number);
      const says = m.state === "starved" ? "object" : m.state === "unknown" ? "measure_first" : overLimit ? "object" : "no_objection_on_oxygen";
      return { month: m.name, says, lowest_oxygen_mg_per_litre: m.lowest };
    });
    const objects = perMonth.filter((m) => m.says === "object"), unknown = perMonth.filter((m) => m.says === "measure_first");
    const verdict = overLimit || objects.length ? "object" : unknown.length ? "measure_first" : "no_objection_on_oxygen";
    const reasons = [];
    if (overLimit) reasons.push({ text: `Your waste water has a BOD of ${bod} mg/L. The 1997 limit was ${standards.effluentBod.value} mg/L.`, source: standards.effluentBod.source });
    const starved = months.map((n) => this.month(n)).filter((m) => m.state === "starved");
    for (const m of starved) {
      const r = m.readings.reduce((a, b) => (b.oxygen < a.oxygen ? b : a));
      reasons.push({ text: `In ${m.name} my water was measured at ${r.oxygen} mg/L of oxygen at ${r.place} in ${r.year}. Fish need ${standards.oxygenMin.value}. I have none to give.`, source: r.source });
    }
    if (unknown.length) reasons.push({ text: `My record has no dated reading for ${unknown.map((m) => m.month).join(", ")}. I will not guess. Measure first.`, source: null });
    if (verdict === "no_objection_on_oxygen") reasons.push({ text: "On oxygen, my record gives no reason to object in these months. This is not a permit, and I have no readings here for dyes, metals or salt.", source: null });
    return {
      ok: true, river: this.record.name, verdict, load_kg_oxygen_per_day: Math.round(load * 100) / 100, per_month: perMonth, reasons,
      answer_id: River.id({ litres, bod, months }, verdict, this.record),
      limits: "This looks only at dissolved oxygen and BOD, from published readings. It is not legal advice or a permit.",
    };
  }

  /** Same plan and same record give the same id, so anyone can check an answer. */
  static id({ litres, bod, months }, verdict, record) {
    return `${record.id}-${River.planCode({ litres, bod, months })}-${River.hash(JSON.stringify([verdict, record.readings.map((r) => [r.year, r.month, r.place, r.oxygen]), record.standards.oxygenMin.value, record.standards.effluentBod.value]))}`;
  }

  /** The part of the id that depends on the plan alone. The factory site makes the same code. */
  static planCode({ litres, bod, months }) { return River.hash(`${Number(litres)}|${Number(bod)}|${[...months].map(Number).sort((a, b) => a - b).join(",")}`); }

  static hash(text) { // FNV-1a, 32 bit. A fingerprint, not a signature.
    let h = 0x811c9dc5;
    for (const c of new TextEncoder().encode(text)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36).padStart(7, "0");
  }

  recordFor(months) {
    const wanted = months?.length ? months.map(Number) : null;
    const { readings, undated, standards, checked } = this.record;
    return {
      river: this.record.name, what: "Dissolved oxygen in mg/L", readings: readings.filter((r) => !wanted || wanted.includes(r.month)).map((r) => ({ ...r, month: MONTHS[r.month - 1], source: r.source.url })),
      months_with_no_reading: this.year().filter((m) => m.state === "unknown" && (!wanted || wanted.includes(m.number))).map((m) => m.name),
      undated: undated.map((u) => ({ text: u.text, source: u.source.url })),
      least_oxygen_for_fish: { value: standards.oxygenMin.value, unit: "mg/L", source: standards.oxygenMin.source.url }, sources_checked_on: checked,
    };
  }

  standing() {
    return { river: this.record.name, guardian: this.record.guardian, points: this.record.standing.map((p) => ({ when: p.when, status: p.status, text: p.text, source: p.source.url })), note: "Status 'disputed' or 'reported' means it is not settled here. This is not legal advice." };
  }
}
