export interface CosmeticStreamOptions {
  interval_ms?: number;
  /** Soft cap for the whole reveal; longer text is emitted in bigger chunks. */
  target_ms?: number;
}

interface StreamHandle {
  timer: ReturnType<typeof setInterval>;
  resolve: () => void;
}

// One registry for the whole app, so stop/reset/openConversation can cancel a
// reveal that was started from a different useSiteChat() instance.
const streams = new Map<string, StreamHandle>();

/** Split at word boundaries while preserving every character of the source text. */
function chunkText(text: string): string[] {
  const parts: string[] = [];
  const pattern = /\S+\s*/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(match[0]);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));

  return parts.length ? parts : [text];
}

export function useCosmeticStream() {
  function prefersReducedMotion(): boolean {
    if (!import.meta.client) return false;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
  }

  function stop(id: string) {
    const handle = streams.get(id);
    if (!handle) return;
    clearInterval(handle.timer);
    streams.delete(id);
    // Resolve so the caller of stream() can continue after a cancel.
    handle.resolve();
  }

  function stopAll() {
    for (const id of [...streams.keys()]) stop(id);
  }

  function stream(
    id: string,
    full_text: string,
    apply: (partial: string) => void,
    options: CosmeticStreamOptions = {}
  ): Promise<void> {
    stop(id);

    if (!import.meta.client || prefersReducedMotion() || !full_text) {
      apply(full_text);
      return Promise.resolve();
    }

    const interval_ms = options.interval_ms ?? 32;
    const target_ms = options.target_ms ?? 2600;
    const parts = chunkText(full_text);
    // Short answers keep a natural token pace; long ones speed up so the
    // reveal never takes more than roughly target_ms.
    const ticks = Math.max(1, Math.round(target_ms / interval_ms));
    const per_tick = Math.max(1, Math.ceil(parts.length / ticks));

    return new Promise((resolve) => {
      let index = 0;
      apply("");
      const timer = setInterval(() => {
        index = Math.min(parts.length, index + per_tick);
        apply(parts.slice(0, index).join(""));
        if (index >= parts.length) stop(id);
      }, interval_ms);
      streams.set(id, { timer, resolve });
    });
  }

  return { stream, stop, stopAll };
}
