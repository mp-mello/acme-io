import { MelloAnalytics } from "@mello-sdk/analytics";
import {
  ANALYTICS_CONSENT_KEY,
  type AnalyticsBridge,
  type AnalyticsChoice,
} from "~~/shared/analytics";

function storedChoice(): AnalyticsChoice {
  if (!import.meta.client) return null;
  const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
  return value === "granted" || value === "denied" ? value : null;
}

export default defineNuxtPlugin(() => {
  const runtime = useRuntimeConfig();
  const mello = runtime.public.mello as {
    analytics_key: string;
    analytics_config_id: string;
  };

  let instance: MelloAnalytics | null = null;

  function start() {
    if (!mello.analytics_key || instance) return;
    instance = new MelloAnalytics({
      apiKey: mello.analytics_key,
      configId: mello.analytics_config_id || undefined,
      crossSubdomain: true,
    });
  }

  const bridge = reactive<AnalyticsBridge>({
    enabled: Boolean(mello.analytics_key),
    choice: storedChoice(),
    getAnonymousId: () => instance?.getAnonymousId() ?? "",
    track: (event, properties) => instance?.track(event, properties),
    accept: () => {
      bridge.choice = "granted";
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "granted");
      start();
    },
    decline: () => {
      bridge.choice = "denied";
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "denied");
    },
  });

  if (bridge.choice === "granted") start();

  return { provide: { analytics: bridge } };
});
