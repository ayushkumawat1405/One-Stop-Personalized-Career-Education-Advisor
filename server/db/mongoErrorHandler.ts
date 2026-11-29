/**
 * MongoDB Connection Error & URI Sanitization Utilities
 */

/**
 * Sanitizes MongoDB connection URIs and log messages to prevent
 * leaking passwords, credentials, tokens, or private secrets in logs.
 */
export function sanitizeUri(uri?: string): string {
  if (!uri) return '';
  return uri.replace(/\/\/(.*?):(.*?)@/, '//$1:****@');
}

export function sanitizeError(err: any): string {
  if (!err) return 'Unknown error';
  const msg = err.message || String(err);
  return sanitizeUri(msg);
}

/**
 * Identifies if an error is a MongoDB connection/network failure
 * rather than an application-level validation or query error.
 */
export function isMongoConnectionError(err: any): boolean {
  if (!err) return false;

  const errorName = err.name || '';
  const errorMessage = (err.message || '').toLowerCase();
  const errorCode = err.code || '';

  // Specific MongoDB driver connection error classes
  const connectionErrorNames = [
    'MongoNetworkError',
    'MongoServerSelectionError',
    'MongoTimeoutError',
    'MongoNotConnectedError',
    'MongoTopologyClosedError',
    'MongoNetworkTimeoutError',
    'MongoCompatibilityError'
  ];

  if (connectionErrorNames.includes(errorName)) {
    return true;
  }

  // Common OS / Socket network error codes
  const networkErrorCodes = [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'EPIPE',
    'EHOSTUNREACH',
    'ECONNRESET',
    'ENETUNREACH',
    'EAI_AGAIN'
  ];

  if (networkErrorCodes.includes(errorCode)) {
    return true;
  }

  // Error message heuristics
  if (
    errorMessage.includes('connect econnrefused') ||
    errorMessage.includes('serverselectiontimeout') ||
    errorMessage.includes('topology was destroyed') ||
    errorMessage.includes('connection timed out') ||
    errorMessage.includes('client must be connected') ||
    errorMessage.includes('closed before receiving a response') ||
    errorMessage.includes('no connection available') ||
    errorMessage.includes('socket closed') ||
    errorMessage.includes('pool was destroyed') ||
    errorMessage.includes('not connected to any servers')
  ) {
    return true;
  }

  return false;
}
