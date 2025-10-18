export class BaseAPIError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status = 500, code?: string, details?: unknown) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends BaseAPIError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class NotFoundError extends BaseAPIError {
  constructor(message = 'Not found', details?: unknown) {
    super(message, 404, 'NOT_FOUND', details);
  }
}

export class PermissionError extends BaseAPIError {
  constructor(message = 'Permission denied', details?: unknown) {
    super(message, 403, 'PERMISSION_DENIED', details);
  }
}

export class RateLimitError extends BaseAPIError {
  retryAfter?: number;
  constructor(message = 'Rate limit exceeded', retryAfter?: number, details?: unknown) {
    super(message, 429, 'RATE_LIMITED', details);
    this.retryAfter = retryAfter;
  }
}

export class UpstreamError extends BaseAPIError {
  constructor(message = 'Upstream service error', status = 502, details?: unknown) {
    super(message, status, 'UPSTREAM_ERROR', details);
  }
}

export function toErrorResponsePayload(err: unknown) {
  const unknown = err as any;
  return {
    error: unknown?.code || 'INTERNAL_ERROR',
    message: unknown?.message || 'An unexpected error occurred',
    status: typeof unknown?.status === 'number' ? unknown.status : 500,
    details: unknown?.details ?? undefined,
  } as {
    error: string;
    message: string;
    status: number;
    details?: unknown;
  };
}
