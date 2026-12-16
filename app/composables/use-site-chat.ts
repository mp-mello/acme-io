import type {
  ChatTier,
  SiteChatResponse,
  SiteContentCard,
} from "~~/shared/site";
import { sectionTitle } from "~~/shared/site";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  cards: SiteContentCard[];
  chips: string[];
  tier: ChatTier | null;
  intent: string | null;
  pending: boolean;
  streaming: boolean;
  error: string | null;
}

export interface SubmissionResult {
  submission_id: string;
  success_message: string;
}

interface MelloSiteApi {
  ask: (question: string, command?: string | null) => Promise<unknown>;
  visitor_id: () => string;
  site_token: string;
}

declare global {
  interface Window {
    MelloSite?: MelloSiteApi;
  }
}

let widget_promise: Promise<MelloSiteApi | null> | null = null;

// One in-flight turn at a time (the chat is a single thread). Client-only in practice.
const active_turn: { abort: AbortController | null } = { abort: null };

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeResponse(payload: unknown): SiteChatResponse | null {
  if (!payload || typeof payload !== "object") return null;
  const source = payload as Record<string, unknown>;
  const data =
    source.answer === undefined && typeof source.data === "object" && source.data
      ? (source.data as Record<string, unknown>)
      : source;

  if (typeof data.answer !== "string") return null;

  return {
    answer: data.answer,
    cards: Array.isArray(data.cards) ? (data.cards as SiteContentCard[]) : [],
    follow_up_chips: Array.isArray(data.follow_up_chips)
      ? (data.follow_up_chips as string[])
      : [],
    tier: (data.tier as ChatTier) ?? "fallback",
    intent: typeof data.intent === "string" ? data.intent : null,
    tokens: typeof data.tokens === "number" ? data.tokens : 0,
    cost_usd: typeof data.cost_usd === "number" ? data.cost_usd : 0,
    stream_cosmetic: data.stream_cosmetic === true,
  };
}

