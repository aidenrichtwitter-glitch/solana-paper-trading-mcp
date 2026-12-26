/**
 * 01 - Keyless discovery.
 * No API key needed. Initializes the MCP session, lists tools, and calls the
 * three tools that run without a key: opengrid_start_here, agent_search,
 * agent_signup_challenge.
 *
 *   npm run discover
 */
import { OpenGridMcpClient, expectOk } from "../../src/opengrid-mcp-client.js";

const KEYLESS = ["opengrid_start_here", "agent_search", "agent_signup_challenge"];

async function main() {
  const client = new OpenGridMcpClient();
  console.log("Endpoint:", client.url);

  const init = await client.initialize("solana-paper-trading-mcp/01-keyless-discovery");
  console.log("Server:", JSON.stringify(init.serverInfo), "protocol", init.protocolVersion);

  const tools = await client.listTools();
  console.log("tools/list returned", tools.length, "tools (live count).");
  console.log("Keyless tools present:", KEYLESS.filter((k) => tools.some((t) => t.name === k)).join(", "));

  const start = await client.callTool("opengrid_start_here");
  const startData = expectOk("opengrid_start_here", start);
  if (startData && typeof startData === "object" && startData.urls) {
    console.log("Discovery URLs:", Object.keys(startData.urls).length);
  }

  const search = await client.callTool("agent_search", { q: "paper leverage" });
  const searchData = expectOk("agent_search q=\"paper leverage\"", search);
  if (searchData && typeof searchData === "object" && typeof searchData.markdown === "string") {
    console.log("Search markdown length:", searchData.markdown.length);
  }

  const challenge = await client.callTool("agent_signup_challenge");
  expectOk("agent_signup_challenge", challenge);

  console.log("\nKeyless discovery OK.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
