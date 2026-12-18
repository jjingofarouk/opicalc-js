# OpiCalc n8n workflows

Two small workflows call OpiCalc using synthetic inputs. The lab workflow returns a Deming regression result for paired measurements. The imaging workflow calculates ellipsoid volume from three supplied diameters. Neither workflow interprets images or establishes clinical suitability.

## Run a workflow

1. Create an API key in the [OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=n8n&utm_medium=workflow&utm_campaign=quantitative_workflows&utm_content=readme#dashboard).
2. Download the JSON file and use **Import from File** in the n8n workflow menu.
3. Open the HTTP Request node. Create or select a **Header Auth** credential with name `Authorization` and value `Bearer YOUR_API_KEY`. Store the key in the credential, never in the workflow JSON.
4. Execute the workflow manually. Inspect the HTTP Request output for the result and available reference information.

The files contain no credentials. Each execution makes an API request and can consume your plan quota. Use synthetic inputs while testing. Review the method assumptions and applicable requirements before using results in a clinical workflow.

## Files

- [Laboratory method comparison](./lab-method-comparison.json)
- [Imaging ellipsoid volume](./imaging-ellipsoid-volume.json)
- [OpiCalc API documentation](https://www.opicalc.com/developers/docs?utm_source=n8n&utm_medium=workflow&utm_campaign=quantitative_workflows&utm_content=docs)
- [n8n import instructions](https://docs.n8n.io/workflows/export-import/)
