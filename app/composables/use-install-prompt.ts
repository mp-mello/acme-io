interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred_prompt: BeforeInstallPromptEvent | null = null;
let listening = false;

const can_install = ref(false);
const installed = ref(false);

function listen() {
  if (!import.meta.client || listening) return;
  listening = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred_prompt = event as BeforeInstallPromptEvent;
    can_install.value = true;
  });

  window.addEventListener("appinstalled", () => {
    deferred_prompt = null;
    can_install.value = false;
    installed.value = true;
  });
}

export function useInstallPrompt() {
  listen();

  async function install(): Promise<boolean> {
    if (!deferred_prompt) return false;
    await deferred_prompt.prompt();
    const choice = await deferred_prompt.userChoice;
    if (choice.outcome === "accepted") {
      deferred_prompt = null;
      can_install.value = false;
    }
    return true;
  }

  return { can_install, installed, install };
}
