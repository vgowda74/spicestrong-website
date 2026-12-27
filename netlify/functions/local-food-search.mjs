/**
 * Draft only: fixed Local food lookup, disabled until explicitly configured.
 * No console logging, data cache, user identity, Vision or provider pagination.
 */
const ROUTE = '/api/local-food-search';
const UPSTREAM = 'https://api.edamam.com/api/food-database/v2/parser';
const MAX_REQUEST_BYTES = 2048;
const MAX_UPSTREAM_BYTES = 750000;
const MAX_RESPONSE_BYTES = 300000;
const MAX_HINTS = 30;
const NUTRIENT_CODES = [
  'ENERC_KCAL', 'PROCNT', 'CHOCDF', 'FAT', 'FIBTG', 'SUGAR', 'NA',
  'FASAT', 'CHOLE', 'CA', 'FE', 'FATRN', 'SUGAR.added',
];
const STORAGE_FIELDS = [
  'calories', 'proteinG', 'carbsG', 'fatG', 'fiberG', 'sugarG',
  'sodiumMg', 'saturatedFatG', 'cholesterolMg', 'calciumMg', 'ironMg',
  'transFatG', 'addedSugarG',
];
const REQUIRED_MACROS = ['calories', 'proteinG', 'carbsG', 'fatG'];

// Netlify enforces this before invocation. It is per IP+domain, not a global cap.
// Check the deployed rule in Netlify's post-processing log before enabling use.
export const config = {
  path: ROUTE,
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null;
const finite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000000;
const positive = value => finite(value) && value > 0;
function text(value, maximum) {
  if (typeof value !== 'string') return '';
  const clean = value.trim();
  if (!clean || clean.length > maximum || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(clean)) return '';
  if (/https?:\/\/|www\./i.test(clean)) return '';
  return clean;
}

function response(status, payload, origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'CDN-Cache-Control': 'no-store',
    'Netlify-CDN-Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;
  if (status === 405) headers.Allow = 'POST, OPTIONS';
  if (status === 429) headers['Retry-After'] = '60';
  return new Response(JSON.stringify(payload), { status, headers });
}

/** Stops reading an unbounded stream; neither content nor errors are logged. */
async function limitedText(stream, maximum, milliseconds) {
  if (!stream) return '';
  const reader = stream.getReader();
  let timer;
  const collect = async () => {
    const parts = [];
    let size = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maximum) {
          void reader.cancel().catch(() => {});
          throw new Error('body_limit');
        }
        parts.push(value);
      }
      const all = new Uint8Array(size);
      let offset = 0;
      for (const part of parts) { all.set(part, offset); offset += part.byteLength; }
      return new TextDecoder('utf-8', { fatal: true }).decode(all);
    } finally { reader.releaseLock(); }
  };
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      void reader.cancel().catch(() => {});
      reject(new Error('body_timeout'));
    }, milliseconds);
  });
  try { return await Promise.race([collect(), timeout]); }
  finally { clearTimeout(timer); }
}

function loggingPermissions() {
  const none = { accountFreeLocalLogs: false, storableNutrients: [], storableFoodFields: [] };
  // These are operator configuration fields, never supplied by the requester.
  // They do not prove licensing; leave unset until actual coverage is established.
  if (process.env.LOCAL_EDAMAM_ACCOUNT_FREE_LOGS_CONFIRMED !== 'true'
    || process.env.LOCAL_EDAMAM_TOTAL_CARBS_STORAGE_CONFIRMED !== 'true'
    || !process.env.LOCAL_EDAMAM_LOG_POLICY_REFERENCE?.trim()) return none;
  const requested = (process.env.LOCAL_EDAMAM_STORABLE_NUTRIENTS || '').split(',').map(value => value.trim()).filter(Boolean);
  if (requested.some(field => !STORAGE_FIELDS.includes(field)) || !REQUIRED_MACROS.every(field => requested.includes(field))) return none;
  const fields = ['id', 'name'];
  if (process.env.LOCAL_EDAMAM_BRAND_STORAGE_CONFIRMED === 'true') fields.push('brand');
  return { accountFreeLocalLogs: true, storableNutrients: [...new Set(requested)], storableFoodFields: fields };
}

