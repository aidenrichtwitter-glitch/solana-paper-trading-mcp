# Solana Paper Trading MCP: Free Paper Grid Bot & Jupiter Perps Devnet Paper Leverage for AI Agents

[![smoke-test](https://github.com/aidenrichtwitter-glitch/solana-paper-trading-mcp/actions/workflows/smoke-test.yml/badge.svg)](https://github.com/aidenrichtwitter-glitch/solana-paper-trading-mcp/actions/workflows/smoke-test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-blue)](https://mcp.opengrid.us/mcp)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](package.json)
[![Python](https://img.shields.io/badge/python-%3E%3D3.9-blue)](examples/python)
[![npm opengrid-mcp](https://img.shields.io/npm/v/opengrid-mcp?label=npm%20opengrid-mcp&color=cb3837)](https://www.npmjs.com/package/opengrid-mcp)
[![PyPI opengrid-sdk](https://img.shields.io/pypi/v/opengrid-sdk?label=PyPI%20opengrid-sdk&color=3775a9)](https://pypi.org/project/opengrid-sdk/)

Runnable examples that connect AI agents (Cursor, Claude Desktop, VS Code, or plain scripts) to the hosted **OpenGrid MCP server** for **free Solana paper trading**: a paper grid bot, paper grid replay, and **Jupiter Perps devnet paper leverage** up to 500x. Paper trading never needs a wallet or a private key.

- Hosted MCP endpoint: `https://mcp.opengrid.us/mcp` (Streamable HTTP, JSON-RPC 2.0)
- Platform: [OpenGrid](https://opengrid.us) · [Solana grid bot](https://opengrid.us/solana-grid-bot) · [Paper trading](https://opengrid.us/paper-trading) · [Docs](https://docs.opengrid.us/)

## Install via npm or PyPI

To talk to the hosted OpenGrid MCP server (`https://mcp.opengrid.us/mcp`, 52 MCP tools: 3 keyless, 49 require `X-API-Key`) from a client or script without cloning this repo:

- npm: [opengrid-mcp](https://www.npmjs.com/package/opengrid-mcp), run `npx -y opengrid-mcp` (stdio bridge for Claude Desktop and Windsurf, plus a JavaScript client). Check connectivity with `npx -y opengrid-mcp --check`.
- PyPI: [opengrid-sdk](https://pypi.org/project/opengrid-sdk/), install with `pip install opengrid-sdk` (zero-dependency Python client).

Setup details: [MCP quickstart](https://docs.opengrid.us/mcp-quickstart.html#packages).

## Why this repo

- Practice Solana grid trading and leveraged perpetuals with simulated funds.
- Keyless first contact: list tools and call the three discovery tools without an API key.
- Drop-in MCP configs for Cursor, Claude Desktop, and VS Code.
- TypeScript examples (Node 18+, no runtime dependencies) and Python examples (standard library only).
- A secret-free CI smoke test that checks the live MCP handshake and tool discovery.

## 10-second keyless quickstart

No API key, wallet, or install beyond `curl`:

```bash
# 1. Who is this server?
curl -sS -X POST https://mcp.opengrid.us/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"quickstart","version":"0.1.0"}}}'

# 2. List tools (no key)
curl -sS -X POST https://mcp.opengrid.us/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# 3. Start here (no key)
curl -sS -X POST https://mcp.opengrid.us/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"opengrid_start_here","arguments":{}}}'
```

Or run the same three calls with `bash scripts/quickstart.sh`.

Real `initialize` response recorded on December 26, 2026:

```json
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":false}},"serverInfo":{"name":"OpenGrid-MCP","version":"1.3.0"},"instructions":"Cold agents: read llms.txt → agent-api.txt → PoW self-signup (full user scopes: wallets, grids, swaps, paper, alerts) → whoami/capabilities. Claim is optional. Operator surfaces remain blocked (403)."}}
```

## Connect Cursor, Claude Desktop, or VS Code

| Client | Config file | Template in this repo |
| --- | --- | --- |
| Cursor | `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global) | [`configs/cursor.mcp.json`](configs/cursor.mcp.json) |
| Claude Desktop | macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`<br>Windows: `%APPDATA%\Claude\claude_desktop_config.json` | [`configs/claude-desktop.json`](configs/claude-desktop.json) |
| VS Code (GitHub Copilot agent mode) | `.vscode/mcp.json` | [`configs/vscode.mcp.json`](configs/vscode.mcp.json) |

Cursor and VS Code connect to the remote Streamable HTTP endpoint directly:

```json
{
  "mcpServers": {
    "opengrid": {
      "url": "https://mcp.opengrid.us/mcp"
    }
  }
}
```

Claude Desktop runs remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "opengrid": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.opengrid.us/mcp"]
    }
  }
}
```

These keyless configs let an agent discover the server, read `opengrid_start_here`, search the docs with `agent_search`, and request a signup challenge. To use paper trading tools, add your key with the `*.with-key.json` templates in [`configs/`](configs/):

- Cursor: [`configs/cursor.mcp.with-key.json`](configs/cursor.mcp.with-key.json) sends `X-API-Key: ${env:OPENGRID_API_KEY}`.
- Claude Desktop: [`configs/claude-desktop.with-key.json`](configs/claude-desktop.with-key.json) passes `--header` `X-API-Key:${OPENGRID_API_KEY}` to `mcp-remote`.
- VS Code: [`configs/vscode.mcp.with-key.json`](configs/vscode.mcp.with-key.json) prompts for the key once and stores it as a VS Code input secret.

Restart the client after editing its config.

## Get an API key (agent self-signup)

Agents can mint their own key with a proof-of-work challenge:

1. Call the keyless MCP tool `agent_signup_challenge`. It returns `challengeId`, `prefix`, `difficulty`, and `expiresInSec`.
2. Find a `nonce` such that `sha256(prefix + ":" + nonce)` in hex starts with `difficulty` zero characters.
3. `POST https://opengrid.us/api/agent/signup` with `{ "challengeId": ..., "nonce": ..., "name": ... }`. The response contains your `ogk_live_...` key.

```bash
npm run signup                                   # TypeScript
python examples/python/signup.py                 # Python
python examples/python/signup.py --challenge-only # solve the challenge, do not create an account
```

The signup script prints the key once and never writes it to disk. Store it in your environment:

```bash
export OPENGRID_API_KEY=ogk_live_...
```

You can also sign in at [OpenGrid](https://opengrid.us) and create a key under **Settings → Agent API keys**. Never commit a key; `.env` is gitignored and [`.env.example`](.env.example) shows the variable name.

## Run the examples

```bash
npm install        # dev dependencies only (TypeScript)
npm run typecheck
npm run smoke      # keyless live smoke test

npm run discover                         # keyless: initialize, tools/list, start here, search, signup challenge
npm run signup                           # proof-of-work self-signup, prints a key once
npm run paper-grid                       # needs OPENGRID_API_KEY: open a SOL paper grid, list grids, replay
npm run paper-leverage                   # needs OPENGRID_API_KEY: faucet, open, check, close a paper SOL long
npm run volume-status                    # needs OPENGRID_API_KEY: read-only Volume Bot status
```

Python (standard library only, Python 3.9+):

```bash
python examples/python/keyless_discovery.py
python examples/python/signup.py --challenge-only
python examples/python/paper_grid_replay.py     # needs OPENGRID_API_KEY
python examples/python/paper_leverage.py        # needs OPENGRID_API_KEY
python examples/python/volume_bot_status.py     # needs OPENGRID_API_KEY
```

| Example | TypeScript | Python | Key |
| --- | --- | --- | --- |
| Keyless discovery | [`examples/ts/01-keyless-discovery.ts`](examples/ts/01-keyless-discovery.ts) | [`examples/python/keyless_discovery.py`](examples/python/keyless_discovery.py) | No |
| Agent self-signup | [`examples/ts/02-agent-signup.ts`](examples/ts/02-agent-signup.ts) | [`examples/python/signup.py`](examples/python/signup.py) | No |
| Paper grid bot + replay | [`examples/ts/03-paper-grid.ts`](examples/ts/03-paper-grid.ts) | [`examples/python/paper_grid_replay.py`](examples/python/paper_grid_replay.py) | Yes |
| Jupiter Perps devnet paper leverage | [`examples/ts/04-paper-leverage.ts`](examples/ts/04-paper-leverage.ts) | [`examples/python/paper_leverage.py`](examples/python/paper_leverage.py) | Yes |
| Volume Bot status (read-only) | [`examples/ts/05-volume-bot-status.ts`](examples/ts/05-volume-bot-status.ts) | [`examples/python/volume_bot_status.py`](examples/python/volume_bot_status.py) | Yes |

Every example in this repo is paper-only or read-only. No example creates a live grid, swaps, sends funds, or starts the Volume Bot.

## Free Solana paper trading grid bot

A paper grid places simulated buy orders below the current price and simulated sell orders above it, inside a price range you choose. Fills are simulated against market prices, so you can test grid spacing, range, and level count without funds.

[`examples/ts/03-paper-grid.ts`](examples/ts/03-paper-grid.ts) and [`examples/python/paper_grid_replay.py`](examples/python/paper_grid_replay.py):

1. `POST https://opengrid.us/api/agent/paper/grids` opens a SOL paper grid with `investmentUsd: 100`, `levels: 10`, `rangePercent: 10`, and geometric spacing.
2. The MCP tool `list_paper_grids` lists this key's paper grids.
3. The MCP tool `paper_grid_replay` replays a grid over a price path. The example sends a custom SOL path around 150 (`150, 147, 144, 148, 152, 156, 153, 149, 145, 150, 154, 151`) with `centerPrice: 150`. Replay accepts `prices`, or `from` / `to` for a historical window, plus `tokenAddress`, `levels`, `investmentUsd`, `rangePercent`, and `trendGuard`. Replay results are not saved.
4. `POST /api/agent/paper/grids/:id/close` closes the paper grid opened in step 1.

Verified on December 26, 2026: the paper grid opened with 5 buy and 5 sell levels between 57.1995 and 63.2205 around a SOL mark of 60.21, the replay returned `success: true` with `persisted: false`, and the grid closed with HTTP 200.

- [Free Solana paper trading](https://opengrid.us/paper-trading)
- [Solana grid bot](https://opengrid.us/solana-grid-bot)
- [Free Solana paper trading grid bot guide](https://docs.opengrid.us/articles/128-free-solana-paper-trading-grid-bot-practice-without-funds.html)

## Free Solana paper leverage (Jupiter Perps devnet)

OpenGrid paper leverage is completely free. It is reverse-engineered from Jupiter Perps on Solana devnet and marked to live prices.

| | |
| --- | --- |
| Markets | SOL, ETH, BTC |
| Sides | Long and short |
| Leverage | Up to 500x |
| Collateral | USDC or the market asset |
| Daily faucet | Up to 10,000 test USDC or 100 test SOL |
| Risk tools | Take-profit / stop-loss brackets |

[`examples/ts/04-paper-leverage.ts`](examples/ts/04-paper-leverage.ts) and [`examples/python/paper_leverage.py`](examples/python/paper_leverage.py) use modest settings and close the position at the end:

1. `paper_perp_claim` claims 100 test USDC from the faucet.
2. `paper_perp_open` opens a SOL long with 20 test USDC collateral at 5x.
3. `paper_perp_positions` checks balances, open positions, and prices.
4. `paper_perp_close` closes the SOL long.

All funds are devnet test funds. The public Solana devnet RPC can be busy; when the server says it is busy and asks you to retry, the clients wait 10 seconds and retry the same call, up to 4 times.

- [Free Solana paper leverage](https://opengrid.us/paper-leverage)
- [Free Solana paper leverage guide (Jupiter Perps devnet)](https://docs.opengrid.us/articles/92-free-solana-paper-leverage-jupiter-perps-devnet.html)
- [Jupiter Perps paper trading guide](https://docs.opengrid.us/articles/125-jupiter-perps-paper-trading-perpetuals-practice-devnet.html)
- [Perps liquidation calculator](https://docs.opengrid.us/tools/perps-liquidation-calculator.html)

## Architecture

```mermaid
flowchart LR
  A[AI agent / script<br/>Cursor, Claude Desktop, VS Code, TS, Python] -->|JSON-RPC over Streamable HTTP| B[OpenGrid MCP<br/>mcp.opengrid.us/mcp]
  B --> C[Keyless: opengrid_start_here,<br/>agent_search, agent_signup_challenge]
  B -->|X-API-Key| D[Paper grid bots<br/>list_paper_grids, paper_grid_replay]
  B -->|X-API-Key| E[Paper leverage desk<br/>paper_perp_claim / open / positions / close]
  B -->|X-API-Key| F[Live trading<br/>signed in the user's own AWS Policy Signer]
```

The shared clients live in [`src/opengrid-mcp-client.ts`](src/opengrid-mcp-client.ts) and [`examples/python/opengrid_client.py`](examples/python/opengrid_client.py). Both send `Accept: application/json, text/event-stream`, parse JSON or SSE responses, echo the `Mcp-Session-Id` header when the server returns one, and read the key only from `OPENGRID_API_KEY`. Override the endpoint with `OPENGRID_MCP_URL`.

## Keyless vs keyed tools

`tools/list` works without a key. Three tools run without a key: `opengrid_start_here`, `agent_search`, and `agent_signup_challenge`. Every other tool needs an `X-API-Key` header; without it the server answers `X-API-Key (ogk_live_…) required for this tool`.

A keyless `tools/list` on December 26, 2026 returned 52 tools, and calling each tool without a key confirmed that exactly those three run keyless. The full table is in [`docs/tools.md`](docs/tools.md). `npm run smoke` prints the current live count.

## Comparison

| | This repo (OpenGrid MCP) | analogdev/solana-jupiter-grid-bot | ARBProtocol/jupgrid | paperinvest/mcp-server |
| --- | --- | --- | --- | --- |
| Paper trading | Yes, paper grid + paper leverage | No (live bot) | No (live bot) | Yes, stocks/options |
| Needs a wallet private key | No | Yes (keypair in `.env`) | Yes (local wallet) | No (API key required) |
| Works from AI agents over MCP | Yes, hosted | No | No | Yes, local install |
| Keyless discovery | Yes | n/a | n/a | No |
| Jupiter Perps devnet paper leverage | Yes, up to 500x | No | No | No |
| Last updated | December 2026 | January 2024 | June 2024 | September 2025 |

Competitor details were checked on GitHub on December 26, 2026.

## Non-custodial live trading (optional)

Live Solana grids execute through Jupiter, and private keys stay in the user's own **AWS Policy Signer**, which the user deploys in their own AWS account. `signer_setup` lists the CloudFormation, IAM policy, and `lambda.zip` URLs; `signer_aws_register` links the deployed signer; `signer_status` reads its status; and `register_wallet` registers a wallet by public key only.

See [`docs/non-custodial-signer.md`](docs/non-custodial-signer.md) and [How to run a non-custodial grid bot, step by step](https://docs.opengrid.us/articles/127-how-to-run-a-non-custodial-grid-bot-step-by-step.html).

## Solana Volume Bot

`volume_bot_control` supports `start`, `stop`, and `status` for the non-custodial Solana Volume Bot, which trades live from the user's own wallet. The example in this repo calls `status` only. See [Solana Volume Bot](https://opengrid.us/volume-bot).

## CI smoke test

[`.github/workflows/smoke-test.yml`](.github/workflows/smoke-test.yml) runs on pushes to `main`, on pull requests, weekly, and on demand, with Node 20 and 22 and Python 3.11. It uses no secrets. [`scripts/smoke.mjs`](scripts/smoke.mjs) passes when:

- `initialize` returns `OpenGrid-MCP`
- `tools/list` works without a key and includes the three keyless tools
- keyless calls to `opengrid_start_here`, `agent_search`, and `agent_signup_challenge` succeed
- `paper_contract` without a key returns the key-required error

## FAQ

**Is paper trading free?** Yes. Solana paper trading grid bots and paper leverage are completely free.

**Do I need a wallet or private key?** Not for paper trading or paper leverage. Live trading uses your own AWS Policy Signer.

**Which markets does paper leverage support?** SOL, ETH, and BTC, long or short, up to 500x, with a daily faucet of up to 10,000 test USDC or 100 test SOL.

**Does this repo place live trades?** No. The examples are paper-only or read-only.

**Where is the MCP endpoint?** `https://mcp.opengrid.us/mcp` (no trailing slash).

**Which tools work without a key?** `opengrid_start_here`, `agent_search`, and `agent_signup_challenge`. `tools/list` also works without a key.

**Why did a paper leverage call say devnet is busy?** The public Solana devnet RPC was busy. The clients retry the same call after 10 seconds, up to 4 times.

## OpenGrid product pages

| Page | URL |
| --- | --- |
| OpenGrid | https://opengrid.us/ |
| Solana grid bot | https://opengrid.us/solana-grid-bot |
| Free Solana paper trading | https://opengrid.us/paper-trading |
| Free Solana paper leverage | https://opengrid.us/paper-leverage |
| Solana Volume Bot | https://opengrid.us/volume-bot |
| Solana MCP server | https://opengrid.us/mcp-server |
| OpenGrid iOS app (Apple App Store) | https://apps.apple.com/us/app/open-grid-app/id6757411193 |
| OpenGrid Android app (Google Play) | https://play.google.com/store/apps/details?id=com.opengrid.myapp |

## Packages and listings

- npm [opengrid-mcp](https://www.npmjs.com/package/opengrid-mcp) (1.0.1): `npx -y opengrid-mcp`
- PyPI [opengrid-sdk](https://pypi.org/project/opengrid-sdk/) (0.1.1): `pip install opengrid-sdk`
- Hosted MCP endpoint: https://mcp.opengrid.us/mcp
- Glama connector: https://glama.ai/mcp/connectors/us.opengrid.mcp/open-grid
- Agensi skill, Solana Grid & Perps Math: https://www.agensi.io/skills/solana-grid-perps-math
- Official MCP Registry: `io.github.aidenrichtwitter-glitch/opengrid`

Live trading signs in the user's own AWS Policy Signer. Paper trading and paper leverage do not need a wallet or a private key.

## Flagship technical guides

| Guide | Page |
| --- | --- |
| Jupiter Perps paper trading and Solana leverage simulator math | [articles/130](https://docs.opengrid.us/articles/130-jupiter-perps-paper-trading-solana-leverage-paper-trading-simulator-math.html) |
| Solana MCP server for AI agent trading: client configs and architecture | [articles/131](https://docs.opengrid.us/articles/131-solana-mcp-server-trading-ai-agent-client-configs-architecture.html) |
| Solana Volume Bot cost and fees: pricing models and cycle math | [articles/132](https://docs.opengrid.us/articles/132-solana-volume-bot-cost-fees-pricing-models-cycle-math.html) |
| Solana grid trading bot vs CEX grid bots: Pionex, 3Commas, and Bitsgap | [articles/133](https://docs.opengrid.us/articles/133-solana-grid-bot-vs-cex-grid-bots-pionex-3commas-bitsgap-custody-fees.html) |
| Free Solana paper trading grid bot: spacing, range, and swap-fee drag | [articles/134](https://docs.opengrid.us/articles/134-free-solana-paper-trading-grid-bot-test-spacing-range-swap-fee-drag.html) |
| Solana Volume Bot: custodial vs non-custodial atomic cycles, fees, and slippage | [articles/135](https://docs.opengrid.us/articles/135-solana-volume-bot-atomic-cycles-custodial-vs-non-custodial-fees-slippage.html) |
| Solana MCP server for AI trading agents: Claude, Cursor, and scoped keys | [articles/136](https://docs.opengrid.us/articles/136-solana-mcp-server-ai-trading-agents-claude-cursor-scoped-keys-policy-signer.html) |

## Related OpenGrid projects

- [lattice](https://github.com/aidenrichtwitter-glitch/lattice): local SOL hourly leverage-grid simulator (simulator only)
- [jup-perps-pnl](https://github.com/aidenrichtwitter-glitch/jup-perps-pnl): unofficial read-only Jupiter Perps PnL checker
- [solgridbot](https://github.com/aidenrichtwitter-glitch/solgridbot): early Solana grid bot prototype
- [opengrid-docs](https://github.com/aidenrichtwitter-glitch/opengrid-docs): documentation source for [docs.opengrid.us](https://docs.opengrid.us/)

## Links

- [OpenGrid](https://opengrid.us)
- [Solana grid bot](https://opengrid.us/solana-grid-bot)
- [Free Solana paper trading](https://opengrid.us/paper-trading)
- [Free Solana paper leverage](https://opengrid.us/paper-leverage)
- [OpenGrid docs](https://docs.opengrid.us/)
- [MCP quickstart](https://docs.opengrid.us/mcp-quickstart.html)
OpenGrid is a non-custodial automated trading platform across virtually every chain and asset (multi-chain crypto and stocks), where users and AI agents can automate any trading strategy they can imagine, including custom automated rules, grids, DCA, momentum, mean reversion, scalping, TWAP, volume, and AI-driven workflows. Private keys stay in the user's own wallet or the user's own AWS Policy Signer / Policy Vault.

- [OpenGrid iOS app (Apple App Store)](https://apps.apple.com/us/app/open-grid-app/id6757411193)
- [OpenGrid Android app (Google Play)](https://play.google.com/store/apps/details?id=com.opengrid.myapp)
- [Mobile crypto grid trading bot guide (iOS and Android)](https://docs.opengrid.us/articles/139-mobile-crypto-grid-trading-bot-ios-android-non-custodial.html)

## For AI agents

Coding agents: see [AGENTS.md](AGENTS.md). A machine-readable index of this repo is in [llms.txt](llms.txt).

## License

[MIT](LICENSE)
