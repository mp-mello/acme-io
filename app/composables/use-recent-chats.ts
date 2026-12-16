import type { ChatMessage } from "./use-site-chat";

export interface RecentConversation {
  id: string;
  title: string;
  updated_at: number;
  messages: ChatMessage[];
}

const LIMIT = 8;

export function useRecentChats() {
  const runtime = useRuntimeConfig();
  const site_token = (runtime.public.mello as { site_token: string }).site_token ?? "";
  const storage_key = `mello_recent_chats_${site_token.slice(-8) || "local"}`;

  const entries = useState<RecentConversation[]>("mello-recent-chats", () => []);
  const loaded = useState<boolean>("mello-recent-chats-loaded", () => false);

  function load() {
    if (!import.meta.client || loaded.value) return;
    try {
      const raw = window.localStorage.getItem(storage_key);
      const parsed = raw ? JSON.parse(raw) : [];
      entries.value = Array.isArray(parsed) ? parsed : [];
    } catch {
      entries.value = [];
    }
    loaded.value = true;
  }

  function persist(next: RecentConversation[]) {
    entries.value = next;
    if (!import.meta.client) return;
    try {
      window.localStorage.setItem(storage_key, JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the in-memory list still works for this visit.
    }
  }

  function remember(conversation_id: string, messages: ChatMessage[]) {
    if (!import.meta.client) return;
    const first_user = messages.find((message) => message.role === "user");
    const answered = messages.some(
      (message) => message.role === "assistant" && message.text && !message.pending && !message.streaming
    );
    if (!first_user || !answered) return;

    load();
    const existing = entries.value.find((entry) => entry.id === conversation_id);
    const entry: RecentConversation = {
      id: conversation_id,
      title: existing?.title ?? first_user.text.replace(/\s+/g, " ").trim().slice(0, 80),
      updated_at: Date.now(),
      messages: JSON.parse(JSON.stringify(messages)) as ChatMessage[],
    };

    persist([entry, ...entries.value.filter((candidate) => candidate.id !== conversation_id)].slice(0, LIMIT));
  }

  function restore(id: string): RecentConversation | null {
    load();
    return entries.value.find((entry) => entry.id === id) ?? null;
  }

  return { entries, storage_key, load, remember, restore };
}
