const test = require('node:test');
const assert = require('node:assert/strict');
const register = require('./opicalc.js');
test('registers and sends the expected request', async () => {
  let Type, handler, sent, request;
  const RED = {nodes: {
    registerType: (name, cls) => { assert.equal(name, 'opicalc'); Type = cls; },
    createNode: node => { node.credentials = {apiKey: 'test-key'}; node.on = (_, fn) => { handler = fn; }; }
  }};
  register(RED); new Type({operation: 'checkInteraction'});
  const original = global.fetch;
  global.fetch = async (url, options) => { request = {url, options}; return {ok: true, json: async () => ({test: true})}; };
  try {
    await handler({payload: {drug1: 'warfarin', drug2: 'aspirin'}}, msg => { sent = msg; }, err => { if (err) throw err; });
    assert.equal(request.url.pathname, '/api/v1/drugs/interactions');
    assert.equal(request.url.searchParams.get('drug1'), 'warfarin');
    assert.equal(request.options.headers.Authorization, 'Bearer test-key');
    assert.deepEqual(sent.payload, {test: true});
  } finally { global.fetch = original; }
});
