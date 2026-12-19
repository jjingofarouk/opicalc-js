# `@jjingofaroukk/opicalc`

## Install the 1.0.1 GitHub release

The release includes an installable artifact and SHA-256 checksums. Registry releases are published separately.

```bash
npm install https://github.com/jjingofarouk/opicalc-js/releases/download/v1.0.1/jjingofaroukk-opicalc-1.0.1.tgz
```

[View release and checksums](https://github.com/jjingofarouk/opicalc-js/releases/tag/v1.0.1)

Official zero-dependency JavaScript/TypeScript SDK for the **OpiCalc Clinical & Drug API**.

- **7,953+ structured drug monographs** (dosing, contraindications, warnings, pharmacology)
- **191,000+ pairwise drug–drug interaction records** & batch medication-list screening (up to 20 drugs per call)
- **1,602+ calculator pages** in the searchable catalog, including **161 server-side compute implementations**
- **National & society clinical guidelines** search
- **Full TypeScript definitions**, ESM + CommonJS support, works in Node 18+, Deno, Bun, and Cloudflare Workers

Get a free API key (1,000 requests/month) at [opicalc.com/developers](https://www.opicalc.com/developers/sandbox?utm_source=github&utm_medium=developer_referral&utm_campaign=api_sdk_release_2026q4&utm_content=javascript_readme#dashboard).

For a runnable JavaScript quickstart and medication-list endpoint reference, see the [OpiCalc developer documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=api_sdk_release_2026q4&utm_content=javascript_example#interactions-batch).

---

## Installation

```bash
npm install github:jjingofarouk/opicalc-js#v1.0.1

# Registry installation
npm install @jjingofaroukk/opicalc
```

---

## Postman

Import the [API collection](postman/opicalc-api.postman_collection.json) and [sandbox environment](postman/opicalc-sandbox.postman_environment.json). Set `apiKey` in your private environment to your own sandbox key. The collection includes calculator, drug, interaction, guideline and usage requests. Some endpoints require a paid plan.

[Create a sandbox key](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=postman_example#dashboard).

## Runnable example

Explore the [local interaction lookup application](examples/medication-screening/README.md). It keeps the API key on the server and includes offline tests.

## Quickstart

```js
import { OpiCalc } from '@jjingofaroukk/opicalc';

const client = new OpiCalc({ apiKey: process.env.OPICALC_API_KEY });

// 1. Check a drug-drug interaction
const pair = await client.interactions.check('warfarin', 'aspirin');
if (pair.has_interaction) {
  console.log(pair.interaction.severity, pair.interaction.description);
}

// 2. Screen a medication list (2-20 drugs in one request)
const screen = await client.interactions.batch([
  'warfarin',
  'aspirin',
  'amiodarone',
  'fluconazole',
]);
console.log(`Found ${screen.interactions_found} interactions across ${screen.pairs_checked} pairs.`);

// 3. Compute a clinical score server-side
const egfr = await client.calculators.compute('egfr-ckd-epi-2021', {
  creatinine_mg_dl: 1.2,
  age_years: 58,
  sex: 'female',
});
console.log(egfr.result.value, egfr.result.unit, egfr.result.interpretation);

// 4. Search drugs & fetch structured monographs
const hits = await client.drugs.search('amoxicillin');
const monograph = await client.drugs.get('amoxicillin', { fields: ['dosing', 'warnings'] });

// 5. Search clinical guidelines
const guidelines = await client.guidelines.search({ q: 'hypertension', country: 'uganda' });
```

### CommonJS

```js
const { OpiCalc } = require('@jjingofaroukk/opicalc');
const client = new OpiCalc(process.env.OPICALC_API_KEY);
```

---

## API Reference

| Method | Description | Plan |
| --- | --- | --- |
| `client.health()` | Check API status (no auth required) | All |
| `client.calculators.list(params)` | Search 1,602+ calculator pages (`q`, `specialty`, `computable_only`, `limit`, `offset`); 161 currently have compute adapters | All |
| `client.calculators.get(id)` | Get input schema & citation for a computable calculator | All |
| `client.calculators.compute(id, inputs)` | Compute a supported score server-side; response includes a reference, limitations and validation status | All |
| `client.drugs.search(q, { limit })` | Autocomplete search across 7,953+ drug monographs | All |
| `client.drugs.get(slug, { fields })` | Fetch full drug monograph (use `fields` to trim payload) | Paid / Credits |
| `client.interactions.check(drug1, drug2)` | Check pairwise interaction between two drugs | All |
| `client.interactions.forDrug(drug, { limit })` | List known interactions for a single drug | All |
| `client.interactions.batch(drugs)` | Screen 2–20 drugs in one request (billed as 1 request) | Paid / Credits |
| `client.guidelines.search({ q, country, limit })` | Search national & society clinical guidelines | Paid / Credits |
| `client.usage.get()` | Check monthly usage, quota, rate limit, and credits | Free (unmetered) |

### Error Handling

All API errors throw `OpiCalcError` with `status`, `code`, `requestId`, `docsUrl`, `upgradeUrl`, and `retryAfter` (on `429`):

```js
import { OpiCalc, OpiCalcError } from '@jjingofaroukk/opicalc';

try {
  await client.drugs.get('nonexistent-drug');
} catch (err) {
  if (err instanceof OpiCalcError) {
    console.error(err.status, err.code, err.message, err.requestId);
  }
}
```

---

## Migrating from `drug-interactions-checker`

If you previously used the standalone [`drug-interactions-checker`](https://www.npmjs.com/package/drug-interactions-checker) package (which bundled a static JSON file):

| `drug-interactions-checker` (v1.0.0) | `@jjingofaroukk/opicalc` |
| --- | --- |
| `checkInteraction(a, b)` | `await client.interactions.check(a, b)` |
| `getInteractions(drug)` | `await client.interactions.forDrug(drug)` |
| *(not available)* | `await client.interactions.batch(drugs)` |
| *(not available)* | `client.drugs.*`, `client.calculators.*`, `client.guidelines.*` |

Upgrading gives you live access to **191k+ interaction records**, **7,953 structured drug monographs**, a **1,602+ page calculator catalog**, and **161 computable calculators** without bundling large JSON files in your app.

## Clinical and data-use scope

Calculator API responses include a source reference, limitations, and `clinical_validation_status: "not_independently_validated"`. Verify formulas, units, populations and local guidance before clinical use. Use synthetic examples while evaluating. Do not send patient data unless your organization has separately confirmed the applicable data rights, privacy terms and deployment safeguards. Keep API keys on a trusted server; never ship a live key in browser or mobile code.

---

## License

MIT — [OpiCalc](https://www.opicalc.com)

## Laboratory and imaging examples

Run the [synthetic laboratory and quantitative imaging requests](./examples/quantitative-workflows/README.md) with Node.js 18 or newer.

## n8n workflows

Import the [laboratory and imaging workflows](./examples/n8n/README.md) using an OpiCalc API key stored in an n8n credential.

[Download workflows and setup instructions](https://www.opicalc.com/developers/integrations/n8n?utm_source=github&utm_medium=developer_referral&utm_campaign=n8n_workflows&utm_content=readme).

## Automation integrations

Source and setup are available for [Node-RED](./integrations/node-red/README.md) and [n8n](./integrations/n8n/README.md).
