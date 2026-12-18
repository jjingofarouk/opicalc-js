import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoServer } from './server.mjs';

test('local demo validates input and forwards only drug names', async (t) => {
  const calls = [];
  const server = createDemoServer({ interactions: { check: async (...args) => {
    calls.push(args);
    return { has_interaction: true };
  } } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (drugs, headers = {}) => fetch(base + '/api/check', {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ drugs }),
  });
  assert.equal((await fetch(base)).status, 200);
  assert.equal((await post(['warfarin', 'warfarin'])).status, 400);
  assert.equal((await post(['warfarin', 'aspirin'], { Origin: 'https://example.org' })).status, 403);
  const response = await post([' warfarin ', 'aspirin']);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { has_interaction: true });
  assert.deepEqual(calls, [['warfarin', 'aspirin']]);
});

test('local demo handles API limits without exposing error details', async (t) => {
  const server = createDemoServer({ interactions: { check: async () => {
    throw Object.assign(new Error('private details'), { status: 429 });
  } } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/check', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ drugs: ['warfarin', 'aspirin'] }),
  });
  assert.equal(response.status, 429);
  assert.doesNotMatch(await response.text(), /private details/);
});
