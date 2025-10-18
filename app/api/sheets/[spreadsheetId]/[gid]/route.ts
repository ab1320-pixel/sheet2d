import { GoogleSheetsClient } from '../../../../../src/lib/googleSheetsClient';
import { BaseAPIError, NotFoundError, PermissionError, RateLimitError, ValidationError, toErrorResponsePayload } from '../../../../../src/lib/errors';

// Simple type inference
function inferType(values: any[]): 'string' | 'number' | 'boolean' | 'date' | 'null' | 'mixed' {
  let hasString = false;
  let hasNumber = false;
  let hasBoolean = false;
  let hasDate = false;
  let hasNull = false;
  for (const v of values) {
    if (v === null || v === undefined || v === '') {
      hasNull = true;
      continue;
    }
    if (typeof v === 'number') {
      hasNumber = true;
      continue;
    }
    if (typeof v === 'boolean') {
      hasBoolean = true;
      continue;
    }
    if (typeof v === 'string') {
      const s = v.trim();
      if (!s) { hasNull = true; continue; }
      // Try boolean
      if (s.toLowerCase() === 'true' || s.toLowerCase() === 'false') {
        hasBoolean = true;
        continue;
      }
      // Try number
      const n = Number(s);
      if (!Number.isNaN(n) && /^[-+]?\d*(?:\.\d+)?(?:e[-+]?\d+)?$/i.test(s)) {
        hasNumber = true;
        continue;
      }
      // Try date
      const d = new Date(s);
      if (!isNaN(d.getTime())) {
        hasDate = true;
        continue;
      }
      hasString = true;
      continue;
    }
    hasString = true;
  }
  const types = [hasString, hasNumber, hasBoolean, hasDate, hasNull].filter(Boolean).length;
  if (types > 1) return 'mixed';
  if (hasNumber) return 'number';
  if (hasBoolean) return 'boolean';
  if (hasDate) return 'date';
  if (hasString) return 'string';
  return 'null';
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json; charset=utf-8', ...(init?.headers || {}) },
    status: init?.status || 200,
  });
}

export async function GET(req: Request, context: { params: { spreadsheetId: string; gid: string } }) {
  try {
    const { spreadsheetId, gid } = context.params || ({} as any);
    if (!spreadsheetId || !gid) {
      throw new ValidationError('Both spreadsheetId and gid are required');
    }

    const url = new URL(req.url);
    const pageSizeParam = url.searchParams.get('pageSize');
    const pageSize = Math.min(Math.max(parseInt(pageSizeParam || '100', 10) || 100, 1), 1000);

    const cursorParam = url.searchParams.get('cursor');
    const headerRowIndexParam = url.searchParams.get('headerRowIndex');
    const headerRowIndex = Math.max(parseInt(headerRowIndexParam || '1', 10) || 1, 0);

    let startRow: number;
    if (cursorParam) {
      try {
        const decoded = JSON.parse(Buffer.from(cursorParam, 'base64').toString('utf8')) as { startRow: number };
        startRow = Math.max(decoded.startRow || (headerRowIndex > 0 ? headerRowIndex + 1 : 1), 1);
      } catch {
        throw new ValidationError('Invalid cursor');
      }
    } else {
      startRow = headerRowIndex > 0 ? headerRowIndex + 1 : 1;
    }
    const endRow = startRow + pageSize - 1;

    const apiKey = process.env.GOOGLE_SHEETS_API_KEY || req.headers.get('x-goog-api-key') || req.headers.get('x-google-api-key') || '';
    if (!apiKey) {
      throw new ValidationError('Missing Google Sheets API key. Set GOOGLE_SHEETS_API_KEY env or send x-goog-api-key header.');
    }

    const client = new GoogleSheetsClient(apiKey);

    const sheet = await client.getSheetByGid(spreadsheetId, gid);
    if (!sheet) {
      throw new NotFoundError(`Sheet with gid ${gid} not found in spreadsheet ${spreadsheetId}`);
    }

    let headers: string[] = [];
    if (headerRowIndex > 0) {
      headers = await client.fetchHeaderRow(spreadsheetId, sheet.title, headerRowIndex);
    }
    const values = await client.fetchRowsRange(spreadsheetId, sheet.title, startRow, endRow, 'UNFORMATTED_VALUE');

    const normalizedHeaders = headers.length > 0
      ? headers.map((h, idx) => h || `column_${idx + 1}`)
      : Array.from({ length: Math.max(...values.map((r) => r.length), 0) }, (_, i) => `column_${i + 1}`);

    const rows = values.map((row) => {
      const obj: Record<string, any> = {};
      for (let i = 0; i < normalizedHeaders.length; i++) {
        obj[normalizedHeaders[i]] = i < row.length ? (row[i] === '' ? null : row[i]) : null;
      }
      return obj;
    });

    const columnSamples: Record<string, any[]> = {};
    for (const name of normalizedHeaders) columnSamples[name] = [];
    for (const r of rows) {
      for (const name of normalizedHeaders) {
        columnSamples[name].push(r[name]);
      }
    }
    const schema = {
      columns: normalizedHeaders.map((name, index) => ({
        name,
        index,
        type: inferType(columnSamples[name]),
      })),
      headerRowIndex,
    };

    const hasMore = values.length === pageSize;
    const nextCursor = hasMore ? Buffer.from(JSON.stringify({ startRow: endRow + 1 }), 'utf8').toString('base64') : null;

    return jsonResponse({
      spreadsheetId,
      gid,
      sheet: {
        title: sheet.title,
        index: sheet.index,
        gridProperties: sheet.gridProperties,
      },
      schema,
      pageInfo: {
        pageSize,
        hasMore,
        nextCursor,
      },
      rows,
    });
  } catch (err) {
    const payload = toErrorResponsePayload(err);
    const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8' };
    if (err instanceof RateLimitError && err.retryAfter) {
      headers['retry-after'] = String(err.retryAfter);
    }
    return new Response(JSON.stringify(payload), { status: payload.status, headers });
  }
}
