import test from 'node:test';
import assert from 'node:assert/strict';
import { runExample } from './index.mjs';

test('sends synthetic examples to their documented endpoints', async () => {
  for (const [kind, path] of [['lab', '/lab/method-comparison-deming'], ['imaging', '/imaging/ellipsoid-volume']]) {
    const result = await runExample(kind, 'test-key', async (url, options) => {
      assert.equal(url, 'https://www.opicalc.com/api/v1' + path);
      assert.equal(options.headers.Authorization, 'Bearer test-key');
      assert.equal(options.redirect, 'error');
      assert.ok(Object.keys(JSON.parse(options.body)).length);
      return Response.json({ result: { value: 1 } }, { headers: { 'X-Request-Id': 'req_test' } });
    });
    assert.equal(result.requestId, 'req_test');
    assert.ok(!JSON.stringify(result).includes('test-key'));
  }
});

test('rejects missing keys, unknown examples and API failures', async () => {
  const unexpected = () => assert.fail('unexpected request');
  await assert.rejects(runExample('lab', '', unexpected), /OPICALC_API_KEY/);
  await assert.rejects(runExample('__proto__', 'key', unexpected), /Choose lab or imaging/);
  await assert.rejects(runExample('lab', 'key', async () =>
    Response.json({ error: { message: 'Invalid key' } }, { status: 401 })), /Invalid key/);
});
