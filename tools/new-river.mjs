// Starts a site for another river. It copies the river's folder, without its facts.
//   node tools/new-river.mjs whanganui "Whanganui" ../whanganui
import { cpSync, existsSync, readFileSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
const [, , id, name, out] = process.argv;
if (!/^[a-z][a-z0-9_]*$/.test(id || "") || !name || !out) { console.error('Use: node tools/new-river.mjs <id, a-z> "<Name>" <new folder>'); process.exit(1); }
if (existsSync(out)) { console.error(`${out} already exists.`); process.exit(1); }
cpSync(new URL("../river", import.meta.url).pathname, out, { recursive: true });
renameSync(join(out, "buriganga.hocon"), join(out, `${id}.hocon`));
for (const f of ["buriganga.network.json", "agent-mcp.json", ".well-known", "bridge/action-bridge.html", "bridge/agent-manifest.json"]) rmSync(join(out, f), { recursive: true, force: true });
for (const f of [`${id}.hocon`, "agent-manifest.json", "links.json", "site.js", "index.html"]) {
  const p = join(out, f); writeFileSync(p, readFileSync(p, "utf8").replaceAll("buriganga", id).replaceAll("Buriganga", name));
}
writeFileSync(join(out, "data/river.js"), `// The ${name}'s own facts. A reading without a source does not go in.
const S = { example: { title: "TODO: title, publisher, date", url: "https://TODO" } };
export const RIVER = {
  id: "${id}", name: "${name}", nameLocal: "", localLang: "", place: "TODO", checked: "TODO: date you checked the sources", guardian: "TODO: who may act for the river",
  readings: [ /* { year: 2024, month: 3, place: "", oxygen: 0, by: "", source: S.example } */ ],
  undated: [],
  standards: {
    oxygenMin: { value: NaN, unit: "mg/L", meaning: "TODO", source: S.example },
    bodMax: { value: NaN, unit: "mg/L", meaning: "TODO", source: S.example },
    effluentBod: { value: NaN, unit: "mg/L", meaning: "TODO", source: S.example },
  },
  standing: [ /* { when: "", status: "decided", text: "", source: S.example } */ ],
};
`);
console.log(`Made ${out}. Next: fill in data/river.js, read index.html and ${id}.hocon for words about Dhaka, then build with the agentify-website skill's build_network.mjs.`);
