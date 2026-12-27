import test from "node:test";
import assert from "node:assert/strict";
import { RIVER } from "../river/data/river.js";
import { River } from "../river/js/river.js";
import { Desk, planCode } from "../factory/js/plan.js";
const river = new River(RIVER), ALL = [1,2,3,4,5,6,7,8,9,10,11,12];
const plan = (litres_per_day, bod_mg_per_litre, months) => ({ litres_per_day, bod_mg_per_litre, months });

test("every fact in the record has a web source and a real value", () => {
  for (const r of RIVER.readings) { assert.match(r.source.url, /^https:/); assert.ok(r.oxygen >= 0 && r.oxygen < 20); assert.ok(r.month >= 1 && r.month <= 12); assert.ok(r.by); }
  for (const p of [...RIVER.standing, ...RIVER.undated, ...Object.values(RIVER.standards)]) assert.match(p.source.url, /^https:/);
});
test("the river objects when a reading shows too little oxygen", () => {
  const a = river.answer(plan(400000, 45, [3])); assert.equal(a.verdict, "object"); assert.equal(a.load_kg_oxygen_per_day, 18); assert.match(a.reasons[0].text, /0\.1 mg\/L.*Postogola bridge in 2022/); });
test("it says measure first instead of guessing", () => {
  const a = river.answer(plan(1000, 10, [7, 12])); assert.equal(a.verdict, "measure_first"); assert.match(a.reasons.map((r) => r.text).join(" "), /no dated reading for December/); });
test("it does not object to everything", () => {
  const a = river.answer(plan(1000, 10, [7])); assert.equal(a.verdict, "no_objection_on_oxygen"); assert.match(a.reasons.at(-1).text, /not a permit/); });
test("waste above the limit is refused even in the rains", () => assert.equal(river.answer(plan(1000, 51, [7])).verdict, "object"));
test("missing numbers are asked for, never filled in", () => {
  assert.equal(river.answer({ litres_per_day: 5, months: [3] }).field, "bod_mg_per_litre"); assert.equal(river.answer(plan(undefined, 4, [3])).field, "litres_per_day"); assert.equal(river.answer(plan(5, 4, [])).field, "months"); assert.equal(river.answer(plan(5, 4, [13])).ok, false); });
test("same plan, same answer number; other plan, other number", () => {
  const id = (p) => river.answer(p).answer_id; assert.equal(id(plan(9, 9, [3, 4])), id(plan("9", 9, [4, 3, 3]))); assert.notEqual(id(plan(9, 9, [3])), id(plan(9, 9, [4]))); });
test("the factory cannot file without the river", () => {
  const d = new Desk(); assert.equal(d.file(d.version).ok, false); assert.equal(d.attach({ answer_id: "made-up", verdict: "object" }).ok, false); });
test("an answer about another plan is refused, and a change drops the answer", () => {
  const d = new Desk(), other = river.answer(plan(1, 1, [7])); assert.match(d.attach(other).reason, /different plan/);
  const mine = river.answer(d.plan); assert.equal(mine.answer_id.split("-")[1], planCode(d.plan)); assert.equal(d.attach({ ...mine, summary: "x" }).ok, true);
  d.setPlan({ months: [7] }); assert.equal(d.answer, null); assert.equal(d.file(d.version).ok, false); });
test("an objection stays on the filed plan", () => {
  const d = new Desk(); d.attach({ ...river.answer(d.plan), summary: "no oxygen" }); assert.equal(d.file(d.version - 1).ok, false); assert.equal(d.file(d.version).filed.river_answer.verdict, "object"); });
test("all year is mostly unmeasured, and the site says so", () => assert.equal(river.recordFor().months_with_no_reading.length, 9));
test("a long reason is cut after a whole sentence", () => {
  const d = new Desk(); d.attach({ ...river.answer(d.plan), summary: "My water was measured at 0.1 mg/L. ".repeat(30) }); assert.ok(d.answer.summary.length <= 361); assert.match(d.answer.summary, /mg\/L\.$/); });
