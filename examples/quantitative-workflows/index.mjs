import { pathToFileURL } from 'node:url';

// Synthetic measurements for demonstrating the HTTP interface.
const examples = {
  lab: {
    path: '/lab/method-comparison-deming',
    body: { reference_values: '1,2,3,4,5', test_values: '2,4,6,8,10' },
  },
  imaging: {
    path: '/imaging/ellipsoid-volume',
    body: { lengthMm: 30, widthMm: 20, depthMm: 15 },
  },
};

export async function runExample(kind, key, fetchImpl = fetch) {
  if (!Object.hasOwn(examples, kind)) throw new Error('Choose lab or imaging.');
  if (!key) throw new Error('Set OPICALC_API_KEY to your sandbox key.');
  const { path, body } = examples[kind];
  const response = await fetchImpl('https://www.opicalc.com/api/v1' + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    redirect: 'error',
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error?.message || `API returned HTTP ${response.status}.`);
  if (!payload?.result) throw new Error('Unexpected API response.');
  return { requestId: response.headers.get('X-Request-Id'), ...payload };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await runExample(process.argv[2], process.env.OPICALC_API_KEY), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
