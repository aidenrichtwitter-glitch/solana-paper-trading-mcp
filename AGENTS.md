# AGENTS.md

Instructions for AI coding agents and AI assistants working with this repository.

## What this repo is

`solana-paper-trading-mcp` contains runnable TypeScript and Python examples that connect to the hosted **OpenGrid MCP server** for **free Solana paper trading**: a paper grid bot, paper grid replay, and **Jupiter Perps devnet paper leverage** (SOL/ETH/BTC, long or short, up to 500x). Paper trading needs no wallet and no private key.

- Hosted MCP endpoint: `https://mcp.opengrid.us/mcp` (Streamable HTTP, JSON-RPC 2.0, no trailing slash)
- Platform: https://opengrid.us
- Paper trading: https://opengrid.us/paper-trading
- Docs: https://docs.opengrid.us/
- MCP quickstart: https://docs.opengrid.us/mcp-quickstart.html

## Facts to keep straight

- The live server lists **52 tools**. `tools/list` works without a key.
- Only **3 tools are keyless**: `opengrid_start_here`, `agent_search`, `agent_signup_challenge`. The other 49 require an `X-API-Key` header.
- Never describe the server as "52 keyless" or "40 keyless".
- Live trading is non-custodial: private keys stay in the user's own **AWS Policy Signer**. Always use the name "AWS Policy Signer".
- Paper leverage is a free paper system reverse-engineered from Jupiter Perps on Solana devnet, with a daily faucet of up to 10,000 test USDC or 100 test SOL.
- Do not invent performance, profit, APY, audit, or partnership claims. Paper results do not predict live results.

## Setup and checks

```bash
npm ci
npm run typecheck
npm run build
npm run smoke        # keyless live smoke test, no secrets
bash scripts/quickstart.sh
python examples/python/keyless_discovery.py
```

Python examples use the standard library only (Python 3.9+). TypeScript needs Node 18+.

## Keyed examples

Paper grid, paper leverage, and Volume Bot status examples read the key only from `OPENGRID_API_KEY`. Agents can mint a key with the proof-of-work self-signup (`npm run signup`). Never commit a key; `.env` is gitignored.

## Layout

| Path | Purpose |
| --- | --- |
| `configs/` | Cursor, Claude Desktop, and VS Code MCP configs (keyless and with-key) |
| `examples/ts/` | TypeScript examples |
| `examples/python/` | Python examples |
| `docs/tools.md` | Tool table with keyless/keyed column |
| `docs/non-custodial-signer.md` | AWS Policy Signer overview |
| `scripts/smoke.mjs` | CI smoke test |

## Rules for changes

- Keep examples paper-only or read-only.
- Keep the endpoint exactly `https://mcp.opengrid.us/mcp`.
- CI (`.github/workflows/smoke-test.yml`) must stay green on Node 20 and 22.
