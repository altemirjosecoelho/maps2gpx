export interface RouteInfo {
  /** lat,lon strings (when extracted from data blob) or address strings (fallback) */
  waypoints: string[];
  /** Human-readable labels for each waypoint (original address from URL path) */
  waypointLabels: string[];
  travelMode: 'driving' | 'walking' | 'cycling';
}

function decodeTravelMode(mode: string | null): RouteInfo['travelMode'] {
  if (mode === '1') return 'cycling';
  if (mode === '2') return 'driving';
  if (mode === '3') return 'walking';
  return 'driving';
}

/**
 * Extract waypoint coordinates embedded in the Google Maps data blob.
 * Pattern inside the blob: !2m2!1d{LON}!2d{LAT} — one per waypoint in order.
 * Returns null if no coordinates found.
 */
function extractCoordsFromDataBlob(dataBlob: string): Array<{ lat: number; lon: number }> | null {
  const regex = /!2m2!1d(-?\d+\.?\d*)!2d(-?\d+\.?\d*)/g;
  const coords: Array<{ lat: number; lon: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(dataBlob)) !== null) {
    coords.push({ lon: parseFloat(match[1]), lat: parseFloat(match[2]) });
  }
  return coords.length > 0 ? coords : null;
}

/**
 * Extract travel mode from the data blob.
 * Google Maps encodes it as !3e{N}: 0=driving, 1=walking, 2=cycling, 3=transit
 */
function extractTravelModeFromDataBlob(dataBlob: string): RouteInfo['travelMode'] {
  const match = dataBlob.match(/!3e(\d)/);
  if (!match) return 'driving';
  if (match[1] === '1') return 'walking';
  if (match[1] === '2') return 'cycling';
  return 'driving';
}

/** Resolve short URLs (maps.app.goo.gl) to the full URL */
export async function resolveShortUrl(url: string): Promise<string> {
  if (!url.includes('maps.app.goo.gl') && !url.includes('goo.gl')) return url;
  const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
  return res.url || url;
}

/**
 * Parse a Google Maps directions URL and extract waypoints.
 *
 * Supports:
 *   /maps/dir/?api=1&origin=...&destination=...&waypoints=...
 *   /maps/dir/PlaceA/PlaceB/PlaceC[@viewport][/data=...]
 *
 * When the URL contains a data blob with embedded coordinates (!2m2!1d...!2d...),
 * those are returned directly — skipping geocoding entirely.
 */
export function parseGoogleMapsUrl(rawUrl: string): RouteInfo {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error('URL inválida. Verifique e tente novamente.');
  }

  const path = url.pathname;
  const params = url.searchParams;

  // Format: /maps/dir/?api=1&origin=...&destination=...
  if (params.has('origin') && params.has('destination')) {
    const origin = params.get('origin')!.trim();
    const destination = params.get('destination')!.trim();
    const mid = params.get('waypoints')
      ? params.get('waypoints')!.split('|').map((w) => w.trim()).filter(Boolean)
      : [];
    const waypoints = [origin, ...mid, destination].filter(Boolean);
    const travelMode = decodeTravelMode(params.get('travelmode'));
    return { waypoints, waypointLabels: waypoints, travelMode };
  }

  // Format: /maps/dir/Origin/.../Destination[@viewport][/data=...]
  const dirMatch = path.match(/\/maps\/dir\/(.+)/);
  if (dirMatch) {
    const rawSegments = dirMatch[1].split('/');

    // Separate data blob from address segments
    const dataSegment = rawSegments.find((s) => s.startsWith('data='));
    const addressSegments = rawSegments
      .map((s) => decodeURIComponent(s.replace(/\+/g, ' ')).trim())
      .filter((s) => {
        if (!s) return false;
        if (s.startsWith('@')) return false;          // viewport anchor
        if (s.startsWith('data=')) return false;      // data blob
        if (/^\d+(\.\d+)?z$/.test(s)) return false;  // zoom level segment
        return true;
      });

    console.log(`[parseUrl] Segmentos de endereço filtrados (${addressSegments.length}): ${JSON.stringify(addressSegments)}`);

    if (addressSegments.length < 2) {
      throw new Error(
        'A URL não contém origem e destino. Certifique-se de que a rota está traçada no Google Maps.'
      );
    }

    // Try to extract precise coordinates from the data blob
    if (dataSegment) {
      const travelMode = extractTravelModeFromDataBlob(dataSegment);
      const embeddedCoords = extractCoordsFromDataBlob(dataSegment);

      console.log(`[parseUrl] Modo de transporte detectado no blob: ${travelMode}`);
      console.log(`[parseUrl] Coordenadas no blob: ${embeddedCoords?.length ?? 0}`);

      if (embeddedCoords && embeddedCoords.length === addressSegments.length) {
        console.log('[parseUrl] Coordenadas extraídas do data blob — geocodificação será ignorada');
        const waypoints = embeddedCoords.map((c) => `${c.lat},${c.lon}`);
        return { waypoints, waypointLabels: addressSegments, travelMode };
      }

      // Coord count mismatch (e.g. intermediate points collapsed) — still use travelMode
      console.log('[parseUrl] Quantidade de coordenadas não bate com waypoints — usando geocodificação');
      return { waypoints: addressSegments, waypointLabels: addressSegments, travelMode };
    }

    return { waypoints: addressSegments, waypointLabels: addressSegments, travelMode: 'driving' };
  }

  throw new Error(
    'Formato de URL não reconhecido. Use uma URL de rota do Google Maps (com /maps/dir/).'
  );
}
