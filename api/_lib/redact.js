// Secrets must never reach a log line.
//
// @neondatabase/serverless echoes the whole connection string in its error
// messages, which meant the database password was being written to Vercel's
// runtime logs on every failed health check.

const CONNECTION_STRING = /postgres(?:ql)?:\/\/[^\s"'`]+/gi;
const NEON_TOKEN = /npg_[A-Za-z0-9]+/g;
const AWS_KEY = /AKIA[0-9A-Z]{16}/g;
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;

export function redact(value) {
  return String(value == null ? '' : value)
    .replace(CONNECTION_STRING, 'postgresql://[redacted]')
    .replace(NEON_TOKEN, 'npg_[redacted]')
    .replace(AWS_KEY, '[aws-key-redacted]')
    .replace(JWT, '[jwt-redacted]');
}

// Describes a connection string without revealing it. Used when the driver
// rejects a value we cannot see: length, shape and any stray characters are
// usually enough to identify a bad paste.
export function describeConnectionString(raw) {
  if (raw == null) return { present: false };

  const value = String(raw);
  const chars = [...value];

  return {
    present: true,
    length: value.length,
    startsWithScheme: /^postgres(ql)?:\/\//.test(value),
    endsWithWhitespace: /\s$/.test(value),
    startsWithWhitespace: /^\s/.test(value),
    wrappedInQuotes: /^["']/.test(value) || /["']$/.test(value),
    hasNonAscii: chars.some(ch => ch.charCodeAt(0) > 126),
    hasWhitespace: /\s/.test(value),
    head: redact(value.slice(0, 24)),
    tail: redact(value.slice(-14))
  };
}
