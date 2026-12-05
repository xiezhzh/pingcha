// src/probe.mjs
// Streaming TTFT & prompt-cache hit rate calculator for xAI Grok API (https://api.x.ai/v1).

export function summarizeRuns(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    return { count: 0, median_ttft_ms: 0, p95_ttft_ms: 0, avg_tps: 0, cache_hit_ratio: 0 };
  }
  const ttfts = samples.map((s) => s.ttft_ms).sort((a, b) => a - b);
  const mid = Math.floor(ttfts.length / 2);
  const median = ttfts.length % 2 === 0 ? Math.round((ttfts[mid - 1] + ttfts[mid]) / 2) : ttfts[mid];
  const p95Idx = Math.min(ttfts.length - 1, Math.floor(ttfts.length * 0.95));

  const totalTps = samples.reduce((acc, s) => acc + (s.tokens_per_sec || 0), 0);
  const totalIn = samples.reduce((acc, s) => acc + (s.input_tokens || 0), 0);
  const totalCached = samples.reduce((acc, s) => acc + (s.cached_tokens || 0), 0);

  return {
    count: samples.length,
    median_ttft_ms: median,
    p95_ttft_ms: ttfts[p95Idx],
    avg_tps: Number((totalTps / samples.length).toFixed(1)),
    cache_hit_ratio: totalIn > 0 ? Number(((totalCached / totalIn) * 100).toFixed(1)) : 0
  };
}

export async function probeGrokStream({
  apiKey,
  baseUrl = process.env.XAI_BASE_URL || "https://api.x.ai/v1",
  model = "grok-4-fast",
  prompt = "Reply with exact JSON: {\"ok\":true}"
}) {
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const t0 = performance.now();
  let ttftMs = null;
  let chunks = 0;
  let inputTokens = 0;
  let cachedTokens = 0;
  let outputTokens = 0;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      stream: true,
      stream_options: { include_usage: true },
      messages: [{ role: "user", content: prompt }]
    }),
    signal: AbortSignal.timeout(30_000)
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }

  const decoder = new TextDecoder();
  let buffer = "";
  for await (const value of res.body) {
    if (ttftMs === null) {
      ttftMs = Math.round(performance.now() - t0);
    }
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:") || trimmed === "data: [DONE]") continue;
      try {
        const parsed = JSON.parse(trimmed.slice(5).trim());
        if (parsed?.choices?.[0]?.delta?.content) chunks += 1;
        if (parsed?.usage) {
          inputTokens = parsed.usage.prompt_tokens || 0;
          cachedTokens = parsed.usage.prompt_tokens_details?.cached_tokens || 0;
          outputTokens = parsed.usage.completion_tokens || chunks;
        }
      } catch {
        // ignore partial line
      }
    }
  }

  const totalMs = Math.max(1, Math.round(performance.now() - t0));
  const outCount = outputTokens || chunks || 1;
  const genWindowSec = Math.max(0.05, (totalMs - (ttftMs || 0)) / 1000);

  return {
    model,
    ttft_ms: ttftMs ?? totalMs,
    total_ms: totalMs,
    tokens_per_sec: Number((outCount / genWindowSec).toFixed(1)),
    input_tokens: inputTokens,
    cached_tokens: cachedTokens,
    output_tokens: outCount
  };
}
