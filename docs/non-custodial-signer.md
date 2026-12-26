# Non-custodial live trading and the AWS Policy Signer

Paper trading and paper leverage in this repo never touch a wallet. When you move from paper to live Solana trading, OpenGrid is non-custodial: private keys stay in a signer that you run, and OpenGrid sends trade instructions to that signer instead of holding your keys.

## How it works

1. **You deploy the signer in your own AWS account.** The AWS Policy Signer is an AWS Lambda function that you deploy with the CloudFormation template OpenGrid provides. The MCP tool `signer_setup` lists the CloudFormation template, IAM policy, and `lambda.zip` URLs for your account.
2. **You set the policy.** The signer enforces the policy you configure, such as spending limits and a pause switch. The tools `signer_policy`, `signer_limits`, and `signer_pause` read or adjust those settings for a linked signer.
3. **You link the signer.** `signer_aws_register` links your deployed signer to OpenGrid using its `signerUrl`, a `bearerToken`, and the `signerCodeSha256` of the deployed code. The bearer token is never returned by the API.
4. **You register the wallet by public key.** `register_wallet` takes a `publicKey` and a `signerType`. Never send a private key to register a wallet.
5. **Check status.** `signer_status` reads the signer status for your account.

Live Solana grid trades are routed through Jupiter. Every live transaction is signed inside your own AWS Policy Signer, so OpenGrid never has custody of the private key.

## Related tools

| Step | MCP tool | Key required |
| --- | --- | --- |
| Get deployment URLs | `signer_setup` | Yes |
| Link the AWS Policy Signer | `signer_aws_register` | Yes |
| Read signer status | `signer_status` | Yes |
| Register a wallet by public key | `register_wallet` | Yes |
| Read or change signer policy | `signer_policy`, `signer_limits`, `signer_pause` | Yes |

## Further reading

- [How to run a non-custodial grid bot, step by step](https://docs.opengrid.us/articles/127-how-to-run-a-non-custodial-grid-bot-step-by-step.html)
- [OpenGrid docs](https://docs.opengrid.us/)
- [MCP quickstart](https://docs.opengrid.us/mcp-quickstart.html)
