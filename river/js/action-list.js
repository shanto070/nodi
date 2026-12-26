// The river's reads, described once for its own page and for other sites.
import { RIVER } from "../data/river.js";
import { River } from "./river.js";

const N = RIVER.name, river = new River(RIVER);
const months = { type: "array", minItems: 1, maxItems: 12, items: { type: "integer", minimum: 1, maximum: 12 } };
export const PLAN = {
  type: "object", additionalProperties: false, required: ["litres_per_day", "bod_mg_per_litre", "months"],
  properties: {
    litres_per_day: { type: "number", description: "Litres of waste water a day. 1 cubic metre is 1000 litres." },
    bod_mg_per_litre: { type: "number", description: "Biochemical oxygen demand of the waste water, mg per litre, from the asker. Never estimate it." },
    months: { ...months, description: "Months of the discharge, 1 for January to 12. All year is all twelve." },
  },
};
const plain = (a) => (a.ok ? { ...a, reasons: a.reasons.map((r) => ({ text: r.text, source: r.source?.url || null })) } : a);

export const READS = [
  { name: "read_water_record", description: `Read the ${N}'s published oxygen readings with place, date, measurer and source, and the months with no reading. Call it before saying anything about the water.`,
    inputSchema: { type: "object", additionalProperties: false, properties: { months: { ...months, description: "Only these months. Leave out for all." } } },
    execute: (a) => river.recordFor(a?.months) },
  { name: "read_legal_standing", description: `Read what courts decided about the ${N} as a legal person, what changed on appeal, what is not clear, and who its guardian is, with sources. Call it before saying anything about law or rights.`,
    inputSchema: { type: "object", additionalProperties: false, properties: {} }, execute: () => river.standing() },
];
export const CHECK = { name: "check_plan", description: `Ask the ${N} about a plan to let waste water in. Fixed rules compare it with the published record and give the verdict (object, measure_first or no_objection_on_oxygen), the reasons with sources, and an answer_id. Never give a verdict without it.`, inputSchema: PLAN };
export const checkAlone = (a) => plain(river.answer(a));
