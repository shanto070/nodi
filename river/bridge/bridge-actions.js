// What other websites' agents may ask the river. Reads only, open to every site,
// because they return exactly what the public page shows.
import { READS, CHECK, checkAlone } from "../js/action-list.js";

export function registerActions(actions) {
  for (const read of [...READS, { ...CHECK, execute: checkAlone }]) actions.register({ ...read, effect: "read", availability: "bridge", callerOrigins: ["*"] });
}
