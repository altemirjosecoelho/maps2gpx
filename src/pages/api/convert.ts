import type { APIRoute } from 'astro';
import { resolveShortUrl, parseGoogleMapsUrl } from '../../lib/parseUrl';
import { geocodeAll } from '../../lib/geocode';
import { fetchRouteWithSummary } from '../../lib/routing';
import { buildGpx } from '../../lib/gpx';
import { buildKml } from '../../lib/kml';
import { addElevation, calcElevationStats } from '../../lib/elevation';
import { increment } from '../../lib/stats';

export const POST: APIRoute = async ({ request }) => {
  const start = Date.now();
  console.log('\n[convert] ── Nova requisição ──────────────────────');

  try {
    const body = (await request.json()) as { url?: string; withElevation?: boolean };
    const rawUrl = (body.url ?? '').trim();
    const withElevation = body.withElevation !== false; // default true

    if (!rawUrl) {
      return json({ error: 'URL não informada.' }, 400);
    }

    console.log(`[convert] URL recebida: ${rawUrl}`);
    console.log(`[convert] Elevação solicitada: ${withElevation}`);

    console.log('[convert] Resolvendo URL curta (se aplicável)...');
    const resolvedUrl = await resolveShortUrl(rawUrl);
    if (resolvedUrl !== rawUrl) {
      console.log(`[convert] URL resolvida: ${resolvedUrl}`);
    }

    console.log('[convert] Parseando URL do Google Maps...');
    const { waypoints, waypointLabels, travelMode } = parseGoogleMapsUrl(resolvedUrl);
    console.log(`[convert] Waypoints (${waypoints.length}): ${JSON.stringify(waypoints)}`);
    console.log(`[convert] Modo de transporte: ${travelMode}`);

    console.log('[convert] Geocodificando waypoints...');
    const coords = await geocodeAll(waypoints, waypointLabels);
    console.log(`[convert] ${coords.length} coordenada(s) obtida(s).`);

    console.log('[convert] Calculando rota via OSRM...');
    const { points: rawPoints, summary } = await fetchRouteWithSummary(coords, travelMode);
    console.log(`[convert] Rota: ${rawPoints.length} pontos | ${summary.distanceKm} km | ${summary.durationMin} min`);

    // Optionally enrich points with elevation data
    const points = withElevation ? await addElevation(rawPoints) : rawPoints;
    const elevationStats = calcElevationStats(points);

    if (elevationStats) {
      console.log(`[convert] Elevação — ganho: ${elevationStats.gain}m | min: ${elevationStats.min}m | max: ${elevationStats.max}m`);
    }

    const routeName = `${coords[0].displayName.split(',')[0]} → ${coords[coords.length - 1].displayName.split(',')[0]}`;

    const gpx = buildGpx(points, coords, routeName);
    const kml = buildKml(points, coords, routeName);

    // Return map points (sampled to max 2000 for payload efficiency)
    const mapStep = Math.max(1, Math.floor(points.length / 2000));
    const mapPoints = points
      .filter((_, i) => i % mapStep === 0 || i === points.length - 1)
      .map((p) => ({ lat: p.lat, lon: p.lon, ele: p.ele }));

    const waypointCoords = coords.map((c) => ({
      lat: c.lat,
      lon: c.lon,
      name: c.displayName.split(',')[0],
    }));

    console.log(`[convert] GPX: ${gpx.length}B | KML: ${kml.length}B | mapPoints: ${mapPoints.length}`);
    console.log(`[convert] Tempo total: ${Date.now() - start}ms`);
    console.log('[convert] ────────────────────────────────────────\n');

    increment('conversions');
    return json({
      gpx,
      kml,
      summary: { ...summary, elevationStats },
      routeName,
      waypointNames: coords.map((c) => c.displayName.split(',')[0]),
      waypointCoords,
      mapPoints,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido.';
    console.error(`[convert] ERRO após ${Date.now() - start}ms: ${message}`);
    if (err instanceof Error && err.stack) {
      console.error(`[convert] Stack: ${err.stack}`);
    }
    console.log('[convert] ────────────────────────────────────────\n');
    increment('errors');
    return json({ error: message }, 500);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
