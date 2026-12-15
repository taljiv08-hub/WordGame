import crypto from 'node:crypto';

function encode(value) {
  return Buffer.from(value).toString('base64url');
}

function sign(value, secret) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

export function issuePlayerToken(uid, secret, ttlSeconds = 24 * 60 * 60) {
  const payload = encode(JSON.stringify({
    uid,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  }));
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyPlayerToken(token, secret) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;

  const expected = sign(parts[0], secret);
  const actual = Buffer.from(parts[1]);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !crypto.timingSafeEqual(actual, wanted)) return null;

  try {
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (!payload || typeof payload.uid !== 'string' || !Number.isFinite(payload.exp)) return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload.uid;
  } catch {
    return null;
  }
}
