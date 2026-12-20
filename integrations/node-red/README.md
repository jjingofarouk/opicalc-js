# OpiCalc for Node-RED

Use the OpiCalc node to search drug references, check medication interactions, search clinical guidelines and compute supported clinical scores in Node-RED flows.

## Install

Install [`@opicalc/node-red-opicalc`](https://www.npmjs.com/package/@opicalc/node-red-opicalc) from Manage palette or in your Node-RED user directory. Node.js 18 or later is required. Obtain a key from the [OpiCalc developer sandbox](https://www.opicalc.com/developers/sandbox?utm_source=npm&utm_medium=developer_referral&utm_campaign=node_red#dashboard) and enter it in the node credentials.

## Input

Choose an operation in the node. Send `msg.payload` as `{ "query": "amoxicillin" }` for drug search, `{ "drug1": "warfarin", "drug2": "aspirin" }` for interaction lookup, `{ "query": "hypertension" }` for guideline search, or `{ "calculator": "egfr-ckd-epi-2021", "inputs": {...} }` for score computation. An optional `operation` field overrides the node setting using `searchDrugs`, `checkInteraction`, `searchGuidelines` or `computeCalculator`.

The response replaces `msg.payload`. Add a Catch node to handle errors. API access depends on your plan. Use synthetic data during evaluation and keep patient identifiers out of requests. Review the [API documentation](https://www.opicalc.com/developers/docs) and [data-handling page](https://www.opicalc.com/developers/data-handling) before production use.
