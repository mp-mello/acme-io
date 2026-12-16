import type { AnalyticsBridge } from "~~/shared/analytics";

declare module "#app" {
  interface NuxtApp {
    $analytics: AnalyticsBridge;
  }
}
