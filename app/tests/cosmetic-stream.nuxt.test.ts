import { afterEach, expect, test, vi } from "vitest";
import { useCosmeticStream } from "~/composables/use-cosmetic-stream";

afterEach(() => {
  vi.useRealTimers();
});

test("reveals the answer in growing word chunks and ends with the full text", async () => {
  vi.useFakeTimers();
  const { stream } = useCosmeticStream();
  const seen: string[] = [];

  const done = stream("msg_1", "alpha beta gamma delta", (partial) => seen.push(partial), {
    interval_ms: 10,
    target_ms: 30,
  });

  expect(seen).toEqual([""]);
  await vi.advanceTimersByTimeAsync(10);
  expect(seen.at(-1)).toBe("alpha beta ");
  await vi.advanceTimersByTimeAsync(10);
  expect(seen.at(-1)).toBe("alpha beta gamma delta");
  await done;
});

test("one useCosmeticStream instance can stop a reveal started by another", async () => {
  vi.useFakeTimers();
  const first = useCosmeticStream();
  const second = useCosmeticStream();
  const seen: string[] = [];

  const done = first.stream("msg_2", "one two three four", (partial) => seen.push(partial), {
    interval_ms: 10,
    target_ms: 40,
  });

  await vi.advanceTimersByTimeAsync(10);
  second.stopAll();
  await done;

  const frozen = seen.at(-1);
  await vi.advanceTimersByTimeAsync(100);
  expect(seen.at(-1)).toBe(frozen);
});
