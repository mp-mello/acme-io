<script setup lang="ts">
import Checkmark24Regular from "@vicons/fluent/es/Checkmark24Regular";
import Copy24Regular from "@vicons/fluent/es/Copy24Regular";
import Flag24Regular from "@vicons/fluent/es/Flag24Regular";
import ThumbDislike24Regular from "@vicons/fluent/es/ThumbDislike24Regular";
import ThumbLike24Regular from "@vicons/fluent/es/ThumbLike24Regular";
import type { ChatMessage } from "~/composables/use-site-chat";

const { config } = useSiteConfig();
const { content } = useSiteContent();
const { messages, unavailable, busy, ask, retry } = useSiteChat();
const analytics = useNuxtApp().$analytics;
const router = useRouter();

function onMessageClick(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  const target = event.target;
  const anchor = target instanceof Element ? target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return;
  if (anchor.target && anchor.target !== "_self") return;
  if (anchor.hasAttribute("download")) return;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  // Links inside chat are plain anchors (cards and rendered markdown), so
  // navigate them through the router instead of reloading the whole app.
  event.preventDefault();
  router.push(`${url.pathname}${url.search}${url.hash}`);
}

const copied_id = ref<string | null>(null);
const feedback = ref<Record<string, "up" | "down">>({});
const reported = ref<Record<string, boolean>>({});

function copyAnswer(message: ChatMessage) {
  if (!import.meta.client || !navigator.clipboard) return;
  navigator.clipboard.writeText(message.text).then(() => {
    copied_id.value = message.id;
    window.setTimeout(() => {
      if (copied_id.value === message.id) copied_id.value = null;
    }, 1600);
  });
}

function sendFeedback(message: ChatMessage, helpful: boolean) {
  feedback.value[message.id] = helpful ? "up" : "down";
  analytics.track("chat_feedback", {
    helpful,
    tier: message.tier,
    intent: message.intent,
  });
}

function reportAnswer(message: ChatMessage) {
  reported.value[message.id] = true;
  // Reserved zone: the platform has no report endpoint yet; the event is the signal.
  analytics.track("chat_report", {
    tier: message.tier,
    intent: message.intent,
    answer_length: message.text.length,
  });
}

const hero = computed(() => content.sections.hero);

const scroller = useTemplateRef<HTMLElement>("scroller");
const spacer = useTemplateRef<HTMLElement>("spacer");
const show_jump = ref(false);
let resize_observer: ResizeObserver | null = null;

function latestUserMessageId(list: ChatMessage[] = messages.value): string | null {
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const message = list[index];
    if (message?.role === "user") return message.id;
  }
  return null;
}

// Keep enough room below the latest user message that it can sit at the top of
// the thread while the answer appears underneath, without needing a scroll.
function updatePinSpacer() {
  if (!import.meta.client) return;
  const element = scroller.value;
  const spacer_el = spacer.value;
  if (!element || !spacer_el) return;

  const id = latestUserMessageId();
  const target = id ? element.querySelector<HTMLElement>(`#message-${id}`) : null;
  if (!target) {
    spacer_el.style.height = "0px";
    return;
  }

  const element_rect = element.getBoundingClientRect();
  const target_rect = target.getBoundingClientRect();
  const target_top = target_rect.top - element_rect.top + element.scrollTop;
  const spacer_height = spacer_el.getBoundingClientRect().height;
  const content_below_without_spacer =
    element.scrollHeight - target_top - spacer_height;
  const needed = Math.max(0, element.clientHeight - content_below_without_spacer);
  spacer_el.style.height = `${Math.ceil(needed)}px`;
}

function scrollToBottom(behavior: ScrollBehavior = "smooth") {
  const element = scroller.value;
  if (!element) return;
  element.scrollTo({ top: element.scrollHeight, behavior });
  show_jump.value = false;
}

function scrollMessageToTop(message_id: string, behavior: ScrollBehavior = "smooth") {
  const element = scroller.value;
  const target = element?.querySelector<HTMLElement>(`#message-${message_id}`);
  if (!element || !target) return;

  const top =
    target.getBoundingClientRect().top -
    element.getBoundingClientRect().top +
    element.scrollTop;
  element.scrollTo({ top: Math.max(0, top - 8), behavior });
}

function onScroll() {
  const element = scroller.value;
  if (!element) return;
  show_jump.value = element.scrollHeight - element.scrollTop - element.clientHeight > 48;
}

function pinLatestUserMessage(behavior: ScrollBehavior = "smooth") {
  const id = latestUserMessageId();
  if (!id) return false;
  scrollMessageToTop(id, behavior);
  return true;
}

// On a new exchange, pin the latest user message to the top so the answer streams into view.
watch(messages, async (next, previous) => {
  const next_id = latestUserMessageId(next);
  const previous_id = latestUserMessageId(previous ?? []);
  await nextTick();
  updatePinSpacer();

  if (!import.meta.client || !next_id || next_id === previous_id) return;
  // The turn can be reset or replaced before the DOM updates.
  if (!next.some((message) => message.id === next_id)) return;
  scrollMessageToTop(next_id, previous?.length ? "smooth" : "auto");
});

