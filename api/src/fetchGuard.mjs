import dns from 'node:dns/promises';
import net from 'node:net';

export function isPrivateIp(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip === '::') return true;
  if (ip.startsWith('::ffff:')) {
    return isPrivateIp(ip.slice(7));
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80');
  }
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(n => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

export async function validatePublicUrl(rawUrl, lookupFn = dns.lookup) {
  let u;
  try {
    u = new URL(String(rawUrl));
  } catch {
    throw new Error('Invalid URL format.');
  }
  if (!/^https?:$/.test(u.protocol)) {
    throw new Error('Only http and https links work.');
  }
  const host = u.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local and internal network addresses are blocked.');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Private IP addresses are blocked.');
    return u;
  }
  const records = await lookupFn(host, { all: true });
  if (!records || !records.length) throw new Error('Could not resolve hostname.');
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error('Target resolves to a private network address.');
    }
  }
  return u;
}
