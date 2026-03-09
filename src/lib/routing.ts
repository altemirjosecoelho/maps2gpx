import type { Coord } from './geocode';

export interface RoutePoint {
  lat: number;
  lon: number;
  ele?: number; // elevation in meters (added by addElevation)
}

const OSRM_BASE = 'https://router.project-osrm.org/route/v1';

const PROFILE_MAP: Record<string, string> = {
  driving: 'driving',
  walking: 'foot',
  cycling: 'bike',
};

/** Decode a Google-/OSRM-encoded polyline string into lat/lon pairs */
function decodePolyline(encoded: string): RoutePoint[] {
  const points: RoutePoint[] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    lat += result & 1 ? ~(result >> 1) : result >> 1;
    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    lon += result & 1 ? ~(result >> 1) : result >> 1;
    points.push({ lat: lat / 1e5, lon: lon / 1e5 });
  }

  return points;
}

/** Fetch a route from OSRM for the given ordered coordinates */
export async function fetchRoute(
  coords: Coord[],
  travelMode: 'driving' | 'walking' | 'cycling'
): Promise<RoutePoint[]> {
  const profile = PROFILE_MAP[travelMode] ?? 'driving';
  const coordStr = coords.map((c) => `${c.lon},${c.lat}`).join(';');
  const url = `${OSRM_BASE}/${profile}/${coordStr}?overview=full&geometries=polyline`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`OSRM retornou ${res.status}`);

  const data = (await res.json()) as {
    code: string;
    routes?: Array<{ geometry: string; distance: number; duration: number }>;
    message?: string;
  };

  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error(data.message ?? 'OSRM não encontrou uma rota entre os pontos fornecidos.');
  }

  return decodePolyline(data.routes[0].geometry);
}

export interface RouteSummary {
  distanceKm: number;
  durationMin: number;
}

export async function fetchRouteWithSummary(
  coords: Coord[],
  travelMode: 'driving' | 'walking' | 'cycling'
): Promise<{ points: RoutePoint[]; summary: RouteSummary }> {
  const profile = PROFILE_MAP[travelMode] ?? 'driving';
  const coordStr = coords.map((c) => `${c.lon},${c.lat}`).join(';');
  const url = `${OSRM_BASE}/${profile}/${coordStr}?overview=full&geometries=polyline`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`OSRM retornou ${res.status}`);

  const data = (await res.json()) as {
    code: string;
    routes?: Array<{ geometry: string; distance: number; duration: number }>;
    message?: string;
  };

  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error(data.message ?? 'OSRM não encontrou uma rota entre os pontos fornecidos.');
  }

  const route = data.routes[0];
  return {
    points: decodePolyline(route.geometry),
    summary: {
      distanceKm: Math.round((route.distance / 1000) * 10) / 10,
      durationMin: Math.round(route.duration / 60),
    },
  };
}
