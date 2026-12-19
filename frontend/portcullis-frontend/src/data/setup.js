// First-run state of this instance. false means no account exists yet, so every page goes to /setup.
// api.completeSetup() sets it to true. Like the rest of the fake data, it resets when the page reloads.
export const setup = { setupComplete: false }
