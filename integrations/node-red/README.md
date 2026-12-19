# OpiCalc for Node-RED

Use the OpiCalc node to search drug references, check medication interactions and search clinical guidelines in Node-RED flows.

## Install

The package is prepared for publication and is not yet available on npm. Once published, install `@opicalc/node-red-opicalc` from Manage palette or in your Node-RED user directory. Node.js 18 or later is required. Obtain a key from the [OpiCalc developer sandbox](https://www.opicalc.com/developers/sandbox) and enter it in the node credentials.

## Input

Choose an operation in the node. Send `msg.payload` as `{ "query": "amoxicillin" }` for drug search, `{ "drug1": "warfarin", "drug2": "aspirin" }` for interaction lookup, or `{ "query": "hypertension" }` for guideline search. An optional `operation` field overrides the node setting using `searchDrugs`, `checkInteraction` or `searchGuidelines`.

The response replaces `msg.payload`. Add a Catch node to handle errors. API access depends on your plan. Use synthetic data during evaluation and keep patient identifiers out of requests. Review the [API documentation](https://www.opicalc.com/developers/docs) and [data-handling page](https://www.opicalc.com/developers/data-handling) before production use.