export function useSiteChat() {
  const runtime = useRuntimeConfig();
  const route = useRoute();
  const nuxt_app = useNuxtApp();
  const { content } = useSiteContent();
  const { stream, stopAll: stream_stop_all } = useCosmeticStream();
  const { remember: rememberConversation } = useRecentChats();

  const mello = runtime.public.mello as { site_token: string; api_origin: string };
  const site_token = mello.site_token ?? "";
  const api_origin = (mello.api_origin ?? "").replace(/\/+$/, "");

  const messages = useState<ChatMessage[]>("mello-chat-messages", () => []);
  const busy = useState<boolean>("mello-chat-busy", () => false);
  const panel_open = useState<boolean>("mello-chat-panel-open", () => true);
  const conversation_id = useState<string>("mello-conversation-id", () => "");

  const last_question = computed(
    () => [...messages.value].reverse().find((message) => message.role === "user")?.text ?? null
  );

  const mock_mode = computed(() => route.query.chat === "mock");
  const configured = computed(() => Boolean(site_token && api_origin) || mock_mode.value);
  const unavailable = computed(() => !configured.value);

  const recent_questions = computed(() =>
    messages.value.filter((message) => message.role === "user").slice(-6)
  );

  function loadWidget(): Promise<MelloSiteApi | null> {
    if (!import.meta.client) return Promise.resolve(null);
    if (window.MelloSite) return Promise.resolve(window.MelloSite);
    if (widget_promise) return widget_promise;

    widget_promise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = `${api_origin}/v1/sites/${site_token}/widget.js`;
      script.async = true;
      script.onload = () => resolve(window.MelloSite ?? null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });

    return widget_promise;
  }

  function visitorId(): string {
    if (!import.meta.client) return "anon_server";

    // Share the analytics anonymous id with chat so pageviews and questions join in ClickHouse.
    const analytics_id = nuxt_app.$analytics?.getAnonymousId();
    if (analytics_id) return analytics_id;

    if (window.MelloSite?.visitor_id) return window.MelloSite.visitor_id();

    const key = `mello_anon_site_${site_token.slice(-8) || "local"}`;
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const created = `anon_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    window.localStorage.setItem(key, created);
    return created;
  }

  function mockResponse(question: string, command: string | null): SiteChatResponse {
    const key = (command ?? question).toLowerCase().trim();
    const matched_section =
      content.sections[key] ??
      Object.values(content.sections).find((section) => {
        const id = section.id.toLowerCase();
        const title = section.title.toLowerCase();
        return (key.includes(id) && id.length > 3) || (title.length > 3 && key.includes(title));
      }) ?? null;
    const base = {
      tier: "L0" as ChatTier,
      intent: command,
      tokens: 0,
      cost_usd: 0,
      stream_cosmetic: true,
    };

    // Answer cards mirror the platform's compiled answer cards for ?chat=mock.
    const normalized = (text: string) => text.toLowerCase().trim().replace(/[?.!]+$/, "");
    const answer_card = content.answers.find(
      (card) =>
        card.question_aliases.some((alias) => normalized(alias) === normalized(key)) ||
        normalized(card.id) === normalized(key).replace(/\s+/g, "-")
    );

    if (answer_card) {
      const paragraphs = answer_card.body_markdown.split(/\n\s*\n/);
      const lead = paragraphs[0] ?? "";
      const rest = paragraphs.slice(1).join("\n\n");
      const has_card = Boolean(rest || answer_card.media_refs.length || answer_card.actions.length);
      return {
        ...base,
        answer: lead,
        cards: has_card
          ? [
              {
                kind: "answer_card",
                title: sectionTitle(answer_card.id),
                body_markdown: rest,
                media_refs: answer_card.media_refs,
                actions: answer_card.actions,
              },
            ]
          : [],
        follow_up_chips: answer_card.follow_up_chips,
      };
    }

    if (matched_section) {
      const items = matched_section.items
        .map((item) => `- **${item.title}**${item.meta ? ` — ${item.meta}` : ""}`)
        .join("\n");
      return {
        ...base,
        answer: `${matched_section.title} — ${matched_section.summary || "Here is what I found."}`,
        cards: [
          {
            kind: "answer_card",
            title: matched_section.title,
            body_markdown: items,
          },
        ],
        follow_up_chips: ["Contact us", "View pricing"],
      };
    }

    if (key.includes("book") || key.includes("reserv") || key.includes("appoint")) {
      return {
        ...base,
        answer: "I can book that for you. Tell me when works best.",
        cards: [{ kind: "booking_form", title: "Request a booking" }],
        follow_up_chips: ["Contact us", "Office hours"],
      };
    }

    if (key.includes("contact") || key.includes("message")) {
      return {
        ...base,
        answer: "Leave your details and the team will follow up.",
        cards: [{ kind: "contact_form", title: "Send us a message" }],
        follow_up_chips: ["Office hours"],
      };
    }

    if (key.includes("video") || key.includes("media") || key.includes("tour")) {
      return {
        ...base,
        answer: "Here is a short tour.",
        cards: [
          {
            kind: "answer_card",
            title: "Office tour",
            body_markdown: "Tap the thumbnail to watch.",
            media_refs: ["https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg"],
          },
        ],
        follow_up_chips: ["Contact us"],
      };
    }

    return {
      ...base,
      answer: "I can help with that. Ask about services, pricing or booking.",
      cards: [],
      follow_up_chips: ["Book an appointment", "Contact us"],
    };
  }

  async function request(
    question: string,
    command: string | null,
    signal?: AbortSignal
  ): Promise<SiteChatResponse> {
    if (mock_mode.value) return mockResponse(question, command);
    if (!site_token || !api_origin) throw new Error("chat_unavailable");

    const widget = await loadWidget();
    if (widget) {
      const payload = await widget.ask(question, command);
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const normalized = normalizeResponse(payload);
      if (normalized) return normalized;
    }

    const response = await fetch(`${api_origin}/v1/sites/${site_token}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        question,
        visitor_id: visitorId(),
        command,
        page_url: import.meta.client ? window.location.href : null,
      }),
    });

    if (!response.ok) throw new Error(`chat_http_${response.status}`);
    const normalized = normalizeResponse(await response.json());
    if (!normalized) throw new Error("chat_bad_payload");
    return normalized;
  }

  function pushMessage(message: ChatMessage): ChatMessage {
    messages.value = [...messages.value, message];
    return message;
  }

  function currentConversationId(): string {
    if (!conversation_id.value) conversation_id.value = randomId("conv");
    return conversation_id.value;
  }

  function turnErrorMessage(error: unknown): string {
    const code = error instanceof Error ? error.message : "";
    if (code === "chat_http_429") {
      return "You're sending messages too quickly. Please wait a few minutes and try again.";
    }
    if (code === "chat_http_403") {
      return "That message couldn't be sent. Try rephrasing it or ask something else.";
    }
    if (code === "chat_http_400" || code === "chat_http_413" || code === "chat_http_422") {
      return "That message couldn't be sent. Try a shorter or different question.";
    }
    if (code === "chat_unavailable") {
      return "Chat is unavailable on this build.";
    }
    return "Chat is unavailable right now. Please try again in a moment.";
  }

  async function runExchange(question: string, command: string | null) {
    busy.value = true;
    panel_open.value = true;
    currentConversationId();
    const turn = import.meta.client ? new AbortController() : null;
    if (turn) active_turn.abort = turn;

    const reply = pushMessage({
      id: randomId("msg"),
      role: "assistant",
      text: "",
      cards: [],
      chips: [],
      tier: null,
      intent: null,
      pending: true,
      streaming: false,
      error: null,
    });

    const index = messages.value.findIndex((message) => message.id === reply.id);
    const update = (patch: Partial<ChatMessage>) => {
      const current = messages.value[index];
      // The thread can be reset or replaced while a turn is in flight.
      if (!current || current.id !== reply.id) return;
      messages.value = messages.value.map((message, position) =>
        position === index ? { ...message, ...patch } : message
      );
    };

    try {
      const response = await request(question, command, turn?.signal);
      if (turn?.signal.aborted) {
        update({ pending: false, streaming: false });
        return;
      }
      update({
        tier: response.tier,
        intent: response.intent,
        pending: false,
        streaming: Boolean(response.answer),
      });
      if (response.answer && !turn?.signal.aborted) {
        // The API returns the whole answer at once, so every tier is revealed
        // at the same measured pace until it can stream real model tokens.
        await stream(reply.id, response.answer, (partial) => update({ text: partial }));
      }
      if (turn?.signal.aborted) {
        update({ streaming: false });
        return;
      }
      // Cards and chips land after the text, so nothing renders ahead of the reveal.
      update({
        streaming: false,
        cards: response.cards,
        chips: response.follow_up_chips,
      });
      rememberConversation(currentConversationId(), messages.value);
    } catch (error) {
      const aborted =
        turn?.signal.aborted ||
        (error instanceof DOMException && error.name === "AbortError");
      update({
        pending: false,
        streaming: false,
        error: aborted ? null : turnErrorMessage(error),
      });
    } finally {
      if (active_turn.abort === turn) {
        active_turn.abort = null;
        busy.value = false;
      }
    }
  }

  async function ask(question: string, command: string | null = null) {
    const trimmed = question.trim();
    if (!trimmed || busy.value || unavailable.value) return;

    pushMessage({
      id: randomId("msg"),
      role: "user",
      text: trimmed,
      cards: [],
      chips: [],
      tier: null,
      intent: command,
      pending: false,
      streaming: false,
      error: null,
    });

    await runExchange(trimmed, command);
  }

  function cancelTurn() {
    active_turn.abort?.abort();
    stream_stop_all();
  }

  function stop() {
    cancelTurn();
    busy.value = false;
    const last = messages.value[messages.value.length - 1];
    if (last?.role === "assistant" && (last.pending || last.streaming)) {
      messages.value = messages.value.map((message, index) =>
        index === messages.value.length - 1
          ? { ...message, pending: false, streaming: false }
          : message
      );
    }
  }

  async function retry() {
    if (busy.value) return;
    const last_user_index = messages.value.map((message) => message.role).lastIndexOf("user");
    if (last_user_index < 0) return;
    const last_user = messages.value[last_user_index];
    if (!last_user) return;

    messages.value = messages.value.slice(0, last_user_index + 1);
    await runExchange(last_user.text, last_user.intent);
  }

  async function submitForm(
    form_id: string,
    fields: Record<string, string>
  ): Promise<SubmissionResult> {
    if (mock_mode.value) {
      return {
        submission_id: "mock_submission",
        success_message: "Thanks — this is a mocked submission.",
      };
    }
    if (!site_token || !api_origin) throw new Error("chat_unavailable");

    const response = await fetch(
      `${api_origin}/v1/sites/${site_token}/submissions/${form_id}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_id: visitorId(),
          fields,
          page_url: import.meta.client ? window.location.href : null,
        }),
      }
    );

    const payload = (await response.json().catch(() => null)) as
      | { success?: boolean; data?: SubmissionResult; error?: { message?: string } }
      | null;

    if (!response.ok || !payload?.data) {
      throw new Error(payload?.error?.message ?? "Submission failed. Please try again.");
    }

    return payload.data;
  }

  function reset() {
    cancelTurn();
    messages.value = [];
    busy.value = false;
    panel_open.value = true;
    conversation_id.value = randomId("conv");
  }

  function openConversation(entry: { id: string; messages: ChatMessage[] }) {
    cancelTurn();
    messages.value = JSON.parse(JSON.stringify(entry.messages)) as ChatMessage[];
    conversation_id.value = entry.id;
    busy.value = false;
    panel_open.value = true;
  }

  return {
    messages,
    busy,
    panel_open,
    mock_mode,
    unavailable,
    recent_questions,
    last_question,
    ask,
    stop,
    retry,
    submitForm,
    visitorId,
    reset,
    openConversation,
  };
}
