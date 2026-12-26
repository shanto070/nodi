import { Desk, MONTHS, planCode } from "./plan.js";
const $ = (s) => document.querySelector(s);
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };

export class App {
  static page = null;
  constructor() { this.desk = new Desk(); if (typeof document !== "undefined" && $("#plan")) this.mount(); }
  getState() { return this.desk.state(); }
  setPlan(p) { return this.done(this.desk.setPlan(p)); }
  attachAnswer(a) { return this.done(this.desk.attach(a)); }
  checkFile(version) { const c = this.desk.check(); if (!c.ok) return c; return version === this.desk.version ? { ok: true, plan: this.desk.state().plan, answer: this.desk.answer } : { ok: false, reason: "The plan changed since you read it. Read it again." }; }
  filePlan({ expectedVersion }) { return this.done(this.desk.file(expectedVersion)); }
  done(r) { if (typeof document !== "undefined" && $("#plan")) { this.draw(); $("#msg").textContent = r.ok ? "" : r.reason; } return r; }

  mount() {
    $("#months").append(...MONTHS.map((m, i) => el("label", {}, el("input", { type: "checkbox", name: "month", value: String(i + 1) }), m.slice(0, 3))));
    $("#plan").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target; this.setPlan({ litres_per_day: Number(f.litres.value), bod_mg_per_litre: Number(f.bod.value), months: [...f.querySelectorAll("[name=month]:checked")].map((b) => Number(b.value)) }); });
    $("#file").addEventListener("click", () => { const s = this.getState(); if (confirm(`File this plan in the demo register, with "${s.river_answer.says}" on top?`)) this.filePlan({ expectedVersion: s.version }); });
    this.draw();
  }

  draw() {
    const s = this.getState(), f = $("#plan");
    f.litres.value = s.plan.litres_per_day; f.bod.value = s.plan.bod_mg_per_litre;
    f.querySelectorAll("[name=month]").forEach((b) => { b.checked = s.plan.months.includes(Number(b.value)); });
    // A plan that is already filed keeps the river's answer on show until the plan changes.
    const last = s.filed.at(-1), kept = !s.river_answer && last && planCode(last.plan) === planCode(s.plan) ? last : null;
    const a = s.river_answer || kept?.river_answer, box = $("#stamp"); box.className = a ? a.verdict : "none";
    box.replaceChildren(el("strong", { textContent: a ? a.says : "The river has not been asked" }), el("p", { textContent: a ? (kept ? `On top of filed plan ${kept.number}. ` : "") + a.summary : "This desk refuses to file a plan until the river has answered it." }), ...(a ? [el("p", { className: "id", textContent: `Answer ${a.answer_id}, as the assistant reported it.` })] : []), el("a", { href: s.check_the_river_yourself, target: "_blank", rel: "noopener", textContent: a ? "Check it on the river's own page" : "Ask on the river's own page, without AI" }));
    $("#file").disabled = !s.can_file;
    $("#filed").replaceChildren(...(s.filed.length ? s.filed.map((x) => el("li", {}, el("b", { textContent: `${x.number}: ${x.river_answer.says}` }), ` ${x.plan.litres_per_day.toLocaleString("en")} litres a day, BOD ${x.plan.bod_mg_per_litre}, ${x.plan.months.length} months.`)) : [el("li", { textContent: "Nothing filed yet." })]));
  }
}
App.page = new App();
