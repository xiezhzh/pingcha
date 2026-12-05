# PingCha (`pingcha`)

[![CI](https://github.com/xiezhzh/pingcha/actions/workflows/ci.yml/badge.svg)](https://github.com/xiezhzh/pingcha/actions/workflows/ci.yml)
[![xAI Grok](https://img.shields.io/badge/Target-api.x.ai%2Fv1-10b981)](https://api.x.ai/v1)
[![License: MIT](https://img.shields.io/badge/License-MIT-e6edf3.svg)](./LICENSE)

**PingCha** is a lightweight, zero-dependency Node.js 20+ CLI probe for measuring **Streaming Time-To-First-Token (TTFT)**, **tokens/sec decode throughput**, and **automatic prompt-cache hit ratios** (`cached_tokens`) on **xAI Grok (`https://api.x.ai/v1`)** and compatible SSE endpoints.

> Companion repository to **[UUOKC Agent](https://github.com/xiezhzh/uuokc_agent)** ([Live Workbench](https://api.xbti.top/uuokc_agent/)).

## Usage

```bash
git clone https://github.com/xiezhzh/pingcha.git
cd pingcha

# Run unit tests
npm test

# Dry-run sample telemetry output
node bin/pingcha.mjs --dry-run

# Live probe against xAI Grok API
XAI_API_KEY=xai-... node bin/pingcha.mjs --model grok-4-fast
```

## License

MIT &copy; [xiezhzh](https://github.com/xiezhzh) ([@xiexiaoerokc](https://x.com/xiexiaoerokc))
