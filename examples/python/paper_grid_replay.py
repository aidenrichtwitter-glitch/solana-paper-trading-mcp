#!/usr/bin/env python3
"""03 - Free Solana paper trading grid bot + paper grid replay (requires OPENGRID_API_KEY).

Simulated funds only: nothing here touches a wallet.

    1. POST /api/agent/paper/grids                  open a SOL paper grid
    2. list_paper_grids (MCP)                       list this key's paper grids
    3. paper_grid_replay (MCP)                      replay over a custom price path
    4. POST /api/agent/paper/grids/:id/close        close the paper grid from step 1

    python examples/python/paper_grid_replay.py
"""

import sys
import urllib.parse

from opengrid_client import OpenGridClient, expect_ok, print_json, require_api_key


def main() -> int:
    client = OpenGridClient()
    require_api_key(client)
    client.initialize()

    body = {
        "symbol": "SOL",
        "investmentUsd": 100,
        "levels": 10,
        "rangePercent": 10,
        "spacing": "geometric",
        "name": "solana-paper-trading-mcp python example",
    }
    status, opened = client.rest("POST", "/api/agent/paper/grids", body)
    print_json("POST /api/agent/paper/grids (paper, simulated)", opened)
    if status >= 300:
        print("Opening the paper grid failed: HTTP", status, file=sys.stderr)
        return 1
    grid = opened if isinstance(opened, dict) else {}
    inner = grid.get("grid") or grid.get("paperGrid") or grid
    grid_id = (inner.get("id") or inner.get("gridId") or grid.get("id")) if isinstance(inner, dict) else None

    rc = 0
    try:
        err, data, _ = client.call_tool("list_paper_grids")
        expect_ok("list_paper_grids", err, data)

        path = [150, 147, 144, 148, 152, 156, 153, 149, 145, 150, 154, 151]
        err, data, _ = client.call_tool(
            "paper_grid_replay",
            {
                "prices": [{"t": 1700000000 + i * 60, "price": p} for i, p in enumerate(path)],
                "centerPrice": 150,
                "levels": 10,
                "investmentUsd": 100,
                "rangePercent": 10,
            },
        )
        expect_ok("paper_grid_replay (custom SOL price path)", err, data)
    except SystemExit:
        rc = 1
        raise
    finally:
        if grid_id:
            st, closed = client.rest("POST", "/api/agent/paper/grids/{}/close".format(urllib.parse.quote(str(grid_id))), {})
            print_json("Closed paper grid {} (HTTP {})".format(grid_id, st), closed)
    print("\nPaper grid example OK (simulated funds only).")
    return rc


if __name__ == "__main__":
    sys.exit(main())
