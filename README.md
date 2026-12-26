# Nodi: ask the river first

In 2019 Bangladesh's High Court declared every river in the country a legal person. A person can be asked. A river has nobody at the desk.

**Nodi** ("river" in Bangla) gives the Buriganga, the river of Dhaka, its own open agentic website. People and other sites' agents ask it before they let waste water in. It answers only from published measurements and the court record, and says so when the record is empty.

There are two sites, on two origins:

| Site | What it is |
| --- | --- |
| `river/` | The Buriganga. Three agents: `river_voice`, `water_clerk` and `law_clerk`. Any site may ask it. |
| `factory/` | Kadam Dye Works, a made-up dye factory. Its desk refuses to file a waste water plan until the river has answered that exact plan. An objection stays on top of the filed plan. |

## What happens

1. The factory's agent asks the visitor, then the river: "Plan: 400000 litres a day, BOD 45 mg/L, months 1-12. Do you object?"
2. The river's agents load into the visitor's browser and run there. They call `check_plan` on the river's own site.
3. Fixed rules, not a model, give the verdict: `object`, `measure_first` or `no_objection_on_oxygen`, with a source for each reading and an answer number.
4. The factory's desk checks that the answer number belongs to this plan. A changed plan needs a new answer.
5. Anyone can open the same plan on the river's page, with no AI and no key, and get the same answer number.

## What it will not do

- **Invent.** Nine months of the year have no dated reading in this record. For those the river says "measure me first".
- **Object to everything.** In July the record shows enough oxygen, and a small, clean plan gets no objection on oxygen.
- **Pretend.** The site says that a river cannot type. The agents may not claim feelings or wishes.
- **Overstate the law.** What was decided, changed on appeal, reported by others or still unclear is labelled as such. This is not legal advice.
- **Send anything.** Letters are drafts, and the factory's register lives on its page.

A live flow model was tried for the river and left out: the global model gave almost no water in the Buriganga, which is wrong.

The answer number is a fingerprint, not a signature. It shows which plan and which record an answer belongs to. It does not prove who sent it, which is why the desk links to the river's own page.

## Give your river a voice

    node tools/new-river.mjs whanganui "Whanganui" ../whanganui

This copies the site without the Buriganga's facts. Fill in one file, `data/river.js`: readings with month, place, measurer and source, the standards that apply, and the court record. Read the page's words once, then build. A reading without a source does not go in.

## Run it

Get the challenge's repository, [agentic-web](https://github.com/cognizant-ai-labs/agentic-web), next to this folder. Node.js 22 or newer.

    node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs river --port 8080 --open-as 127.0.0.1
    node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs factory --port 8081 --open-as localhost
    node --test test/nodi.test.mjs

After a change to a `.hocon` file, run the skill's `build_network.mjs`. To publish, put `river/` on one host and `factory/` on another, and run `node tools/set-address.mjs <the river's address>` first.

## Sources and credits

Every reading and legal point links to its source on the page; they are all in `river/data/river.js`. The browser runtime is from the challenge's agentify-website skill, unchanged, under its own license in `runtime/`. Typeface: Anek Bangla by Ek Type, SIL Open Font License. Built with the help of Claude, an AI assistant. MIT license.
