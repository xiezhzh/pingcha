import test from "node:test";
import assert from "node:assert/strict";
import { summarizeRuns } from "../src/probe.mjs";

test("summarizeRuns computes median TTFT, p95, throughput, and prompt-cache ratio", () => {
  const stats = summarizeRuns([
    { ttft_ms: 210, tokens_per_sec: 95, input_tokens: 1000, cached_tokens: 800 },
    { ttft_ms: 140, tokens_per_sec: 115, input_tokens: 1000, cached_tokens: 900 },
    { ttft_ms: 165, tokens_per_sec: 105, input_tokens: 1000, cached_tokens: 850 }
  ]);
  assert.equal(stats.count, 3);
  assert.equal(stats.median_ttft_ms, 165);
  assert.equal(stats.p95_ttft_ms, 210);
  assert.equal(stats.avg_tps, 105);
  assert.equal(stats.cache_hit_ratio, 85);
});
