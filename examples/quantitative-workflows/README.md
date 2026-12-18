# Laboratory and imaging API examples

Run two small server-side requests with synthetic values. The laboratory example calls Deming method comparison. The imaging example calculates an ellipsoid volume from three supplied diameters.

## Run locally

Use Node.js 18 or newer. Create a sandbox key in the [OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=quantitative_workflows&utm_content=readme#dashboard).

From this directory, set `OPICALC_API_KEY` in your environment and run

```bash
node index.mjs lab
node index.mjs imaging
```

Each successful request counts toward your plan quota. Keep the key on your server and out of source control. The script prints the API response, including available reference and limitation fields.

## Integration reference

- [Laboratory workflows](https://www.opicalc.com/developers/use-cases/laboratory-method-validation?utm_source=github&utm_medium=developer_referral&utm_campaign=quantitative_workflows&utm_content=lab)
- [Quantitative imaging](https://www.opicalc.com/developers/use-cases/quantitative-imaging?utm_source=github&utm_medium=developer_referral&utm_campaign=quantitative_workflows&utm_content=imaging)
- [API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=quantitative_workflows&utm_content=docs)

These examples use synthetic inputs. Imaging calculations use supplied measurements and do not interpret images. Review each method and its limitations before integrating it into a clinical workflow.
