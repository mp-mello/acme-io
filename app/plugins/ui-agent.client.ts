import { createAgent, registerTools } from "@ui-sdk/vue/agent";

// The bridge lets an agent read every named control and fill fields. Steps on a
// control marked with data-agent-confirm (form submissions, chat sends) are
// refused, so a person always performs those themselves.
export default defineNuxtPlugin(() => {
  const agent = createAgent({
    allow: (step) => !step.confirm,
  });

  const unregister_tools = registerTools(agent, { allow: (step) => !step.confirm });

  if (import.meta.dev) {
    Object.assign(window, { mello_agent: agent });
  }

  if (import.meta.hot) {
    import.meta.hot.dispose(unregister_tools);
  }

  return {
    provide: {
      agent,
    },
  };
});
