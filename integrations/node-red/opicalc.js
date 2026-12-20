module.exports = function (RED) {
  function OpiCalcNode(config) {
    RED.nodes.createNode(this, config);
    const node = this;
    node.operation = config.operation || 'searchDrugs';
    node.on('input', async function (msg, send, done) {
      try {
        const key = node.credentials && node.credentials.apiKey;
        if (!key) throw new Error('Configure an OpiCalc API key');
        const p = msg.payload && typeof msg.payload === 'object' ? msg.payload : {};
        const operation = p.operation || node.operation;
        let path, params = {}, method = 'GET', body;
        if (operation === 'searchDrugs') {
          if (!p.query) throw new Error('Provide payload.query');
          path = '/drugs/search'; params = {q: p.query};
        } else if (operation === 'checkInteraction') {
          if (!p.drug1 || !p.drug2) throw new Error('Provide payload.drug1 and payload.drug2');
          path = '/drugs/interactions'; params = {drug1: p.drug1, drug2: p.drug2};
        } else if (operation === 'searchGuidelines') {
          if (!p.query) throw new Error('Provide payload.query');
          path = '/guidelines'; params = {q: p.query, ...(p.country ? {country: p.country} : {})};
        } else if (operation === 'computeCalculator') {
          if (!p.calculator || !p.inputs || typeof p.inputs !== 'object' || Array.isArray(p.inputs)) throw new Error('Provide payload.calculator and payload.inputs');
          path = '/calculators/compute'; method = 'POST';
          body = JSON.stringify({calculator: p.calculator, inputs: p.inputs});
        } else throw new Error('Unknown OpiCalc operation');
        const url = new URL('https://www.opicalc.com/api/v1' + path);
        url.search = new URLSearchParams(params).toString();
        const response = await fetch(url, {
          method, body, redirect: 'error',
          headers: {Authorization: 'Bearer ' + key, Accept: 'application/json', ...(body ? {'Content-Type':'application/json'} : {})},
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) throw new Error('OpiCalc API returned HTTP ' + response.status);
        msg.payload = await response.json();
        send(msg);
        if (done) done();
      } catch (error) {
        if (done) done(error);
        else node.error(error, msg);
      }
    });
  }
  RED.nodes.registerType('opicalc', OpiCalcNode, {credentials: {apiKey: {type: 'password'}}});
};