function sanitizedHint(value) {
  const hint = record(value), food = record(hint?.food);
  if (!food) return null;
  const foodId = text(food.foodId, 256), label = text(food.label, 300);
  if (!/^[A-Za-z0-9_-]+$/.test(foodId) || !label) return null;
  const nutrients = {};
  const rawNutrients = record(food.nutrients);
  for (const code of NUTRIENT_CODES) if (finite(rawNutrients?.[code])) nutrients[code] = rawNutrients[code];
  const measures = [], uriMap = new Map(), seenMeasures = new Map();
  for (const raw of Array.isArray(hint.measures) ? hint.measures.slice(0, 30) : []) {
    const measure = record(raw), measureLabel = text(measure?.label, 100);
    if (!measure || !measureLabel || !positive(measure.weight)) continue;
    const key = `${measureLabel.toLowerCase()}|${measure.weight}`;
    let id = seenMeasures.get(key);
    if (!id) {
      id = `measure_${measures.length}`;
      seenMeasures.set(key, id);
      // Parser weights are grams. Do not invent ml conversions or densities.
      measures.push({ uri: id, label: measureLabel, weight: measure.weight });
    }
    if (typeof measure.uri === 'string' && measure.uri.length <= 1000) {
      if (uriMap.has(measure.uri) && uriMap.get(measure.uri) !== id) uriMap.set(measure.uri, null);
      else if (!uriMap.has(measure.uri)) uriMap.set(measure.uri, id);
    }
  }
  const servingSizes = [];
  for (const raw of Array.isArray(food.servingSizes) ? food.servingSizes.slice(0, 20) : []) {
    const serving = record(raw), servingLabel = text(serving?.label, 100);
    if (!serving || !servingLabel || !positive(serving.quantity)) continue;
    const internalMeasure = typeof serving.uri === 'string' ? uriMap.get(serving.uri) : null;
    servingSizes.push({ quantity: serving.quantity, label: servingLabel, ...(internalMeasure ? { uri: internalMeasure } : {}) });
  }
  const brand = text(food.brand, 200);
  return { food: { foodId, label, ...(brand ? { brand } : {}), nutrients, ...(servingSizes.length ? { servingSizes } : {}) }, measures };
}

function sanitizedHints(data) {
  const source = record(data);
  if (!source) throw new Error('upstream_shape');
  if (!Array.isArray(source.hints) && !Array.isArray(source.parsed)) throw new Error('upstream_shape');
  const pool = [...(Array.isArray(source.parsed) ? source.parsed.slice(0, 10) : []), ...(Array.isArray(source.hints) ? source.hints.slice(0, 60) : [])];
  const rows = new Map();
  for (const item of pool) {
    const hint = sanitizedHint(item);
    if (!hint) continue;
    const existing = rows.get(hint.food.foodId);
    if (!existing || hint.measures.length > existing.measures.length) rows.set(hint.food.foodId, hint);
    if (rows.size >= MAX_HINTS) break;
  }
  // Deliberately omit query echo, photos, ingredients, _links, URLs and raw errors.
  return [...rows.values()];
}

