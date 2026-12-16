export type AnalyticsChoice = "granted" | "denied" | null;

export interface AnalyticsBridge {
  enabled: boolean;
  choice: AnalyticsChoice;
  getAnonymousId: () => string;
  track: (event: string, properties?: Record<string, unknown>) => void;
  accept: () => void;
  decline: () => void;
}

export const ANALYTICS_CONSENT_KEY = "mello_analytics_consent";