onMounted(() => {
  if (!import.meta.client) return;

  const element = scroller.value;
  if (element && typeof ResizeObserver !== "undefined") {
    resize_observer = new ResizeObserver(() => updatePinSpacer());
    resize_observer.observe(element);
  }

  if (!messages.value.length) return;
  nextTick(() => {
    updatePinSpacer();
    if (!pinLatestUserMessage("auto")) scrollToBottom("auto");
  });
});

onBeforeUnmount(() => {
  resize_observer?.disconnect();
  resize_observer = null;
});
</script>

<template>
  <div id="chat-thread" class="chat-thread-wrap">
    <div class="glass-panel chat-thread">
      <slot name="header" />
      <div ref="scroller" class="chat-thread__scroll" @scroll.passive="onScroll" @click="onMessageClick">
        <slot name="before" />
        <div v-if="messages.length === 0" class="chat-empty">
          <p class="chat-empty__eyebrow">Welcome to {{ config.name }}</p>
          <h1 class="chat-empty__title">{{ hero?.title ?? config.name }}</h1>
          <p class="chat-empty__summary">{{ hero?.summary || config.description }}</p>
        </div>

        <div
          v-for="message in messages"
          :id="`message-${message.id}`"
          :key="message.id"
          class="chat-message"
          :data-role="message.role"
        >
          <div class="chat-message__body">
            <div
              v-if="message.text || message.pending"
              class="chat-bubble"
              :aria-busy="message.pending || message.streaming || undefined"
            >
              {{ message.text }}<span v-if="message.streaming" aria-hidden="true">▍</span>
            </div>

            <span
              v-if="message.role === 'assistant' && message.text && !message.pending && !message.streaming"
              class="visually-hidden"
              role="status"
            >
              Answer ready
            </span>

            <div v-if="message.pending && !message.text" class="chat-typing" role="status">
              <span aria-hidden="true" />
              <span aria-hidden="true" />
              <span aria-hidden="true" />
              <span data-slot="visually-hidden">Assistant is thinking</span>
            </div>

            <p v-if="message.error" class="form-status" data-state="error" role="status">
              {{ message.error }}
              <button type="button" class="chat-message__retry" @click="retry()">Retry</button>
            </p>

            <div v-if="message.cards.length" class="chat-cards">
              <ChatCard
                v-for="(card, index) in message.cards"
                :key="`${message.id}-${index}`"
                :card="card"
                :intent="message.intent"
              />
            </div>

            <div v-if="message.chips.length" class="chat-chips">
              <UiChip
                v-for="chip in message.chips"
                :key="chip"
                :disabled="busy"
                @select="ask(chip, chip)"
              >
                {{ chip }}
              </UiChip>
            </div>

            <div
              v-if="message.role === 'assistant' && message.text && !message.pending && !message.streaming"
              class="chat-message__actions"
            >
              <button
                type="button"
                class="chat-message__action"
                aria-label="Copy answer"
                @click="copyAnswer(message)"
              >
                <Checkmark24Regular v-if="copied_id === message.id" aria-hidden="true" />
                <Copy24Regular v-else aria-hidden="true" />
              </button>
              <button
                type="button"
                class="chat-message__action"
                aria-label="Helpful answer"
                :aria-pressed="feedback[message.id] === 'up'"
                @click="sendFeedback(message, true)"
              >
                <ThumbLike24Regular aria-hidden="true" />
              </button>
              <button
                type="button"
                class="chat-message__action"
                aria-label="Not a helpful answer"
                :aria-pressed="feedback[message.id] === 'down'"
                @click="sendFeedback(message, false)"
              >
                <ThumbDislike24Regular aria-hidden="true" />
              </button>
              <button
                type="button"
                class="chat-message__action"
                :aria-label="reported[message.id] ? 'Answer reported' : 'Report answer'"
                :aria-pressed="reported[message.id] ? 'true' : 'false'"
                @click="reportAnswer(message)"
              >
                <Checkmark24Regular v-if="reported[message.id]" aria-hidden="true" />
                <Flag24Regular v-else aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div v-if="unavailable" class="chat-unavailable" role="status">
          <p>Chat is unavailable on this build.</p>
          <p>
            Set MELLO_SITE_TOKEN and MELLO_API_ORIGIN at build time, or open this page with
            <code>?chat=mock</code> to preview the interface.
          </p>
        </div>
        <slot name="after" />
        <div ref="spacer" class="chat-thread__pin-spacer" aria-hidden="true" />
      </div>

      <slot name="footer" />

      <button v-if="show_jump" type="button" class="chat-thread__jump" @click="scrollToBottom()">
        Jump to latest
      </button>
    </div>
  </div>
</template>
