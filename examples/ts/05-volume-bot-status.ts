/**
 * 05 - Solana Volume Bot status (read-only).
 * Requires OPENGRID_API_KEY. Calls volume_bot_control with action "status" only.
 * It never starts or stops the Volume Bot.
 *
 *   npm run volume-status
 */
import { OpenGridMcpClient, expectOk, requireApiKey } from "../../src/opengrid-mcp-client.js";

async function main() {
  const client = new OpenGridMcpClient();
  requireApiKey(client);
  await client.initialize("solana-paper-trading-mcp/05-volume-bot-status");

  const status = await client.callTool("volume_bot_control", { action: "status" });
  expectOk("volume_bot_control action=status (read-only)", status);
  console.log("\nVolume Bot status check OK. Nothing was started or stopped.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
