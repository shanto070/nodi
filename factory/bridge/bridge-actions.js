// What other sites may read here: only what this made-up factory is.
export function registerActions(actions) {
  actions.register({ name: "about_factory", effect: "read", availability: "bridge", callerOrigins: ["*"], description: "Read what this made-up factory is and is not.", inputSchema: { type: "object", additionalProperties: false, properties: {} },
    execute: () => ({ name: "Kadam Dye Works", made_up: true, note: "A demonstration for the river's site. It holds no real permit and lets no water into any river." }) });
}
