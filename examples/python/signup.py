#!/usr/bin/env python3
"""02 - Agent self-signup (proof of work).

    1. agent_signup_challenge (keyless MCP tool) -> challengeId, prefix, difficulty
    2. find nonce where sha256(prefix + ":" + nonce) starts with "difficulty" zeros
    3. POST https://opengrid.us/api/agent/signup {challengeId, nonce, name}

The key is printed ONCE to stdout and never written to disk. Store it yourself:
    export OPENGRID_API_KEY=ogk_live_...

Pass --challenge-only to stop after solving the challenge (no account is created).

    python examples/python/signup.py --challenge-only
"""

import os
import sys
import time

from opengrid_client import OpenGridClient, solve_pow


def main() -> int:
    challenge_only = "--challenge-only" in sys.argv
    client = OpenGridClient(api_key="")
    client.initialize()

    err, ch, text = client.call_tool("agent_signup_challenge")
    if err or not isinstance(ch, dict):
        print("agent_signup_challenge failed:", text, file=sys.stderr)
        return 1
    print("Challenge:", {k: ch.get(k) for k in ("challengeId", "prefix", "difficulty", "expiresInSec")})

    t0 = time.time()
    nonce = solve_pow(str(ch["prefix"]), int(ch["difficulty"]))
    print("Solved proof of work: nonce =", nonce, "({:.0f} ms)".format((time.time() - t0) * 1000))

    if challenge_only:
        print("--challenge-only set: not creating an account.")
        return 0

    name = os.environ.get("OPENGRID_AGENT_NAME", "solana-paper-trading-mcp-example")
    status, data = client.rest("POST", "/api/agent/signup", {"challengeId": ch["challengeId"], "nonce": nonce, "name": name})
    if status >= 300 or not isinstance(data, dict):
        print("Signup failed: HTTP", status, str(data)[:500], file=sys.stderr)
        return 1
    key = data.get("apiKey") or data.get("api_key") or data.get("key")
    shown = {k: v for k, v in data.items() if k not in ("apiKey", "api_key", "key")}
    print("Signup HTTP", status)
    from opengrid_client import print_json

    print_json("Signup response (key removed)", shown)
    if not key:
        print("Signup succeeded but no apiKey field was found.", file=sys.stderr)
        return 1
    print("\nYour API key (shown once, not saved anywhere):\n\n  " + key + "\n")
    print("Store it in your environment, never in git:\n  export OPENGRID_API_KEY=" + key)
    return 0


if __name__ == "__main__":
    sys.exit(main())
