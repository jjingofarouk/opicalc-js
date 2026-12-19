const test = require('node:test');
const assert = require('node:assert/strict');
const {OpiCalc} = require('./nodes/OpiCalc/OpiCalc.node.js');
const {OpiCalcApi} = require('./credentials/OpiCalcApi.credentials.js');
test('credential and node definitions agree', () => {
  assert.equal(new OpiCalc().description.credentials[0].name, new OpiCalcApi().name);
});
test('executes a search for each input', async () => {
  let request;
  const context = {
    getInputData: () => [{}],
    getNodeParameter: name => name === 'operation' ? 'searchDrugs' : 'amoxicillin',
    helpers: {httpRequestWithAuthentication: async (type, options) => {
      assert.equal(type, 'opiCalcApi'); request = options; return {results: []};
    }},
    continueOnFail: () => false
  };
  const result = await new OpiCalc().execute.call(context);
  assert.equal(request.url, 'https://www.opicalc.com/api/v1/drugs/search');
  assert.equal(request.qs.q, 'amoxicillin');
  assert.deepEqual(result, [[{json: {results: []}, pairedItem: {item: 0}}]]);
});
