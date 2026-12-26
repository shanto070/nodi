import { RIVER } from "../data/river.js";
import { River, MONTHS } from "./river.js";

const $ = (s, root = document) => root.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
const link = (source) => (source ? el("a", { href: source.url, textContent: "Source", target: "_blank", rel: "noopener", title: source.title }) : null);
const VERDICT = { object: "I object.", measure_first: "Measure me first.", no_objection_on_oxygen: "On oxygen, no objection." };

export class App {
  static page = null;

  constructor() {
    this.river = new River(RIVER);
    this.selected = 3; this.answer = null; this.notices = []; this.version = 0;
    if (typeof document !== "undefined" && $("#months")) this.mount();
  }

  mount() {
    this.drawMonths(); this.drawRecord(); this.drawStanding(); this.showMonth(this.selected);
    const boxes = $("#plan-months");
    boxes.append(...MONTHS.map((m, i) => el("label", {}, el("input", { type: "checkbox", name: "month", value: String(i + 1) }), m.slice(0, 3))));
    $("#plan").addEventListener("submit", (e) => { e.preventDefault(); this.askPlan(this.readForm()); $("#answer").scrollIntoView({ block: "nearest" }); });
    $("#all-year").addEventListener("click", () => { boxes.querySelectorAll("input").forEach((b) => { b.checked = true; }); });
    // Another site can link to a plan: #plan=litres,bod,1.2.3
    const fromLink = () => {
      const m = location.hash.match(/^#plan=([\d.]+),([\d.]+),([\d.]+)$/); if (!m) return;
      this.askPlan({ litres_per_day: Number(m[1]), bod_mg_per_litre: Number(m[2]), months: m[3].split(".").map(Number) });
      requestAnimationFrame(() => $("#answer").scrollIntoView({ block: "center" }));
    };
    addEventListener("hashchange", fromLink); fromLink();
  }

  readForm() {
    const f = $("#plan"), num = (n) => (f[n].value.trim() === "" ? NaN : Number(f[n].value));
    return { litres_per_day: num("litres"), bod_mg_per_litre: num("bod"), months: [...f.querySelectorAll("[name=month]:checked")].map((b) => Number(b.value)) };
  }

  /** One method for the form, the link and the assistant. */
  askPlan(plan) {
    const answer = this.river.answer(plan);
    if (answer.ok) { this.answer = answer; this.plan = plan; this.version += 1; }
    if (typeof document !== "undefined" && $("#answer")) this.drawAnswer(answer, plan);
    return answer.ok ? { ...answer, reasons: answer.reasons.map((r) => ({ text: r.text, source: r.source?.url || null })), link: `${location.origin}${location.pathname}#plan=${plan.litres_per_day},${plan.bod_mg_per_litre},${plan.months.join(".")}` } : answer;
  }

  drawAnswer(answer, plan) {
    const box = $("#answer"); box.hidden = false; box.className = `answer ${answer.ok ? answer.verdict : "missing"}`;
    if (!answer.ok) { box.replaceChildren(el("p", { className: "say", textContent: answer.reason })); return; }
    const f = $("#plan"); f.litres.value = plan.litres_per_day; f.bod.value = plan.bod_mg_per_litre;
    f.querySelectorAll("[name=month]").forEach((b) => { b.checked = plan.months.map(Number).includes(Number(b.value)); });
    const first = answer.per_month.find((m) => m.says === answer.verdict); if (first) this.showMonth(MONTHS.indexOf(first.month) + 1);
    box.replaceChildren(
      el("p", { className: "say", textContent: VERDICT[answer.verdict] }),
      el("ul", {}, ...answer.reasons.map((r) => el("li", {}, `${r.text} `, link(r.source)))),
      el("p", {}, `Breaking down this waste would use up about ${answer.load_kg_oxygen_per_day.toLocaleString("en")} kg of my oxygen a day.`),
      el("p", { className: "fine", textContent: `${answer.limits} Answer ${answer.answer_id}.` }),
      el("button", { type: "button", textContent: "Write this to my guardian", onclick: () => this.writeNotice() }),
    );
  }

  /** Drafts a letter on the page. Nothing is sent. */
  writeNotice() {
    if (!this.answer) return { ok: false, reason: "Ask me about a plan first. The letter is about my answer." };
    const a = this.answer, p = this.plan;
    const text = `To: ${RIVER.guardian}\nSubject: A plan to let waste water into the ${RIVER.name}\n\nThe published record of the ${RIVER.name} was checked against this plan:\n- ${Number(p.litres_per_day).toLocaleString("en")} litres a day, BOD ${p.bod_mg_per_litre} mg/L\n- Months: ${a.per_month.map((m) => m.month).join(", ")}\n\nAnswer: ${VERDICT[a.verdict]}\n${a.reasons.map((r) => `- ${r.text}${r.source ? `\n  ${r.source.url}` : ""}`).join("\n")}\n\n${a.limits}\nAnswer number: ${a.answer_id}\n\nName and contact of the person sending this:\n`;
    this.letter = text;
    if (typeof document !== "undefined" && $("#letter")) {
      $("#letter-box").hidden = false; $("#letter").value = text; $("#letter-box").scrollIntoView({ block: "nearest" });
    }
    return { ok: true, letter: text, note: "A draft on this page. It was not sent. The visitor adds their name, checks it and sends it." };
  }

  drawMonths() {
    $("#months").append(...this.river.year().map((m) => {
      const label = m.lowest === null ? "no dated reading in this record" : `lowest reading ${m.lowest} milligrams of oxygen per litre`;
      const b = el("button", { type: "button", className: m.state, onclick: () => this.showMonth(m.number) }, el("span", { textContent: m.name.slice(0, 3) }), el("i"));
      b.setAttribute("aria-label", `${m.name}: ${label}`); return b;
    }));
  }

  showMonth(number) {
    this.selected = number; const m = this.river.month(number);
    [...$("#months").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i + 1 === number)));
    document.documentElement.dataset.water = m.state;
    $("#o2").textContent = m.lowest === null ? "?" : String(m.lowest);
    $("#o2-unit").hidden = m.lowest === null;
    const r = m.readings.length ? m.readings.reduce((a, b) => (b.oxygen < a.oxygen ? b : a)) : null;
    $("#o2-text").replaceChildren(...(r
      ? [`${m.name}. Lowest oxygen in my record, at ${r.place}, ${r.year}. Fish need ${RIVER.standards.oxygenMin.value}. `, link(r.source)]
      : [`${m.name}. My record here has no dated reading for this month, so I cannot tell you if anything could breathe.`]));
  }

  drawRecord() {
    $("#readings").append(...RIVER.readings.map((r) => el("tr", {}, el("td", { textContent: `${MONTHS[r.month - 1]} ${r.year}` }), el("td", { textContent: r.place }), el("td", { className: "n", textContent: r.oxygen }), el("td", {}, `${r.by}. ${r.note ? `${r.note} ` : ""}`, link(r.source)))));
    $("#undated").append(...RIVER.undated.map((u) => el("p", {}, `${u.text} `, link(u.source))));
  }

  drawStanding() { $("#points").append(...RIVER.standing.map((p) => el("li", { className: p.status }, el("b", { textContent: p.when }), el("span", {}, `${p.text} `, link(p.source)), el("em", { textContent: { decided: "Decided", changed: "Changed on appeal", reported: "Reported", disputed: "Not clear" }[p.status] })))); }
}
App.page = new App();
