export const DEFAULT_BASE_URL = 'https://www.opicalc.com/api/v1';

export class OpiCalcError extends Error {
  constructor(message, { status = 500, code = 'unknown_error', requestId = null, docsUrl = null, upgradeUrl = null, retryAfter = null, details = null } = {}) {
    super(message);
    this.name = 'OpiCalcError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.docsUrl = docsUrl;
    this.upgradeUrl = upgradeUrl;
    this.retryAfter = retryAfter;
    this.details = details;
  }
}

export class OpiCalc {
  /**
   * @param {Object|string} [options] API key string or options object.
   */
  constructor(options = {}) {
    const opts = typeof options === 'string' ? { apiKey: options } : (options || {});
    this.apiKey = opts.apiKey || (typeof process !== 'undefined' ? process.env?.OPICALC_API_KEY : undefined) || '';
    this.baseUrl = String(opts.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = Number(opts.timeoutMs) > 0 ? Number(opts.timeoutMs) : 15000;
    this.fetchImpl = opts.fetch || globalThis.fetch;
    this.lastMeta = null;

    if (!this.fetchImpl) {
      throw new Error('OpiCalc SDK requires a global fetch implementation (Node 18+ or custom fetch option).');
    }

    this.calculators = {
      list: (params = {}) => this._request('GET', '/calculators', { query: params }),
      get: (id) => this._request('GET', `/calculators/${encodeURIComponent(id)}`),
      compute: (calculator, inputs) =>
        this._request('POST', '/calculators/compute', { body: { calculator, inputs } }),
    };

    this.drugs = {
      search: (q, { limit } = {}) => this._request('GET', '/drugs/search', { query: { q, limit } }),
      get: (slug, { fields } = {}) => {
        const fieldsParam = Array.isArray(fields) ? fields.join(',') : fields;
        return this._request('GET', `/drugs/${encodeURIComponent(slug)}`, {
          query: { fields: fieldsParam },
        });
      },
    };

    this.interactions = {
      check: (drug1, drug2) =>
        this._request('GET', '/drugs/interactions', { query: { drug1, drug2 } }),
      forDrug: (drug, { limit } = {}) =>
        this._request('GET', '/drugs/interactions', { query: { drug, limit } }),
      batch: (drugs) =>
        this._request('POST', '/drugs/interactions/batch', { body: { drugs } }),
    };

    this.guidelines = {
      search: (params = {}) => this._request('GET', '/guidelines', { query: params }),
    };

    this.usage = {
      get: () => this._request('GET', '/usage'),
    };
  }

  health() {
    return this._request('GET', '/health', { auth: false });
  }

  async _request(method, path, { query, body, auth = true } = {}) {
    if (auth && !this.apiKey) {
      throw new OpiCalcError(
        'Missing API key. Pass { apiKey } to new OpiCalc(...) or set OPICALC_API_KEY.',
        { status: 401, code: 'missing_api_key' }
      );
    }

    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const headers = { Accept: 'application/json' };
    if (auth) headers.Authorization = `Bearer ${this.apiKey}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await this.fetchImpl(url.toString(), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      this.lastMeta = {
        requestId: res.headers.get('x-request-id'),
        plan: res.headers.get('x-opicalc-plan'),
        usageMonth: res.headers.get('x-opicalc-usage-month'),
        monthlyQuota: res.headers.get('x-opicalc-monthly-quota'),
        creditsRemaining: res.headers.get('x-opicalc-credits-remaining'),
        rateLimitLimit: res.headers.get('x-ratelimit-limit'),
        rateLimitRemaining: res.headers.get('x-ratelimit-remaining'),
        rateLimitReset: res.headers.get('x-ratelimit-reset'),
      };

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const err = data?.error || {};
        const retryHeader = res.headers.get('retry-after');
        throw new OpiCalcError(err.message || `OpiCalc API error (${res.status})`, {
          status: res.status,
          code: err.code || 'api_error',
          requestId: err.request_id || this.lastMeta.requestId,
          docsUrl: err.docs_url || null,
          upgradeUrl: err.upgrade_url || null,
          retryAfter: retryHeader ? Number(retryHeader) : null,
          details: err,
        });
      }

      return data;
    } finally {
      clearTimeout(timer);
    }
  }
}

export default OpiCalc;
