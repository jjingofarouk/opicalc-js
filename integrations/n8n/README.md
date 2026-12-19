# OpiCalc for n8n

Search drug references and clinical guidelines or check a medication pair from an n8n workflow.

## Installation

This package is prepared for publication and is not yet available on npm. Once published, self-hosted n8n users can install `@opicalc/n8n-nodes-opicalc` through **Settings → Community nodes**. Availability and installation controls depend on your n8n deployment. This is a community package and has not been verified by n8n.

Create an OpiCalc API credential using a key from the [developer sandbox](https://www.opicalc.com/developers/sandbox). Add the OpiCalc node, select an operation and supply the query or drug names. Results are returned as JSON. Endpoint access depends on your OpiCalc plan.

Use synthetic inputs during evaluation. Keep keys in n8n credentials and avoid sending patient identifiers. Review the [API documentation](https://www.opicalc.com/developers/docs) and [data-handling page](https://www.opicalc.com/developers/data-handling) before production use.
