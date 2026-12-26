// Registers the river's operations with the agent runtime on its own page.
import { App } from "./js/app.js";
import { READS, CHECK } from "./js/action-list.js";

export function registerActions(actions) {
  for (const read of READS) actions.register({ ...read, effect: "read" });
  actions.register({ ...CHECK, description: `${CHECK.description} The answer also appears on the page.`, effect: "write", execute: (plan) => App.page.askPlan(plan) });
  actions.register({
    name: "draft_letter", effect: "write",
    description: "Draft a letter to the river's guardian about the last plan checked on this page. Call it only when the visitor asks. It appears on the page and is not sent.",
    inputSchema: { type: "object", additionalProperties: false, properties: {} }, execute: () => App.page.writeNotice(),
  });
}
