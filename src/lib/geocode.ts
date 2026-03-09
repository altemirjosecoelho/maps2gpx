export interface Coord {
  lat: number;
  lon: number;
  displayName: string;
}

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const RATE_LIMIT_MS = 1200;
const MAX_RETRIES = 3;

/** Global throttle: tracks when the last Nominatim request was sent */
let lastRequestAt = 0;

async function waitForRateLimit() {
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < RATE_LIMIT_MS) {
    const wait = RATE_LIMIT_MS - elapsed;
    console.log(`[geocode] rate limit: aguardando ${wait}ms`);
    await new Promise((r) => setTimeout(r, wait));
  }
  lastRequestAt = Date.now();
}

/** Returns true if the string looks like "lat,lon" coordinates */
export function isCoordString(s: string): boolean {
  return /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(s.trim());
}

/** Parse a "lat,lon" string into a Coord */
export function parseCoordString(s: string, label?: string): Coord {
  const [lat, lon] = s.trim().split(',').map(Number);
  return { lat, lon, displayName: label ?? `${lat}, ${lon}` };
}

/**
 * Call Nominatim with automatic rate limiting and retry on 429.
 * Returns null if the query returned no results (not an error).
 */
async function nominatimSearch(q: string, attempt = 1): Promise<Coord | null> {
  await waitForRateLimit();

  console.log(`[geocode] Nominatim query (tentativa ${attempt}): "${q}"`);
  const params = new URLSearchParams({ q, format: 'json', limit: '1' });
  const res = await fetch(`${NOMINATIM}?${params}`, {
    headers: { 'User-Agent': 'maps2gpx/1.0 (open-source tool)' },
  });

  if (res.status === 429) {
    if (attempt > MAX_RETRIES) {
      throw new Error(`Nominatim: limite de requisições atingido após ${MAX_RETRIES} tentativas (429). Aguarde alguns segundos e tente novamente.`);
    }
    const backoff = attempt * 2000;
    console.warn(`[geocode] 429 recebido — aguardando ${backoff}ms antes de retry ${attempt}/${MAX_RETRIES}`);
    await new Promise((r) => setTimeout(r, backoff));
    return nominatimSearch(q, attempt + 1);
  }

  if (!res.ok) {
    throw new Error(`Nominatim retornou HTTP ${res.status} para query "${q}"`);
  }

  const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;

  if (!data.length) {
    console.log(`[geocode] Nenhum resultado para: "${q}"`);
    return null;
  }

  const coord = {
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon),
    displayName: data[0].display_name,
  };
  console.log(`[geocode] Encontrado: "${coord.displayName.slice(0, 60)}..." (${coord.lat}, ${coord.lon})`);
  return coord;
}

/**
 * Build progressively simpler fallback queries from a full address string.
 * e.g. "SC-418, km 16 - Pirabeiraba, Joinville - SC, 89239-400"
 *   → ["SC-418, Pirabeiraba, Joinville, SC", "Pirabeiraba, Joinville, SC", "Joinville, SC", "Joinville"]
 */
function buildFallbackQueries(query: string): string[] {
  let clean = query.replace(/\b\d{5}-?\d{3}\b/g, '').replace(/\s{2,}/g, ' ').trim();
  clean = clean.replace(/\bkm\s*[\d,.]+\b/gi, '').trim();
  const parts = clean
    .split(/\s*-\s*|\s*,\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  const fallbacks: string[] = [];
  for (let i = 0; i < parts.length - 1; i++) {
    const attempt = parts.slice(i).join(', ');
    if (attempt && !fallbacks.includes(attempt)) fallbacks.push(attempt);
  }
  return fallbacks;
}

/** Geocode a place name or coordinate string, with progressive fallback on failure */
export async function geocode(query: string, label?: string): Promise<Coord> {
  if (isCoordString(query)) {
    console.log(`[geocode] Coordenada direta: "${query}" (label: "${label ?? query}")`);
    return parseCoordString(query, label);
  }

  console.log(`[geocode] Geocodificando: "${query}"`);

  const exact = await nominatimSearch(query);
  if (exact) return exact;

  const fallbacks = buildFallbackQueries(query);
  console.log(`[geocode] Fallbacks gerados: ${JSON.stringify(fallbacks)}`);

  for (const attempt of fallbacks) {
    const result = await nominatimSearch(attempt);
    if (result) return result;
  }

  throw new Error(
    `Não foi possível geocodificar: "${query}". Tente uma URL com coordenadas ou endereços menos específicos.`
  );
}

/** Geocode all waypoints sequentially (rate limiting is handled globally inside geocode) */
export async function geocodeAll(waypoints: string[], labels?: string[]): Promise<Coord[]> {
  const needsGeocoding = waypoints.filter((wp) => !isCoordString(wp)).length;
  console.log(
    `[geocode] ${waypoints.length} waypoint(s): ${needsGeocoding} precisam de geocodificação, ${waypoints.length - needsGeocoding} são coordenadas diretas`
  );
  const coords: Coord[] = [];
  for (let i = 0; i < waypoints.length; i++) {
    const coord = await geocode(waypoints[i], labels?.[i]);
    coords.push(coord);
  }
  return coords;
}
