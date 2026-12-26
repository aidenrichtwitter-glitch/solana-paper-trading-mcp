#!/usr/bin/env node
/**
 * Secret-free smoke test against the live hosted OpenGrid MCP server.
 * Passes when:
 *   - initialize returns serverInfo.name "OpenGrid-MCP"
 *   - tools/list works without a key and includes the three keyless tools
 *   - keyless calls to opengrid_start_here, agent_search, agent_signup_challenge succeed
 *   - paper_contract without a key returns the X-API-Key-required error
 * Prints the live tool count; never asserts a fixed number.
 */
const MCP_URL = process.env.OPENGRID_MCP_URL || "https://mcp.opengrid.us/mcp";
const KEYLESS = ["opengrid_start_here", "agent_search", "agent_signup_challenge"];
let sessionId = null;
let nextId = 1;
const failures = [];

function parseBody(text, contentType) {
  const t = text.trim();
  if (!t) return [];
  if (contentType.includes("text/event-stream") || /^(event|data):/m.test(t)) {
    return t.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).filter((p) => p && p !== "[DONE]").map((p) => JSON.parse(p));
  }
  const p = JSON.parse(t);
  return Array.isArray(p) ? p : [p];
}

async function rpc(method, params = {}) {
  const id = nextId++;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": "OpenGridAgent/1.0 (solana-paper-trading-mcp smoke)",
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  const res = await fetch(MCP_URL, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
  const sid = res.headers.get("mcp-session-id");
  if (sid) sessionId = sid;
  const frames = parseBody(await res.text(), res.headers.get("content-type") || "");
  const frame = frames.find((f) => f.id === id) ?? frames[0];
  if (!frame) throw new Error(method + ": empty response (HTTP " + res.status + ")");
  if (frame.error) throw new Error(method + ": JSON-RPC error " + JSON.stringify(frame.error));
  return frame.result;
}

function check(label, ok, detail = "") {
  console.log((ok ? "PASS " : "FAIL ") + label + (detail ? " - " + detail : ""));
  if (!ok) failures.push(label);
}

function textOf(result) {
  return (result?.content ?? []).map((c) => c.text ?? "").join("\n");
}

async function main() {
  console.log("Smoke test against", MCP_URL);

  const init = await rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "smoke", version: "0.1.0" } });
  check("initialize returns OpenGrid-MCP", init?.serverInfo?.name === "OpenGrid-MCP", JSON.stringify(init?.serverInfo));

  const tools = (await rpc("tools/list", {}))?.tools ?? [];
  const names = new Set(tools.map((t) => t.name));
  check("tools/list works without a key", tools.length > 0, "live tool count: " + tools.length);
  for (const k of KEYLESS) check("tools/list includes keyless tool " + k, names.has(k));

  const start = await rpc("tools/call", { name: "opengrid_start_here", arguments: {} });
  check("opengrid_start_here succeeds without a key", !start?.isError && textOf(start).length > 0);

  const search = await rpc("tools/call", { name: "agent_search", arguments: { q: "paper leverage" } });
  check("agent_search succeeds without a key", !search?.isError && textOf(search).length > 0);

  const ch = await rpc("tools/call", { name: "agent_signup_challenge", arguments: {} });
  let chOk = false;
  try {
    const d = JSON.parse(textOf(ch));
    chOk = !ch?.isError && Boolean(d.challengeId) && Boolean(d.prefix) && Number.isFinite(Number(d.difficulty));
  } catch {}
  check("agent_signup_challenge succeeds without a key", chOk);

  const keyed = await rpc("tools/call", { name: "paper_contract", arguments: {} });
  check("paper_contract without a key returns the key-required error", Boolean(keyed?.isError) && /X-API-Key/.test(textOf(keyed)), textOf(keyed).slice(0, 80));

  if (failures.length) {
    console.error("\n" + failures.length + " check(s) failed.");
    process.exit(1);
  }
  console.log("\nAll smoke checks passed.");
}

main().catch((err) => {
  console.error("Smoke test error:", err);
  process.exit(1);
});
