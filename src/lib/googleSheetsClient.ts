import { NotFoundError, PermissionError, RateLimitError, UpstreamError } from './errors';

export type GridProperties = {
  rowCount: number;
  columnCount: number;
};

export type TabInfo = {
  sheetId: number;
  title: string;
  index: number;
  gridProperties: GridProperties;
};

export type SpreadsheetMetadata = {
  sheets: TabInfo[];
};

export type RequestOptions = {
  retries?: number;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GoogleSheetsClient {
  private apiKey: string;
  private fetchImpl: typeof fetch;

  constructor(apiKey: string, fetchImpl: typeof fetch = globalThis.fetch) {
    if (!apiKey) {
      throw new Error('Google Sheets API key is required');
    }
    this.apiKey = apiKey;
    this.fetchImpl = fetchImpl;
  }

  private async request<T>(url: string, init?: RequestInit, options: RequestOptions = {}): Promise<T> {
    const retries = options.retries ?? 3;
    let attempt = 0;
    let lastErr: unknown = undefined;

    while (attempt <= retries) {
      try {
        const res = await this.fetchImpl(url, { ...init });
        if (res.status === 429) {
          const retryAfterHeader = res.headers.get('retry-after');
          const retryAfter = retryAfterHeader ? parseInt(retryAfterHeader, 10) : undefined;
          if (attempt < retries) {
            const backoff = Math.min(1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 250), 8000);
            await sleep(retryAfter ? retryAfter * 1000 : backoff);
            attempt++;
            continue;
          }
          throw new RateLimitError('Rate limited by Google Sheets API', retryAfter);
        }
        if (res.status >= 500) {
          if (attempt < retries) {
            const backoff = Math.min(1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 250), 8000);
            await sleep(backoff);
            attempt++;
            continue;
          }
          throw new UpstreamError('Google Sheets API is unavailable', res.status);
        }
        if (!res.ok) {
          let payload: any = undefined;
          try { payload = await res.json(); } catch {}
          const code = payload?.error?.status || payload?.error?.code || res.status;
          const message = payload?.error?.message || `Google Sheets API error (${res.status})`;
          if (res.status === 403 || code === 'PERMISSION_DENIED') {
            throw new PermissionError(message);
          }
          if (res.status === 404 || code === 'NOT_FOUND') {
            throw new NotFoundError(message);
          }
          if (res.status === 429 || code === 'RESOURCE_EXHAUSTED') {
            throw new RateLimitError(message);
          }
          throw new UpstreamError(message, res.status);
        }
        return (await res.json()) as T;
      } catch (err) {
        lastErr = err;
        // Only retry network errors and handled above statuses. For others, rethrow.
        if (err instanceof PermissionError || err instanceof NotFoundError || err instanceof RateLimitError || err instanceof UpstreamError) {
          throw err;
        }
        if (attempt < retries) {
          const backoff = Math.min(1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 250), 8000);
          await sleep(backoff);
          attempt++;
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }

  async fetchSpreadsheet(spreadsheetId: string): Promise<SpreadsheetMetadata> {
    const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}`;
    const params = new URLSearchParams({
      includeGridData: 'false',
      fields: 'sheets(properties(sheetId,title,index,gridProperties(rowCount,columnCount)))',
      key: this.apiKey,
    });
    const url = `${base}?${params.toString()}`;
    const data = await this.request<any>(url);
    const sheets: TabInfo[] = (data.sheets || []).map((s: any) => ({
      sheetId: s.properties.sheetId,
      title: s.properties.title,
      index: s.properties.index,
      gridProperties: {
        rowCount: s.properties.gridProperties?.rowCount ?? 0,
        columnCount: s.properties.gridProperties?.columnCount ?? 0,
      },
    }));
    return { sheets };
  }

  async getSheetByGid(spreadsheetId: string, gid: string): Promise<TabInfo | null> {
    const meta = await this.fetchSpreadsheet(spreadsheetId);
    const match = meta.sheets.find((s) => String(s.sheetId) === String(gid));
    return match || null;
  }

  async fetchHeaderRow(spreadsheetId: string, sheetTitle: string, headerRowIndex = 1): Promise<string[]> {
    const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}`;
    const range = `${sheetTitle}!${headerRowIndex}:${headerRowIndex}`;
    const params = new URLSearchParams({
      majorDimension: 'ROWS',
      valueRenderOption: 'UNFORMATTED_VALUE',
      key: this.apiKey,
    });
    const url = `${base}/values/${encodeURIComponent(range)}?${params.toString()}`;
    const data = await this.request<any>(url);
    const values: any[][] = data.values || [];
    const row = values[0] || [];
    return row.map((v) => normalizeHeader(String(v ?? '')));
  }

  async fetchRowsRange(
    spreadsheetId: string,
    sheetTitle: string,
    startRow: number,
    endRow: number,
    valueRenderOption: 'UNFORMATTED_VALUE' | 'FORMATTED_VALUE' = 'UNFORMATTED_VALUE'
  ): Promise<any[][]> {
    const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}`;
    const range = `${sheetTitle}!${startRow}:${endRow}`;
    const params = new URLSearchParams({
      majorDimension: 'ROWS',
      valueRenderOption,
      key: this.apiKey,
    });
    const url = `${base}/values/${encodeURIComponent(range)}?${params.toString()}`;
    const data = await this.request<any>(url);
    const values: any[][] = data.values || [];
    return values;
  }
}

function normalizeHeader(h: string): string {
  const trimmed = (h || '').trim();
  if (!trimmed) return '';
  // Replace spaces and special chars with underscore, collapse multiple underscores
  const normalized = trimmed
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return normalized || trimmed; // fall back to original if ends up empty
}
