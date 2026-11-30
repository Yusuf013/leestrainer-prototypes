/**
 * Token-server voor Lees & Luister (Novo-versie)
 * ------------------------------------------------
 * Waarom bestaat dit?
 *   De Novo Auth API vraagt om een publisherId en een publisherToken (de API-sleutel).
 *   Die sleutel mag NOOIT in de browser of in de openbare GitHub-repo staan, want dan kan
 *   iedereen hem kopiëren en de limiet van de opdrachtgever opmaken.
 *   Deze Worker bewaart de sleutel als geheime variabele en deelt alleen kortlevende
 *   tokens uit (access token: 20 minuten, refresh token: 1 dag).
 *
 * Endpoints (allebei POST, JSON):
 *   /token    { deviceId, code? }        → nieuw token-paar via Novo /v1/auth/sso
 *   /refresh  { token, refresh_token }   → nieuw token-paar via Novo /v1/auth/refresh
 *
 * Beveiliging:
 *   - Alleen verzoeken vanaf ALLOWED_ORIGINS (je GitHub Pages-site en localhost).
 *   - Rate limiting per IP-adres en een totaal-limiet voor alle gebruikers samen.
 *   - Optionele klascode (ACCESS_CODE): zonder de juiste code geen token.
 *   - Er worden GEEN extra permissions gegeven (geen Data API, geen audio terughalen).
 *   - Er gaat GEEN persoonlijke informatie naar Novo: userId is een willekeurige
 *     apparaat-ID, metadata bevat alleen de naam van het prototype.
 *   - De API-sleutel komt nooit in een antwoord of in de logs.
 */

const DEFAULT_AUTH_URL = 'https://auth-api.spraakherkenning.app.zwijsen.nl';
const DEVICE_ID = /^[a-f0-9-]{16,64}$/i; // willekeurige UUID uit de browser

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const originOk = allowed.includes(origin);
    const cors = originOk ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    } : { 'Vary': 'Origin' };
    const reply = (status, body) => new Response(JSON.stringify(body), {
      status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors },
    });

    if (request.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors });
    if (!originOk) return reply(403, { error: 'origin_not_allowed' });
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' });

    const path = new URL(request.url).pathname;
    if (path !== '/token' && path !== '/refresh') return reply(404, { error: 'not_found' });

    // ---- rate limiting (Cloudflare-binding; ontbreekt hij, dan wordt deze stap overgeslagen) ----
    const ip = request.headers.get('CF-Connecting-IP') || 'onbekend';
    if (env.PER_IP_LIMITER) {
      const { success } = await env.PER_IP_LIMITER.limit({ key: path + ':' + ip });
      if (!success) return reply(429, { error: 'rate_limited' });
    }
    if (env.GLOBAL_LIMITER) {
      const { success } = await env.GLOBAL_LIMITER.limit({ key: 'alle-gebruikers' });
      if (!success) return reply(429, { error: 'rate_limited' });
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 4096) return reply(413, { error: 'too_large' });
      body = JSON.parse(raw || '{}');
    } catch { return reply(400, { error: 'bad_json' }); }

    const authUrl = env.NOVO_AUTH_URL || DEFAULT_AUTH_URL;

    if (path === '/token') {
      if (!env.NOVO_PUBLISHER_ID || !env.NOVO_PUBLISHER_TOKEN) return reply(500, { error: 'server_not_configured' });
      if (env.ACCESS_CODE && !safeEqual(String(body.code || ''), env.ACCESS_CODE)) return reply(401, { error: 'code_required' });
      if (!DEVICE_ID.test(String(body.deviceId || ''))) return reply(400, { error: 'bad_device_id' });

      const userData = {
        userId: 'anon-' + body.deviceId,
        metadata: { prototype: 'lees-en-luister-novo' }, // nooit naam, leeftijd, geslacht, school…
      };
      if (env.NOVO_GROUP_ID) userData.groupId = env.NOVO_GROUP_ID;
      return forward(authUrl + '/v1/auth/sso', null, {
        publisherId: numOrString(env.NOVO_PUBLISHER_ID),
        publisherToken: env.NOVO_PUBLISHER_TOKEN,
        userData,
      }, reply);
    }

    // /refresh — heeft de API-sleutel niet nodig, maar loopt via hier zodat CORS en limieten kloppen
    if (typeof body.token !== 'string' || typeof body.refresh_token !== 'string' ||
        body.token.length > 4096 || body.refresh_token.length > 4096) return reply(400, { error: 'bad_tokens' });
    return forward(authUrl + '/v1/auth/refresh', body.token, { refresh_token: body.refresh_token }, reply);
  },
};

async function forward(url, bearer, payload, reply) {
  let res, data;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(bearer ? { authorization: 'Bearer ' + bearer } : {}) },
      body: JSON.stringify(payload),
    });
    data = await res.json().catch(() => null);
  } catch {
    return reply(502, { error: 'novo_unreachable' });
  }
  const p = data && data.data && data.data.payload;
  if (!res.ok || !p || !p.token) {
    // Geef alleen de statuscode door, niet de volledige foutmelding van Novo.
    return reply(res.status === 429 ? 429 : res.status === 401 ? 401 : 502, { error: res.status === 429 ? 'rate_limited' : 'novo_error', status: res.status });
  }
  // Alleen wat de browser nodig heeft.
  return reply(200, {
    token: p.token,
    refresh_token: p.refresh_token,
    access_token_expires_in: p.access_token_expires_in,
    refresh_token_expires_in: p.refresh_token_expires_in,
  });
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function numOrString(v) { return /^\d+$/.test(v) ? Number(v) : v; }
