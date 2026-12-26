/**
 * 03 - Free Solana paper trading grid bot + paper grid replay.
 * Requires OPENGRID_API_KEY. Simulated funds only: nothing here touches a wallet.
 *
 *   1. POST /api/agent/paper/grids        open a SOL paper grid (simulated)
 *   2. list_paper_grids (MCP)             list this key's paper grids
 *   3. paper_grid_replay (MCP)            replay the grid over a custom price path
 *   4. POST /api/agent/paper/grids/:id/close   close the paper grid opened in step 1
 *
 *   npm run paper-grid
 */
import { OpenGridMcpClient, expectOk, printJson, requireApiKey } from "../../src/opengrid-mcp-client.js";

async function main() {
  const client = new OpenGridMcpClient();
  requireApiKey(client);
  await client.initialize("solana-paper-trading-mcp/03-paper-grid");

  const gridBody = {
    symbol: "SOL",
    investmentUsd: 100,
    levels: 10,
    rangePercent: 10,
    spacing: "geometric",
    name: "solana-paper-trading-mcp example",
  };
  const opened = await client.rest("POST", "/api/agent/paper/grids", gridBody);
  printJson("POST /api/agent/paper/grids (paper, simulated)", opened.data);
  const grid = opened.data?.grid ?? opened.data?.paperGrid ?? opened.data;
  const gridId: string | undefined = grid?.id ?? grid?.gridId ?? opened.data?.id;
  if (opened.status >= 300) {
    console.error("Opening the paper grid failed: HTTP", opened.status);
    process.exit(1);
  }

  try {
    expectOk("list_paper_grids", await client.callTool("list_paper_grids"));

    // Custom price path: SOL oscillates around 150 so the grid sees crossings.
    const path = [150, 147, 144, 148, 152, 156, 153, 149, 145, 150, 154, 151];
    const replay = await client.callTool("paper_grid_replay", {
      prices: path.map((price, i) => ({ t: 1700000000 + i * 60, price })),
      centerPrice: 150,
      levels: 10,
      investmentUsd: 100,
      rangePercent: 10,
    });
    expectOk("paper_grid_replay (custom SOL price path)", replay);
  } finally {
    if (gridId) {
      const closed = await client.rest("POST", "/api/agent/paper/grids/" + encodeURIComponent(gridId) + "/close", {});
      printJson("Closed paper grid " + gridId + " (HTTP " + closed.status + ")", closed.data);
    }
  }
  console.log("\nPaper grid example OK (simulated funds only).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
