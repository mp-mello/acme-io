<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button";
import {
  createTokenInputController,
  toLabel,
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  type TokenInputValue,
} from "@ui-sdk/vue/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuList,
  type TriggerDefinition,
  type TriggerMenuDataItem,
} from "@ui-sdk/vue/trigger-menu";
import ArrowUp24Regular from "@vicons/fluent/es/ArrowUp24Regular";
import Sparkle20Regular from "@vicons/fluent/es/Sparkle20Regular";
import Stop24Filled from "@vicons/fluent/es/Stop24Filled";
import { useShortcut } from "@ui-sdk/vue/shortcuts";
import { shortcuts } from "~/config/shortcuts";
import { MAX_QUESTION_LENGTH } from "~~/shared/site";

const { config } = useSiteConfig();
const { content } = useSiteContent();
const { messages, ask, busy, unavailable, stop } = useSiteChat();

const prompt = createTokenInputController();
const has_text = ref(false);
const text_length = ref(0);
const mounted = ref(false);
const active_chip_index = ref(0);
const chips_paused = ref(false);

const CHIP_INTERVAL_MS = 4200;

const over_limit = computed(() => text_length.value > MAX_QUESTION_LENGTH);
const suggestions = computed(() =>
  messages.value.length ? [] : config.suggested_chips
);
const active_chip = computed(() => suggestions.value[active_chip_index.value] ?? "");
const chips_disabled = computed(() => busy.value || (mounted.value && unavailable.value));

useShortcut(shortcuts.focus_chat, () => prompt.focus(), {
  description: "Focus the chat input",
});

let chip_timer: ReturnType<typeof setInterval> | null = null;

function stopChipTimer() {
  if (chip_timer) clearInterval(chip_timer);
  chip_timer = null;
}

function advanceChip() {
  const total = suggestions.value.length;
  if (!total) return;
  active_chip_index.value = (active_chip_index.value + 1) % total;
}

function startChipTimer() {
  stopChipTimer();
  if (chips_paused.value || suggestions.value.length < 2) return;
  if (
    import.meta.client &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  chip_timer = setInterval(advanceChip, CHIP_INTERVAL_MS);
}

function pauseChips() {
  chips_paused.value = true;
  stopChipTimer();
}

function resumeChips() {
  chips_paused.value = false;
  startChipTimer();
}

function runChip(chip: string) {
  if (!chip || chips_disabled.value) return;
  ask(chip, chip);
}

watch(suggestions, (chips) => {
  if (active_chip_index.value >= chips.length) active_chip_index.value = 0;
  startChipTimer();
});

onMounted(() => {
  mounted.value = true;
  startChipTimer();
});

onBeforeUnmount(stopChipTimer);

const mention_items = computed(() =>
  content.section_order.map((section_id) => ({
    value: section_id,
    label: content.sections[section_id]?.title ?? section_id,
  }))
);

const triggers = computed<TriggerDefinition[]>(() => [
  { char: "@", type: "mention", items: mention_items.value },
]);

function send(value?: TokenInputValue) {
  const current = value ?? prompt.getValue();
  const question = toLabel(current).trim();
  if (!question || busy.value || question.length > MAX_QUESTION_LENGTH) return;

  const mention = current.find(
    (segment) => typeof segment !== "string" && segment.type === "mention"
  );
  prompt.clear();
  has_text.value = false;
  text_length.value = 0;
  ask(question, mention && typeof mention !== "string" ? mention.value : null);
}

function onValueChange(value: TokenInputValue) {
  const text = toLabel(value);
  has_text.value = text.trim().length > 0;
  text_length.value = text.length;
}
</script>

<template>
  <GlassPanel class="chat-composer">
    <div class="chat-composer__surface">
      <div class="chat-composer__field">
        <TokenInput
          :controller="prompt"
          submit-shortcut="enter"
          :disabled="busy"
          @submit="send"
          @value-change="onValueChange"
        >
          <TokenInputEditor
            class="chat-composer__editor"
            aria-label="Ask a question"
            placeholder="Ask anything, or type @ to mention a section"
          />
          <TriggerMenu :triggers="triggers">
            <TriggerMenuContent>
              <TriggerMenuEmpty>No matching section</TriggerMenuEmpty>
              <TriggerMenuList v-slot="{ state }">
                <TriggerMenuItem
                  v-for="item in state.items as TriggerMenuDataItem[]"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                >
                  {{ item.label }}
                </TriggerMenuItem>
              </TriggerMenuList>
            </TriggerMenuContent>
          </TriggerMenu>

          <template #token="{ token }">
            <TokenInputToken class="chat-composer__token">
              {{ token.label }}
              <TokenInputTokenRemove>×</TokenInputTokenRemove>
            </TokenInputToken>
          </template>
        </TokenInput>
      </div>

      <p v-if="unavailable" class="chat-composer__unavailable" role="status">
        Chat is unavailable on this build. Set MELLO_SITE_TOKEN and MELLO_API_ORIGIN, or add
        <code>?chat=mock</code> to preview.
      </p>

      <div class="chat-composer__actions">
        <span
          v-if="text_length"
          class="chat-composer__count"
          :data-over-limit="over_limit ? '' : undefined"
          :title="over_limit ? `Messages are limited to ${MAX_QUESTION_LENGTH} characters` : undefined"
        >
          {{ text_length }}/{{ MAX_QUESTION_LENGTH }}
        </span>
        <button
          v-if="busy"
          type="button"
          class="chat-composer__stop"
          aria-label="Stop response"
          @click="stop()"
        >
          <Stop24Filled class="chat-composer__stop-icon" aria-hidden="true" />
        </button>
        <Button
          v-else
          class="chat-composer__send"
          aria-label="Send message"
          :disabled="busy || unavailable || !has_text || over_limit"
          data-agent-confirm="Sends a chat message that the site stores"
          @click="send()"
        >
          <ArrowUp24Regular class="chat-composer__send-icon" aria-hidden="true" />
        </Button>
      </div>
    </div>

    <div
      class="chat-composer__toolbar"
      @mouseenter="pauseChips"
      @mouseleave="resumeChips"
      @focusin="pauseChips"
      @focusout="resumeChips">
      <div class="chat-composer__toolbar-leading">
        <slot name="leading">
          <Transition name="composer-chip" mode="out-in">
            <Button
              v-if="active_chip"
              :key="active_chip"
              class="chat-composer__chip"
              :disabled="chips_disabled"
              @click="runChip(active_chip)">
              <Sparkle20Regular class="chat-composer__chip-icon" aria-hidden="true" />
              <span class="chat-composer__chip-label">{{ active_chip }}</span>
            </Button>
          </Transition>
        </slot>
      </div>
      <div class="chat-composer__toolbar-trailing">
        <slot name="trailing" />
      </div>
    </div>
  </GlassPanel>
</template>
