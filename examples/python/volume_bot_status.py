#!/usr/bin/env python3
"""05 - Solana Volume Bot status, read-only (requires OPENGRID_API_KEY).

Calls volume_bot_control with action "status" only. Never starts or stops the bot.

    python examples/python/volume_bot_status.py
"""

import sys

from opengrid_client import OpenGridClient, expect_ok, require_api_key


def main() -> int:
    client = OpenGridClient()
    require_api_key(client)
    client.initialize()
    err, data, _ = client.call_tool("volume_bot_control", {"action": "status"})
    expect_ok("volume_bot_control action=status (read-only)", err, data)
    print("\nVolume Bot status check OK. Nothing was started or stopped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
