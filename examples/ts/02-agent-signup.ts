/**
 * 02 - Agent self-signup (proof of work).
 *
 *   1. agent_signup_challenge (keyless MCP tool) -> { challengeId, prefix, difficulty }
 *   2. find nonce where sha256(prefix + ":" + nonce) starts with "difficulty" zeros
 *   3. POST https://opengrid.us/api/agent/signup { challengeId, nonce, name }
 *      -> 201 { apiKey: "ogk_live_...", ... }
 *
 * The key is printed ONCE to stdout and never written to disk. Store it yourself:
 *   export OPENGRID_API_KEY=ogk_live_...
 *
 * Pass --challenge-only to stop after solving the challenge (no account is created).
 *
 *   npm run signup
 */
import { OpenGridMcpClient, solvePow } from "../../src/opengrid-mcp-client.js";

async function main() {
  const challengeOnly = process.argv.includes("--challenge-only");
  const client = new OpenGridMcpClient({ apiKey: "" });
  await client.initialize("solana-paper-trading-mcp/02-agent-signup");

  const res = await client.callTool("agent_signup_challenge");
  if (res.isError || !res.data || typeof res.data !== "object") {
    console.error("agent_signup_challenge failed:", res.text);
    process.exit(1);
  }
  const { challengeId, prefix, difficulty, expiresInSec } = res.data;
  console.log("Challenge:", JSON.stringify({ challengeId, prefix, difficulty, expiresInSec }));

  const t0 = Date.now();
  const nonce = await solvePow(String(prefix), Number(difficulty));
  console.log("Solved proof of work: nonce =", nonce, "(" + (Date.now() - t0) + " ms)");

  if (challengeOnly) {
    console.log("--challenge-only set: not creating an account.");
    return;
  }

  const name = process.env.OPENGRID_AGENT_NAME || "solana-paper-trading-mcp-example";
  const signup = await client.rest("POST", "/api/agent/signup", { challengeId, nonce, name });
  if (signup.status >= 300 || !signup.data || typeof signup.data !== "object") {
    console.error("Signup failed: HTTP", signup.status, JSON.stringify(signup.data).slice(0, 500));
    process.exit(1);
  }
  const key: string | undefined = signup.data.apiKey || signup.data.api_key || signup.data.key;
  const { apiKey, api_key, key: _k, ...rest } = signup.data;
  console.log("Signup HTTP", signup.status, JSON.stringify(rest, null, 2));
  if (!key) {
    console.error("Signup succeeded but no apiKey field was found in the response.");
    process.exit(1);
  }
  console.log("\nYour API key (shown once, not saved anywhere):\n");
  console.log("  " + key + "\n");
  console.log("Store it in your environment, never in git:\n  export OPENGRID_API_KEY=" + key);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
