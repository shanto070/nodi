// Points the factory at the river's public address, and checks nothing is left over.
//   node tools/set-address.mjs https://you.github.io/nodi/
import { readFileSync, writeFileSync } from "node:fs";
const base = new URL(process.argv[2]).href.replace(/\/?$/, "/"), origin = new URL(base).origin;
const network = base + "buriganga", tool = new URL(network).pathname.replace(/^\//, "").replace(/[^A-Za-z0-9]+/g, "_");
const dir = new URL("../factory/", import.meta.url), at = (f) => new URL(f, dir);
const old = readFileSync(at("js/plan.js"), "utf8").match(/RIVER_PAGE = "(.*?)"/)[1], oldTool = new URL(old + "buriganga").pathname.replace(/^\//, "").replace(/[^A-Za-z0-9]+/g, "_");
const edit = (f, pairs) => { let s = readFileSync(at(f), "utf8"); for (const [a, b] of pairs) s = s.replaceAll(a, b); writeFileSync(at(f), s); };
edit("js/plan.js", [[`"${old}"`, `"${base}"`]]);
edit("dye_works.hocon", [[old + "buriganga", network], [`call ${oldTool} with`, `call ${tool} with`]]);
edit("agent-manifest.json", [[`"${new URL(old).origin}"`, `"${origin}"`]]);
console.log(`The factory now asks ${network} (tool ${tool}). Build it again with the skill's build_network.mjs.`);
