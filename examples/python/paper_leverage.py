#!/usr/bin/env python3
"""04 - Free Solana paper leverage: Jupiter Perps devnet paper leverage, up to 500x.

Requires OPENGRID_API_KEY. All funds are devnet test funds from the daily faucet.

    1. paper_perp_claim      claim 100 test USDC
    2. paper_perp_open       SOL long, 20 test USDC collateral, 5x
    3. paper_perp_positions  check balances, positions, prices
    4. paper_perp_close      close the SOL long

    python examples/python/paper_leverage.py
"""

import sys

from opengrid_client import OpenGridClient, expect_ok, require_api_key


def main() -> int:
    client = OpenGridClient()
    require_api_key(client)
    client.initialize()
    print("Paper leverage uses devnet test funds only. No real money is involved.")

    err, data, _ = client.call_tool("paper_perp_positions")
    expect_ok("paper_perp_positions (before)", err, data)

    err, data, _ = client.call_tool("paper_perp_claim", {"asset": "USDC", "amount": 100})
    expect_ok("paper_perp_claim 100 test USDC", err, data)

    opened = False
    try:
        err, data, _ = client.call_tool(
            "paper_perp_open",
            {"symbol": "SOL", "side": "long", "collateral": "USDC", "collateralUsd": 20, "leverage": 5},
        )
        expect_ok("paper_perp_open SOL long 5x, 20 test USDC collateral", err, data)
        opened = True

        err, data, _ = client.call_tool("paper_perp_positions")
        expect_ok("paper_perp_positions (open)", err, data)
    finally:
        if opened:
            err, data, _ = client.call_tool("paper_perp_close", {"symbol": "SOL", "side": "long"})
            expect_ok("paper_perp_close SOL long", err, data)

    err, data, _ = client.call_tool("paper_perp_positions")
    expect_ok("paper_perp_positions (after)", err, data)
    print("\nPaper leverage example OK (devnet test funds only).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
