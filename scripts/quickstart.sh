#!/usr/bin/env bash
# 10-second keyless quickstart for the hosted OpenGrid MCP server.
# No API key, no wallet, no install beyond curl.
set -euo pipefail

MCP_URL="${OPENGRID_MCP_URL:-https://mcp.opengrid.us/mcp}"
H_CT='Content-Type: application/json'
H_ACCEPT='Accept: application/json, text/event-stream'
UA='User-Agent: OpenGridAgent/1.0'

echo "# 1. initialize"
curl -sS -X POST "$MCP_URL" -H "$H_CT" -H "$H_ACCEPT" -H "$UA" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"quickstart","version":"0.1.0"}}}'
echo

echo "# 2. tools/list (no key)"
curl -sS -X POST "$MCP_URL" -H "$H_CT" -H "$H_ACCEPT" -H "$UA" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  | (command -v python3 >/dev/null && python3 -c 'import json,sys; t=json.load(sys.stdin)["result"]["tools"]; print(len(t), "tools:", ", ".join(x["name"] for x in t))' || cat)
echo

echo "# 3. opengrid_start_here (no key)"
curl -sS -X POST "$MCP_URL" -H "$H_CT" -H "$H_ACCEPT" -H "$UA" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"opengrid_start_here","arguments":{}}}'
echo
