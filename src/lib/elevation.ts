import type { RoutePoint } from './routing';

const OPEN_ELEVATION_URL = 'https://api.open-elevation.com/api/v1/lookup';
const MAX_SAMPLES = 300;
const TIMEOUT_MS = 20000;

export interface ElevationStats {
  gain: number;
  loss: number;
  min: number;
  max: number;
}

/**
 * Sample indices evenly from [0, total), always including first and last.
 */
function sampleIndices(total: number, maxSamples: number): number[] {
  if (total <= maxSamples) return Array.from({ length: total }, (_, i) => i);
  const step = total / (maxSamples - 1);
  const indices = Array.from({ length: maxSamples - 1 }, (_, i) => Math.round(i * step));
  indices.push(total - 1);
  return [...new Set(indices)].sort((a, b) => a - b);
}

/**
 * Fetch elevation from Open-Elevation for given lat/lon pairs.
 * Returns null on error (graceful degradation).
 */
async function fetchElevations(
  locations: Array<{ latitude: number; longitude: number }>
): Promise<number[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(OPEN_ELEVATION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ locations }),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as { results?: Array<{ elevation: number }> };
    if (!data.results || data.results.length !== locations.length) {
      throw new Error('Resposta inválida');
    }

    return data.results.map((r) => Math.round(r.elevation * 10) / 10);
  } catch (err) {
    clearTimeout(timer);
    console.warn('[elevation] Falhou — continuando sem elevação:', err instanceof Error ? err.message : err);
    return null;
  }
}

/**
 * Add elevation to all route points using Open-Elevation API.
 * Samples up to MAX_SAMPLES points and interpolates for the rest.
 * Returns original points unchanged on API failure (graceful degradation).
 */
export async function addElevation(points: RoutePoint[]): Promise<RoutePoint[]> {
  if (points.length === 0) return points;

  const indices = sampleIndices(points.length, MAX_SAMPLES);
  const sampled = indices.map((i) => ({ latitude: points[i].lat, longitude: points[i].lon }));

  console.log(`[elevation] Buscando elevação para ${indices.length} pontos amostrados de ${points.length} totais`);

  const elevations = await fetchElevations(sampled);
  if (!elevations) return points;

  console.log(`[elevation] Elevações recebidas. Interpolando para ${points.length} pontos...`);

  // Assign sampled elevations and linearly interpolate for intermediate points
  const result: RoutePoint[] = points.map((p) => ({ ...p }));

  for (let s = 0; s < indices.length; s++) {
    result[indices[s]].ele = elevations[s];
  }

  for (let s = 0; s < indices.length - 1; s++) {
    const i0 = indices[s];
    const i1 = indices[s + 1];
    const e0 = elevations[s];
    const e1 = elevations[s + 1];
    for (let i = i0 + 1; i < i1; i++) {
      const t = (i - i0) / (i1 - i0);
      result[i].ele = Math.round((e0 + (e1 - e0) * t) * 10) / 10;
    }
  }

  return result;
}

/** Calculate elevation statistics from a set of points that have elevation data. */
export function calcElevationStats(points: RoutePoint[]): ElevationStats | null {
  const elevs = points.map((p) => p.ele).filter((e): e is number => e !== undefined);
  if (elevs.length === 0) return null;

  let gain = 0;
  let loss = 0;
  for (let i = 1; i < elevs.length; i++) {
    const diff = elevs[i] - elevs[i - 1];
    if (diff > 0) gain += diff;
    else loss += Math.abs(diff);
  }

  return {
    gain: Math.round(gain),
    loss: Math.round(loss),
    min: Math.round(Math.min(...elevs)),
    max: Math.round(Math.max(...elevs)),
  };
}
