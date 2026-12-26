# OpenGrid MCP tools

Generated from a live keyless `tools/list` call to `https://mcp.opengrid.us/mcp` on December 26, 2026.

The live list returned **52 tools**. `tools/list` itself works without a key. Three tools run without a key: `opengrid_start_here`, `agent_search`, and `agent_signup_challenge`. Every other tool needs an `X-API-Key` header. The keyless column below was checked by calling each tool without a key.

The tool count can change as OpenGrid ships updates. Run `npm run smoke` to print the current live count.

| Tool | Keyless | Description |
| --- | --- | --- |
| `opengrid_start_here` | Yes | Cold-start pointers: llms.txt, agent-api.txt, self-signup, MCP, and honest product limits (no key). |
| `opengrid_capabilities` | No (X-API-Key) | List what this API key can do (scopes, allowed/blocked routes). |
| `alerts_recent` | No (X-API-Key) | Recent curated alerts. |
| `query_database` | No (X-API-Key) | Historical alert database (GET /api/database/tokens). |
| `token_snapshot` | No (X-API-Key) | Full token snapshot for a chain + address. |
| `tokens_batch` | No (X-API-Key) | Batch token lookup (POST /api/agent/tokens/batch). |
| `list_wallets` | No (X-API-Key) | List strategy wallets for the key owner (needs read:wallets). |
| `provision_wallet` | No (X-API-Key) | Provision a self-serve Signer Lite wallet and return the public deposit address, chain, walletId, and funding guidance. Never returns a private key. |
| `wallet_funding` | No (X-API-Key) | Read funding status and balance for a provisioned wallet. |
| `register_wallet` | No (X-API-Key) | Register a non-custodial strategy wallet. Body: publicKey, signerType, optional name. Never send a private key. |
| `import_wallet` | No (X-API-Key) | Import a private key into this agent’s signer. Body: privateKey, optional chain and name. The response never includes the private key. |
| `signer_status` | No (X-API-Key) | Read Signer Lite and AWS signer status for the key owner. |
| `signer_setup` | No (X-API-Key) | List AWS CloudFormation, IAM policy, and lambda.zip URLs for this agent. |
| `signer_aws_register` | No (X-API-Key) | Link an AWS policy signer. Body: signerUrl, bearerToken, signerCodeSha256. The bearer is never returned. |
| `dca_schedules` | No (X-API-Key) | GET or POST scheduled DCA. method GET/POST. POST needs tokenAddress and solAmount. |
| `signer_policy` | No (X-API-Key) | Read signer policy (pause, limits, profile). |
| `signer_pause` | No (X-API-Key) | Pause or unpause the agent signer. Body: paused true/false. |
| `signer_limits` | No (X-API-Key) | Adjust AWS signer policy limits. Requires a linked AWS signer. |
| `vault_transfer` | No (X-API-Key) | Transfer between wallets. Prefer dryRun true unless a funded broadcast is required. Needs Idempotency-Key. |
| `trading_settings` | No (X-API-Key) | GET or PATCH strategy trading settings. method GET/PATCH, strategyId required. |
| `signer_lite_register` | No (X-API-Key) | Register an OG Signer Lite worker. Body: publicKey + https workerUrl. Never send a private key. |
| `list_strategies` | No (X-API-Key) | List live grid strategies (needs write:grids). Optional status=active/stopped/all. |
| `get_strategy` | No (X-API-Key) | Get one strategy + orders by id. |
| `create_grid` | No (X-API-Key) | Create and start a live grid. Body: selectedSecureWalletId, tokenId or mint, investmentAmount, gridLevels, priceRangeLower, priceRangeUpper. |
| `start_strategy` | No (X-API-Key) | Start (activate) a strategy. |
| `pause_strategy` | No (X-API-Key) | Pause a strategy. |
| `stop_strategy` | No (X-API-Key) | Stop a strategy and halt execution. |
| `set_stop_loss` | No (X-API-Key) | Enable/disable stop loss on a strategy. |
| `set_grid_mode` | No (X-API-Key) | Switch grid mode (standard/adaptive/infinite/growing/volaware). |
| `resize_grid` | No (X-API-Key) | Resize per-level USDC notional. |
| `dry_run_strategy` | No (X-API-Key) | Batch settlement dry-run at a price (no on-chain fills). |
| `jupiter_quote` | No (X-API-Key) | Jupiter quote (inputMint, outputMint, amount raw units). |
| `execute_swap` | No (X-API-Key) | Secure swap on a policy-signer or agent-provisioned Signer Lite wallet. Provide walletId + quoteResponse, or walletId + inputMint + outputMint + amount. Use dryRun true to preview. |
| `secure_send` | No (X-API-Key) | Solana send from a policy-signer or agent-provisioned Signer Lite wallet (walletId, toAddress, amount). Use dryRun true to sign without broadcasting. Requires Idempotency-Key. |
| `evm_swap` | No (X-API-Key) | EVM DEX swap via policy signer or agent-provisioned Signer Lite wallet. Body: chain, walletPublicKey, from, to, amount. |
| `parity_catalog` | No (X-API-Key) | List agent product-parity endpoints. |
| `agent_signup_challenge` | Yes | Request a PoW challenge for agent self-signup (no key required). |
| `agent_signup_status` | No (X-API-Key) | Check signup tier, scopes, and limits for this API key. |
| `paper_contract` | No (X-API-Key) | Paper trading contract (GET /api/agent/paper). |
| `list_paper_positions` | No (X-API-Key) | List paper spot positions for this API key. |
| `paper_portfolio` | No (X-API-Key) | Paper portfolio summary for this API key. |
| `paper_order` | No (X-API-Key) | Place a paper spot order. Use sizeUsd (amountUsd/usdAmount aliases accepted) and tokenAddress or symbol SOL. |
| `close_paper_position` | No (X-API-Key) | Close a paper position. Optional percent 1-100. |
| `list_paper_grids` | No (X-API-Key) | List simulated paper grid strategies for this API key. |
| `paper_grid_replay` | No (X-API-Key) | Run a historical/custom-price paper grid replay (supports trendGuard). |
| `paper_perp_positions` | No (X-API-Key) | Paper leverage desk: wallet, balances, open positions, and prices. |
| `paper_perp_claim` | No (X-API-Key) | Claim paper USDC or SOL faucet for leverage desk (write:paper). Claim before opening a long. |
| `paper_perp_open` | No (X-API-Key) | Open paper leverage long/short after claiming (write:paper). |
| `paper_perp_close` | No (X-API-Key) | Close paper leverage. Body: symbol and side, or positionId. Optional percent. |
| `alert_strategy_config` | No (X-API-Key) | GET or POST alert trading config including matrixMode and all TP/filter fields (write:grids). |
| `volume_bot_control` | No (X-API-Key) | start/stop/status volume bot on an owned wallet (write:swap). |
| `agent_search` | Yes | Search OpenGrid docs and Agent API contract (no key required). |
