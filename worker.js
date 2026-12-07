/**
 * V-Bridge-Worker v2.1
 */

const ALLOWED_HOSTS = new Set();

const DECOY_HTML = '<html><head><title>404 Not Found</title></head><body><center><h1>404 Not Found</h1></center><hr><center>nginx</center></body></html>';
const NOISE_PATHS = new Set(['/favicon.ico', '/robots.txt']);
const NOISE_PREFIXES = ['/.env', '/.git', '/.well-known', '/.DS_Store', '/.htaccess'];
const ALLOWED_METHODS = new Set(['GET', 'POST', 'HEAD', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']);
const STRIP_REQ_HEADERS = [
  'cf-connecting-ip', 'cf-connecting-ipv6', 'cf-ipcountry', 'cf-ray', 'cf-visitor',
  'cf-worker', 'cf-workers-preview-token', 'cdn-loop', 'true-client-ip',
  'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-real-ip', 'forwarded',
  'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform'
];
const STRIP_RES_HEADERS = ['cf-ray', 'alt-svc', 'cf-cache-status', 'x-powered-by', 'x-cloudflare-request-id'];
const PLAIN_HTTP_PORTS = new Set(['80', '8080', '8880', '2052', '2082', '2086', '2095']);
const STATIC_EXT_RE = /\.(?:php|html?|aspx?|jsp|txt|xml|css|js|png|jpe?g|gif|svg|ico|map)$/i;

const httpFallbackCache = new Map();
const CACHE_TTL = 300_000;

const decoy = (status = 404) =>
  new Response(status === 404 ? DECOY_HTML : null, {
    status,
    headers: {
      'content-type': 'text/html; charset=UTF-8',
      server: 'nginx',
      connection: 'close',
    },
  });

function parseIPv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  const octets = [+m[1], +m[2], +m[3], +m[4]];
  return octets.some((n) => n > 255) ? null : octets;
}

function isRestrictedIP(host, ipv4) {
  if (ipv4) {
    const [a, b] = ipv4;
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const lower = host.toLowerCase();
  return (
    lower === '::' ||
    lower === '::1' ||
    lower.startsWith('fe80:') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd')
  );
}

function parseTarget(pathname) {
  const raw = pathname.slice(1);
  const slashIdx = raw.indexOf('/');
  const firstSeg = slashIdx === -1 ? raw : raw.slice(0, slashIdx);
  let rest = slashIdx === -1 ? '' : raw.slice(slashIdx + 1);

  let proto = null;
  let hostPort = firstSeg;

  if (firstSeg === 'http' || firstSeg === 'https') {
    if (!rest) return null;
    proto = firstSeg;
    const nextSlash = rest.indexOf('/');
    hostPort = nextSlash === -1 ? rest : rest.slice(0, nextSlash);
    rest = nextSlash === -1 ? '' : rest.slice(nextSlash + 1);
  }

  if (!hostPort) return null;

  let host = hostPort;
  let port = '';

  if (hostPort.startsWith('[')) {
    const end = hostPort.indexOf(']');
    if (end === -1) return null;
    host = hostPort.slice(1, end);
    const tail = hostPort.slice(end + 1);
    if (tail) {
      if (!tail.startsWith(':')) return null;
      port = tail.slice(1);
    }
  } else {
    const colon = hostPort.indexOf(':');
    if (colon !== -1) {
      host = hostPort.slice(0, colon);
      port = hostPort.slice(colon + 1);
    }
  }

  if (!host || host.includes('@') || (!host.includes('.') && !host.includes(':'))) return null;
  if (!proto && !port && slashIdx === -1 && STATIC_EXT_RE.test(host)) return null;
  if (port && (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535)) return null;

  return { proto, host, port, path: '/' + rest };
}

function cacheHttpHost(key) {
  if (httpFallbackCache.size >= 200) httpFallbackCache.clear();
  httpFallbackCache.set(key, Date.now() + CACHE_TTL);
}

export default {
  async fetch(req) {
    try {
      const url = new URL(req.url);
      const { pathname, search } = url;

      if (pathname === '/' || NOISE_PATHS.has(pathname) || NOISE_PREFIXES.some((p) => pathname.startsWith(p))) {
        return decoy(pathname === '/' ? 404 : 204);
      }

      if (!ALLOWED_METHODS.has(req.method)) {
        return decoy(404);
      }

      const parsed = parseTarget(pathname);
      if (!parsed) return decoy(404);

      const { proto: explicitProto, host, port, path } = parsed;

      if (ALLOWED_HOSTS.size > 0 && !ALLOWED_HOSTS.has(host.toLowerCase())) {
        return decoy(404);
      }

      const ipv4 = parseIPv4(host);
      const isIPv6 = !ipv4 && host.includes(':');
      const isIP = Boolean(ipv4 || isIPv6);
      if (isIP && isRestrictedIP(host, ipv4)) {
        return decoy(404);
      }

      const resolvedHost = ipv4
        ? `${ipv4.join('-')}.sslip.io`
        : isIPv6
          ? `${host.replace(/:/g, '-')}.sslip.io`
          : host;

      const hostWithPort = port ? `${resolvedHost}:${port}` : resolvedHost;
      const cachedExp = httpFallbackCache.get(hostWithPort);
      const useCachedHttp = cachedExp !== undefined && cachedExp > Date.now();
      if (cachedExp !== undefined && !useCachedHttp) httpFallbackCache.delete(hostWithPort);

      let scheme = explicitProto || 'https';
      if (!explicitProto && (isIP || useCachedHttp || (port && PLAIN_HTTP_PORTS.has(port)))) {
        scheme = 'http';
      }

      const httpUrl = `http://${hostWithPort}${path}${search}`;
      const targetUrl = `${scheme}://${hostWithPort}${path}${search}`;
      const isUpgrade = req.headers.has('upgrade');
      const hasBody = !isUpgrade && req.method !== 'GET' && req.method !== 'HEAD' && req.body !== null;

      const makeRequest = (dest, body) => {
        const headers = new Headers(req.headers);
        headers.delete('host');
        for (const name of STRIP_REQ_HEADERS) headers.delete(name);
        if (isUpgrade) headers.set('connection', 'Upgrade');

        const init = { method: req.method, headers, redirect: 'manual' };
        if (body !== undefined) init.body = body;
        if (!isUpgrade) init.cf = { cacheTtl: 0, cacheEverything: false };
        return new Request(dest, init);
      };

      const canFallback = !explicitProto && scheme === 'https';
      let res;

      if (canFallback && hasBody) {
        const cloned = req.clone();
        try {
          res = await fetch(makeRequest(targetUrl, cloned.body));
          if (res.status === 520 || res.status === 525 || res.status === 526) {
            await res.body?.cancel().catch(() => {});
            res = await fetch(makeRequest(httpUrl, req.body));
            if (res.status < 520) cacheHttpHost(hostWithPort);
          } else {
            await req.body?.cancel().catch(() => {});
          }
        } catch {
          res = await fetch(makeRequest(httpUrl, req.body));
          if (res.status < 520) cacheHttpHost(hostWithPort);
        }
      } else {
        const body = hasBody ? req.body : undefined;
        try {
          res = await fetch(makeRequest(targetUrl, body));
          if (canFallback && (res.status === 520 || res.status === 525 || res.status === 526)) {
            await res.body?.cancel().catch(() => {});
            res = await fetch(makeRequest(httpUrl, undefined));
            if (res.status < 520) cacheHttpHost(hostWithPort);
          }
        } catch (err) {
          if (!canFallback) throw err;
          res = await fetch(makeRequest(httpUrl, undefined));
          if (res.status < 520) cacheHttpHost(hostWithPort);
        }
      }

      if (res.status === 101) {
        return res;
      }

      const outHeaders = new Headers(res.headers);
      for (const name of STRIP_RES_HEADERS) outHeaders.delete(name);
      outHeaders.set('Server', 'nginx');
      outHeaders.set('Cache-Control', 'no-store, no-cache, must-revalidate');
      outHeaders.set('X-Content-Type-Options', 'nosniff');

      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: outHeaders,
      });
    } catch (err) {
      console.error(err);
      return new Response(null, { status: 502 });
    }
  },
};