export default async function localFoodSearch(request) {
  let url;
  try { url = new URL(request.url); } catch { return response(400, { error: 'invalid_request' }); }
  const hosts = (process.env.LOCAL_FOOD_SEARCH_ALLOWED_HOSTS || 'spicestrong.app').split(',').map(host => host.trim().toLowerCase()).filter(host => /^[a-z0-9.-]+$/.test(host));
  // Also reject the default /.netlify/functions alias so only the rate-limited
  // custom path can reach Edamam. Neither alternate paths nor query URLs work.
  if (url.protocol !== 'https:' || !hosts.includes(url.hostname) || url.pathname !== ROUTE || url.search) return response(404, { error: 'not_found' });
  const requestOrigin = request.headers.get('origin');
  const origin = requestOrigin === url.origin ? requestOrigin : undefined;
  if (requestOrigin && !origin) return response(403, { error: 'origin_not_allowed' });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Origin': origin || url.origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '0', 'Cache-Control': 'no-store', Vary: 'Origin',
  } });
  if (request.method !== 'POST') return response(405, { error: 'method_not_allowed' }, origin);
  if (process.env.LOCAL_FOOD_SEARCH_ENABLED !== 'true') return response(503, { error: 'food_search_unavailable' }, origin);
  const appId = process.env.LOCAL_EDAMAM_FOOD_APP_ID?.trim(), appKey = process.env.LOCAL_EDAMAM_FOOD_APP_KEY?.trim();
  if (!appId || !appKey || appId.length > 256 || appKey.length > 256 || /[\s\u0000-\u001f]/.test(appId + appKey)) return response(503, { error: 'food_search_unavailable' }, origin);
  const mediaType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') return response(415, { error: 'json_required' }, origin);
  const encoding = (request.headers.get('content-encoding') || 'identity').trim().toLowerCase();
  if (encoding !== 'identity') return response(415, { error: 'unsupported_encoding' }, origin);
  const contentLength = request.headers.get('content-length');
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_REQUEST_BYTES)) return response(413, { error: 'request_too_large' }, origin);
  let body;
  try { body = record(JSON.parse(await limitedText(request.body, MAX_REQUEST_BYTES, 2000))); }
  catch (error) { return response(error?.message === 'body_limit' ? 413 : error?.message === 'body_timeout' ? 408 : 400, { error: 'invalid_request' }, origin); }
  if (!body || Object.keys(body).length !== 1 || typeof body.query !== 'string') return response(400, { error: 'query_required' }, origin);
  const query = body.query.trim().replace(/\s+/g, ' ');
  if (query.length < 2 || query.length > 120 || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(query)) return response(400, { error: 'invalid_query' }, origin);
  if (request.signal.aborted) return response(408, { error: 'request_cancelled' }, origin);
  const upstream = new URL(UPSTREAM);
  upstream.searchParams.set('app_id', appId);
  upstream.searchParams.set('app_key', appKey);
  upstream.searchParams.set('ingr', query);
  upstream.searchParams.set('nutrition-type', 'logging');
  const controller = new AbortController();
  let deadlineExpired = false;
  const abort = () => controller.abort();
  request.signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => { deadlineExpired = true; controller.abort(); }, 8000);
  try {
    const result = await fetch(upstream, { method: 'GET', redirect: 'error', credentials: 'omit', signal: controller.signal, headers: { Accept: 'application/json' } });
    if (result.status === 429) { void result.body?.cancel().catch(() => {}); return response(429, { error: 'food_search_busy' }, origin); }
    if (!result.ok) { void result.body?.cancel().catch(() => {}); return response(502, { error: 'food_search_unavailable' }, origin); }
    const type = (result.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') { void result.body?.cancel().catch(() => {}); return response(502, { error: 'invalid_food_response' }, origin); }
    const hints = sanitizedHints(JSON.parse(await limitedText(result.body, MAX_UPSTREAM_BYTES, 6000)));
    const payload = { schemaVersion: 1, provider: 'edamam', hints, logging: loggingPermissions() };
    if (new TextEncoder().encode(JSON.stringify(payload)).byteLength > MAX_RESPONSE_BYTES) return response(502, { error: 'invalid_food_response' }, origin);
    return response(200, payload, origin);
  } catch {
    return response(deadlineExpired ? 504 : request.signal.aborted ? 408 : 502, { error: 'food_search_unavailable' }, origin);
  } finally { clearTimeout(timer); request.signal.removeEventListener('abort', abort); }
}
