export const DEFAULT_BASE_URL: string;

export interface OpiCalcOptions {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

export interface ResponseMeta {
  requestId: string | null;
  plan: string | null;
  usageMonth: string | null;
  monthlyQuota: string | null;
  creditsRemaining: string | null;
  rateLimitLimit: string | null;
  rateLimitRemaining: string | null;
  rateLimitReset: string | null;
}

export class OpiCalcError extends Error {
  status: number;
  code: string;
  requestId: string | null;
  docsUrl: string | null;
  upgradeUrl: string | null;
  retryAfter: number | null;
  details: Record<string, unknown> | null;
}

export class OpiCalc {
  apiKey: string;
  baseUrl: string;
  timeoutMs: number;
  lastMeta: ResponseMeta | null;

  constructor(options?: string | OpiCalcOptions);

  health(): Promise<{ status: string; version: string; time: string }>;

  calculators: {
    list(params?: {
      q?: string;
      specialty?: string;
      computable_only?: boolean;
      limit?: number;
      offset?: number;
    }): Promise<{ total: number; limit: number; offset: number; has_more?: boolean; computable_only?: boolean; data: Array<Record<string, unknown>> }>;
    get(id: string): Promise<{
      id: string;
      name: string;
      specialty: string;
      inputs: Record<string, string>;
      reference: string;
      compute_endpoint: string;
    }>;
    compute(
      calculator: string,
      inputs: Record<string, unknown>
    ): Promise<{
      calculator: string;
      name: string;
      specialty: string;
      result: { value: number; unit: string; interpretation: string };
      reference: string;
      disclaimer: string;
    }>;
  };

  drugs: {
    search(
      q: string,
      options?: { limit?: number }
    ): Promise<{
      query: string;
      catalog_size: number;
      count: number;
      data: Array<{ name: string; slug: string; category: string | null; monograph_endpoint: string; web_url: string }>;
    }>;
    get(
      slug: string,
      options?: { fields?: string[] | string }
    ): Promise<{
      slug: string;
      name: string;
      data: Record<string, unknown>;
      available_fields: string[];
      web_url: string;
    }>;
  };

  interactions: {
    check(
      drug1: string,
      drug2: string
    ): Promise<{
      drug1: string;
      drug2: string;
      has_interaction: boolean;
      interaction: Record<string, unknown> | null;
    }>;
    forDrug(
      drug: string,
      options?: { limit?: number }
    ): Promise<{ drug: string; count: number; data: Array<Record<string, unknown>> }>;
    batch(
      drugs: string[]
    ): Promise<{
      drugs_screened: string[];
      pairs_checked: number;
      interactions_found: number;
      data: Array<Record<string, unknown>>;
    }>;
  };

  guidelines: {
    search(params?: {
      q?: string;
      country?: string;
      limit?: number;
    }): Promise<{
      total: number;
      count: number;
      data: Array<{
        id: string;
        title: string;
        year: number | null;
        disease: string | null;
        disease_slug: string | null;
        country: string | null;
        country_slug: string | null;
        source: string | null;
        web_url: string;
      }>;
    }>;
  };

  usage: {
    get(): Promise<{
      plan: string;
      month: string;
      used: number;
      included: number | null;
      remaining: number | null;
      metered: boolean;
      rate_limit_per_minute: number;
      credits: number;
    }>;
  };
}

export default OpiCalc;
