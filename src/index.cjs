'use strict';

let modPromise;
async function load() {
  if (!modPromise) modPromise = import('./index.mjs');
  return modPromise;
}

class OpiCalcError extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = 'OpiCalcError';
    Object.assign(this, opts);
  }
}

function makeProxy(options) {
  const clientPromise = load().then((m) => new m.OpiCalc(options));
  const call = (ns, method, ...args) =>
    clientPromise.then((c) => (ns ? c[ns][method](...args) : c[method](...args)));

  return {
    health: () => call(null, 'health'),
    calculators: {
      list: (params) => call('calculators', 'list', params),
      get: (id) => call('calculators', 'get', id),
      compute: (calculator, inputs) => call('calculators', 'compute', calculator, inputs),
    },
    drugs: {
      search: (q, opts) => call('drugs', 'search', q, opts),
      get: (slug, opts) => call('drugs', 'get', slug, opts),
    },
    interactions: {
      check: (drug1, drug2) => call('interactions', 'check', drug1, drug2),
      forDrug: (drug, opts) => call('interactions', 'forDrug', drug, opts),
      batch: (drugs) => call('interactions', 'batch', drugs),
    },
    guidelines: {
      search: (params) => call('guidelines', 'search', params),
    },
    usage: {
      get: () => call('usage', 'get'),
    },
  };
}

module.exports = {
  OpiCalc: function OpiCalc(options) {
    return makeProxy(options);
  },
  OpiCalcError,
  DEFAULT_BASE_URL: 'https://www.opicalc.com/api/v1',
};
