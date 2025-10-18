import { ValidationError } from '../lib/errors';

export type ParsedGoogleSheetURL = {
  spreadsheetId: string;
  gid: string | null;
};

const DOCS_HOSTS = new Set([
  'docs.google.com',
  'www.docs.google.com',
]);

export function parseGoogleSheetURL(input: string): ParsedGoogleSheetURL {
  let url: URL;
  try {
    url = new URL(input);
  } catch (e) {
    throw new ValidationError('Invalid URL');
  }

  if (!DOCS_HOSTS.has(url.host)) {
    throw new ValidationError('URL must be a Google Sheets URL (docs.google.com)');
  }

  // Expect path like /spreadsheets/d/<spreadsheetId>/... or /spreadsheets/u/1/d/<spreadsheetId>/...
  const parts = url.pathname.split('/').filter(Boolean);
  const dIndex = parts.findIndex((p) => p === 'd');

  let spreadsheetId: string | undefined;
  if (parts[0] === 'spreadsheets' && dIndex !== -1 && parts.length > dIndex + 1) {
    spreadsheetId = parts[dIndex + 1];
  }

  if (!spreadsheetId) {
    throw new ValidationError('Could not extract spreadsheetId from URL');
  }

  // gid may be in hash or query string
  let gid: string | null = null;
  if (url.hash) {
    const hash = url.hash.replace(/^#/, '');
    const params = new URLSearchParams(hash);
    gid = params.get('gid');
  }
  if (!gid) {
    gid = url.searchParams.get('gid');
  }

  return { spreadsheetId, gid };
}

export function extractSpreadsheetId(input: string): string {
  const { spreadsheetId } = parseGoogleSheetURL(input);
  return spreadsheetId;
}

export function extractGid(input: string): string | null {
  const { gid } = parseGoogleSheetURL(input);
  return gid;
}
