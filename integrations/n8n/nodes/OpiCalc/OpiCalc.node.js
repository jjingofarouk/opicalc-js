class OpiCalc {
  constructor() {
    this.description = {
      displayName: 'OpiCalc', name: 'opiCalc', icon: 'file:opicalc.svg',
      group: ['transform'], version: 1, subtitle: '={{$parameter["operation"]}}',
      description: 'Query OpiCalc clinical reference data', defaults: {name: 'OpiCalc'},
      inputs: ['main'], outputs: ['main'],
      credentials: [{name: 'opiCalcApi', required: true}],
      properties: [
        {displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true,
         options: [
           {name: 'Check Interaction', value: 'checkInteraction', action: 'Check a drug interaction'},
           {name: 'Search Drugs', value: 'searchDrugs', action: 'Search drugs'},
           {name: 'Search Guidelines', value: 'searchGuidelines', action: 'Search guidelines'}
         ], default: 'searchDrugs'},
        {displayName: 'Query', name: 'query', type: 'string', default: '', required: true,
         displayOptions: {show: {operation: ['searchDrugs', 'searchGuidelines']}}},
        {displayName: 'Drug 1', name: 'drug1', type: 'string', default: '', required: true,
         displayOptions: {show: {operation: ['checkInteraction']}}},
        {displayName: 'Drug 2', name: 'drug2', type: 'string', default: '', required: true,
         displayOptions: {show: {operation: ['checkInteraction']}}}
      ]
    };
  }
  async execute() {
    const items = this.getInputData(), out = [];
    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i);
        let path, qs;
        if (operation === 'checkInteraction') {
          path = '/drugs/interactions';
          qs = {drug1: this.getNodeParameter('drug1', i), drug2: this.getNodeParameter('drug2', i)};
        } else if (operation === 'searchDrugs' || operation === 'searchGuidelines') {
          path = operation === 'searchDrugs' ? '/drugs/search' : '/guidelines';
          qs = {q: this.getNodeParameter('query', i)};
        } else throw new Error('Unknown OpiCalc operation');
        const result = await this.helpers.httpRequestWithAuthentication.call(this, 'opiCalcApi', {
          method: 'GET', url: 'https://www.opicalc.com/api/v1' + path, qs, json: true, timeout: 15000
        });
        out.push({json: result, pairedItem: {item: i}});
      } catch (error) {
        if (this.continueOnFail()) out.push({json: {error: error.message}, pairedItem: {item: i}});
        else throw error;
      }
    }
    return [out];
  }
}
module.exports = {OpiCalc};
