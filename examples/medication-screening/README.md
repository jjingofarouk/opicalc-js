# Drug interaction lookup example

A local Node.js application that sends a pairwise interaction request through the OpiCalc JavaScript SDK. The API key stays on the server. The example uses synthetic drug names and binds to the loopback interface.

## Run

1. Install Node.js 18 or newer.
2. Create a sandbox key at [the developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=medication_example&utm_content=readme#dashboard).
3. From the repository root, run the following with your key in your environment.

```bash
OPICALC_API_KEY=your_sandbox_key npm run example:medication
```

Open http://127.0.0.1:3000. Set `PORT` to change the port. Submit two drug names to view the API response. Each lookup uses your API quota.

## Extend the example

The server calls `client.interactions.check` in `server.mjs`. For medication lists of 2–20 drugs, the SDK also offers `client.interactions.batch`, which requires an eligible paid plan or credits. See the [integration guide](https://www.opicalc.com/developers/use-cases/medication-list-screening?utm_source=github&utm_medium=developer_referral&utm_campaign=medication_example&utm_content=batch).

This local example needs authentication, rate limiting, privacy review and clinical governance before any production deployment. Do not send patient identifiers. An absent interaction match does not establish safety.

Run the offline tests with `npm test`.
