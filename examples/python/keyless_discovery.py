#!/usr/bin/env python3
"""01 - Keyless discovery (no API key needed).

Initializes the MCP session, lists tools, and calls the three tools that run
without a key: opengrid_start_here, agent_search, agent_signup_challenge.

    python examples/python/keyless_discovery.py
"""

import sys

from opengrid_client import OpenGridClient, expect_ok

KEYLESS = ["opengrid_start_here", "agent_search", "agent_signup_challenge"]


def main() -> int:
    client = OpenGridClient()
    print("Endpoint:", client.mcp_url)

    init = client.initialize()
    print("Server:", init.get("serverInfo"), "protocol", init.get("protocolVersion"))

    tools = client.list_tools()
    names = {t.get("name") for t in tools}
    print("tools/list returned", len(tools), "tools (live count).")
    missing = [k for k in KEYLESS if k not in names]
    if missing:
        print("Missing keyless tools:", missing, file=sys.stderr)
        return 1
    print("Keyless tools present:", ", ".join(KEYLESS))

    err, data, _ = client.call_tool("opengrid_start_here")
    expect_ok("opengrid_start_here", err, data)

    err, data, _ = client.call_tool("agent_search", {"q": "paper leverage"})
    expect_ok('agent_search q="paper leverage"', err, data)

    err, data, _ = client.call_tool("agent_signup_challenge")
    expect_ok("agent_signup_challenge", err, data)

    print("\nKeyless discovery OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
