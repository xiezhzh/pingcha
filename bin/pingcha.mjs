#!/usr/bin/env node
// bin/pingcha.mjs
import { probeGrokStream, summarizeRuns } from "../src/probe.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || !process.env.XAI_API_KEY;
const modelIdx = args.indexOf("--model");
const model = modelIdx !== -1 && args[modelIdx + 1] ? args[modelIdx + 1] : "grok-4-fast";

async function main() {
  console.log(`PingCha v0.2.1 — xAI Grok Streaming TTFT & Cache Probe (${model})`);
  if (dryRun) {
    const sample = [
      { ttft_ms: 148, total_ms: 420, tokens_per_sec: 112.4, input_tokens: 4200, cached_tokens: 3800 },
      { ttft_ms: 139, total_ms: 395, tokens_per_sec: 118.6, input_tokens: 4200, cached_tokens: 3920 },
      { ttft_ms: 154, total_ms: 438, tokens_per_sec: 109.1, input_tokens: 4200, cached_tokens: 3920 }
    ];
    console.table(sample);
    console.log("Summary:", summarizeRuns(sample));
    if (!process.env.XAI_API_KEY) {
      console.log("(Tip: Set XAI_API_KEY=xai-... to run live probes against https://api.x.ai/v1)");
    }
    return;
  }

  const runs = [];
  for (let i = 0; i < 3; i++) {
    const r = await probeGrokStream({ apiKey: process.env.XAI_API_KEY, model });
    runs.push(r);
    console.log(`Run #${i + 1}: TTFT=${r.ttft_ms}ms | ${r.tokens_per_sec} tok/s | cached=${r.cached_tokens}/${r.input_tokens}`);
  }
  console.log("Summary:", summarizeRuns(runs));
}

main().catch((err) => {
  console.error("Probe error:", err.message);
  process.exit(1);
});
