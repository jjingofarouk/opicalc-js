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
test('computes scores and passes guideline country without exposing credentials', async () => {
  for (const [operation,payload,path,method] of [
    ['computeCalculator',{calculator:'egfr-ckd-epi-2021',inputs:{age_years:58}},'/api/v1/calculators/compute','POST'],
    ['searchGuidelines',{query:'hypertension',country:'Uganda'},'/api/v1/guidelines','GET']
  ]) {
    let handler,request,sent;
    const RED={nodes:{registerType:(_,cls)=>{RED.Type=cls;},createNode:node=>{
      node.credentials={apiKey:'test-key'};node.on=(_,fn)=>{handler=fn;};
    }}};
    register(RED);new RED.Type({operation});
    const original=global.fetch;
    global.fetch=async(url,options)=>{request={url,options};return {ok:true,json:async()=>({ok:true})};};
    try {
      await handler({payload},msg=>{sent=msg;},err=>{if(err)throw err;});
      assert.equal(request.url.pathname,path);
      assert.equal(request.options.method,method);
      assert.equal(JSON.stringify(sent).includes('test-key'),false);
      if(operation==='computeCalculator') assert.deepEqual(JSON.parse(request.options.body),payload);
      else assert.equal(request.url.searchParams.get('country'),'Uganda');
    } finally {global.fetch=original;}
  }
});
