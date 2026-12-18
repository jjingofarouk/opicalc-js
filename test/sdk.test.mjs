import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { OpiCalc, OpiCalcError } from '../src/index.mjs';

const require = createRequire(import.meta.url);

function mockFetch(handler) {
  return async (url, init) => {
    const res = await handler(url, init);
    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      headers: new Headers(res.headers || { 'x-request-id': 'req_test123' }),
      json: async () => res.body,
    };
  };
}

test('sends Bearer auth, query params, and parses response meta', async () => {
  let seenUrl;
  let seenAuth;
  const client = new OpiCalc({
    apiKey: 'opc_test_123',
    fetch: mockFetch((url, init) => {
      seenUrl = url;
      seenAuth = init.headers.Authorization;
      return {
        status: 200,
        headers: { 'x-request-id': 'req_abc', 'x-opicalc-plan': 'api_sandbox' },
        body: { drug1: 'warfarin', drug2: 'aspirin', has_interaction: true },
      };
    }),
  });

  const res = await client.interactions.check('warfarin', 'aspirin');
  assert.equal(res.has_interaction, true);
  assert.equal(seenAuth, 'Bearer opc_test_123');
  assert.match(seenUrl, /\/drugs\/interactions\?drug1=warfarin&drug2=aspirin$/);
  assert.equal(client.lastMeta.requestId, 'req_abc');
  assert.equal(client.lastMeta.plan, 'api_sandbox');
});

test('computes calculator via POST JSON body', async () => {
  let seenBody;
  const client = new OpiCalc({
    apiKey: 'opc_test_123',
    fetch: mockFetch((_, init) => {
      seenBody = JSON.parse(init.body);
      return { status: 200, body: { calculator: 'bmi', result: { value: 22.9 } } };
    }),
  });

  const res = await client.calculators.compute('bmi', { weight_kg: 70, height_cm: 175 });
  assert.equal(res.result.value, 22.9);
  assert.deepEqual(seenBody, { calculator: 'bmi', inputs: { weight_kg: 70, height_cm: 175 } });
});

test('throws OpiCalcError with structured fields on API error', async () => {
  const client = new OpiCalc({
    apiKey: 'opc_test_123',
    fetch: mockFetch(() => ({
      status: 429,
      headers: { 'retry-after': '42', 'x-request-id': 'req_rl' },
      body: { error: { code: 'rate_limited', message: 'Slow down' } },
    })),
  });

  await assert.rejects(
    () => client.usage.get(),
    (err) => {
      assert.ok(err instanceof OpiCalcError);
      assert.equal(err.status, 429);
      assert.equal(err.code, 'rate_limited');
      assert.equal(err.retryAfter, 42);
      assert.equal(err.requestId, 'req_rl');
      return true;
    }
  );
});

test('CommonJS entrypoint loads and exposes OpiCalc', async () => {
  const cjs = require('../src/index.cjs');
  const client = new cjs.OpiCalc({
    apiKey: 'opc_test_123',
    fetch: mockFetch(() => ({ status: 200, body: { status: 'ok' } })),
  });
  const health = await client.health();
  assert.equal(health.status, 'ok');
});
