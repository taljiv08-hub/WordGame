import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';

function expandIpv6(ip) {
  const parts = ip.toLowerCase().split('::');
  if (parts.length > 2) return null;
  const left = parts[0] ? parts[0].split(':') : [];
  const right = parts[1] ? parts[1].split(':') : [];
  const missing = 8 - left.length - right.length;
  if ((parts.length === 1 && missing !== 0) || (parts.length === 2 && missing < 1)) return null;

  const expandPart = part => {
    if (part.includes('.')) {
      const octets = part.split('.').map(Number);
      if (octets.length !== 4 || octets.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
      return [
        ((octets[0] << 8) | octets[1]).toString(16),
        ((octets[2] << 8) | octets[3]).toString(16)
      ];
    }
    return [part];
  };
  const expanded = [
    ...left.flatMap(expandPart),
    ...Array(parts.length === 2 ? missing : 0).fill('0'),
    ...right.flatMap(expandPart)
  ];
  if (expanded.length !== 8 || expanded.some(part => !part || !/^[0-9a-f]{1,4}$/i.test(part))) return null;
  const result = [];
  for (const part of expanded) {
    result.push(parseInt(part, 16));
  }
  return result;
}

function inIpv6Prefix(ip, prefix, bits) {
  const fullWords = Math.floor(bits / 16);
  const remainingBits = bits % 16;
  for (let i = 0; i < fullWords; i++) {
    if (ip[i] !== prefix[i]) return false;
  }
  if (remainingBits) {
    const mask = (0xffff << (16 - remainingBits)) & 0xffff;
    if ((ip[fullWords] & mask) !== (prefix[fullWords] & mask)) return false;
  }
  return true;
}

export function isPrivateIp(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip === '::') return true;
  if (ip.startsWith('::ffff:')) {
    return isPrivateIp(ip.slice(7));
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    const words = expandIpv6(lower);
    if (!words) return true;
    const blockedRanges = [
      [[0, 0, 0, 0, 0, 0, 0, 0], 96],
      [[0xfc00, 0, 0, 0, 0, 0, 0, 0], 7],
      [[0xfe80, 0, 0, 0, 0, 0, 0, 0], 10],
      [[0xfec0, 0, 0, 0, 0, 0, 0, 0], 10],
      [[0xff00, 0, 0, 0, 0, 0, 0, 0], 8],
      [[0x0064, 0xff9b, 0, 0, 0, 0, 0, 0], 96],
      [[0x0064, 0xff9b, 0x0001, 0, 0, 0, 0, 0], 48],
      [[0x0100, 0, 0, 0, 0, 0, 0, 0], 64],
      [[0x2001, 0, 0, 0, 0, 0, 0, 0], 23],
      [[0x2001, 0xdb8, 0, 0, 0, 0, 0, 0], 32],
      [[0x2002, 0, 0, 0, 0, 0, 0, 0], 16],
      [[0x3fff, 0, 0, 0, 0, 0, 0, 0], 20]
    ];
    return blockedRanges.some(([prefix, bits]) => inIpv6Prefix(words, prefix, bits));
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

async function resolvePublicUrl(rawUrl, lookupFn) {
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
    return { url: u, address: host, family: net.isIPv6(host) ? 6 : 4 };
  }
  const records = await lookupFn(host, { all: true });
  if (!records || !records.length) throw new Error('Could not resolve hostname.');
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error('Target resolves to a private network address.');
    }
  }
  const publicRecord = records.find(record => !isPrivateIp(record.address));
  return { url: u, address: publicRecord.address, family: publicRecord.family || (net.isIPv6(publicRecord.address) ? 6 : 4) };
}

export async function validatePublicUrl(rawUrl, lookupFn = dns.lookup) {
  const resolved = await resolvePublicUrl(rawUrl, lookupFn);
  return resolved.url;
}

export async function fetchPublicUrl(rawUrl, {
  lookupFn = dns.lookup,
  timeoutMs = 15000,
  maxBytes = 6e6,
  maxRedirects = 5
} = {}) {
  let current = String(rawUrl);

  for (let redirects = 0; redirects <= maxRedirects; redirects++) {
    const { url, address, family } = await resolvePublicUrl(current, lookupFn);
    const requestFn = url.protocol === 'https:' ? https.request : http.request;
    const result = await new Promise((resolve, reject) => {
      const req = requestFn({
        protocol: url.protocol,
        hostname: address,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        servername: url.protocol === 'https:' ? url.hostname : undefined,
        method: 'GET',
        path: `${url.pathname}${url.search}`,
        headers: {
          Host: url.host,
          'User-Agent': 'Mozilla/5.0 (compatible; Wordwarden)',
          Accept: 'text/html,text/plain;q=0.9,*/*;q=0.5'
        },
        lookup: (_hostname, _options, callback) => callback(null, address, family)
      }, response => {
        const status = response.statusCode || 502;
        const location = response.headers.location;
        if (status >= 300 && status < 400 && location) {
          response.resume();
          resolve({ redirect: new URL(location, url).href });
          return;
        }
        const chunks = [];
        let size = 0;
        response.on('data', chunk => {
          size += chunk.length;
          if (size > maxBytes) {
            req.destroy(Object.assign(new Error('Target page is too large.'), { status: 413 }));
            return;
          }
          chunks.push(chunk);
        });
        response.on('end', () => resolve({
          status,
          headers: response.headers,
          body: Buffer.concat(chunks),
          url: url.href
        }));
        response.on('error', reject);
      });
      req.setTimeout(timeoutMs, () => req.destroy(Object.assign(new Error('Target took too long to answer.'), { status: 504 })));
      req.on('error', reject);
      req.end();
    });

    if (result.redirect) {
      if (redirects === maxRedirects) {
        throw Object.assign(new Error('Too many redirects.'), { status: 502 });
      }
      current = result.redirect;
      continue;
    }
    return result;
  }

  throw Object.assign(new Error('Too many redirects.'), { status: 502 });
}
