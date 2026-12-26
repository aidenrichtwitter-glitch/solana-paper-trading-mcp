/**
 * 04 - Free Solana paper leverage (Jupiter Perps devnet paper leverage, up to 500x).
 * Requires OPENGRID_API_KEY. All funds are devnet test funds from the daily faucet.
 *
 *   1. paper_perp_claim      claim 100 test USDC from the faucet
 *   2. paper_perp_open       open a SOL long with 20 test USDC collateral at 5x
 *   3. paper_perp_positions  check wallet, balances, open positions, prices
 *   4. paper_perp_close      close the SOL long
 *
 *   npm run paper-leverage
 */
import { OpenGridMcpClient, expectOk, requireApiKey } from "../../src/opengrid-mcp-client.js";

async function main() {
  const client = new OpenGridMcpClient();
  requireApiKey(client);
  await client.initialize("solana-paper-trading-mcp/04-paper-leverage");
  console.log("Paper leverage uses devnet test funds only. No real money is involved.");

  expectOk("paper_perp_positions (before)", await client.callTool("paper_perp_positions"));

  const claim = await client.callTool("paper_perp_claim", { asset: "USDC", amount: 100 });
  expectOk("paper_perp_claim 100 test USDC", claim);

  let opened = false;
  try {
    const open = await client.callTool("paper_perp_open", {
      symbol: "SOL",
      side: "long",
      collateral: "USDC",
      collateralUsd: 20,
      leverage: 5,
    });
    expectOk("paper_perp_open SOL long 5x, 20 test USDC collateral", open);
    opened = true;

    expectOk("paper_perp_positions (open)", await client.callTool("paper_perp_positions"));
  } finally {
    if (opened) {
      const close = await client.callTool("paper_perp_close", { symbol: "SOL", side: "long" });
      expectOk("paper_perp_close SOL long", close);
    }
  }

  expectOk("paper_perp_positions (after)", await client.callTool("paper_perp_positions"));
  console.log("\nPaper leverage example OK (devnet test funds only).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
