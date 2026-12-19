class OpiCalcApi {
  constructor() {
    this.name = 'opiCalcApi';
    this.displayName = 'OpiCalc API';
    this.documentationUrl = 'https://www.opicalc.com/developers/docs';
    this.properties = [{displayName: 'API Key', name: 'apiKey', type: 'string', typeOptions: {password: true}, default: ''}];
    this.authenticate = {
      type: 'generic',
      properties: {headers: {Authorization: '=Bearer {{$credentials.apiKey}}'}}
    };
  }
}
module.exports = {OpiCalcApi};
