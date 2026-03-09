import type { RoutePoint } from './routing';
import type { Coord } from './geocode';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildGpx(points: RoutePoint[], waypoints: Coord[], routeName: string): string {
  const now = new Date().toISOString();

  const trkpts = points
    .map((p) => {
      const ele = p.ele !== undefined ? `\n      <ele>${p.ele}</ele>` : '';
      return `    <trkpt lat="${p.lat}" lon="${p.lon}">${ele}\n    </trkpt>`;
    })
    .join('\n');

  const wpts = waypoints
    .map(
      (w) =>
        `  <wpt lat="${w.lat}" lon="${w.lon}">\n    <name>${escapeXml(w.displayName.split(',')[0])}</name>\n  </wpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="maps2gpx"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(routeName)}</name>
    <time>${now}</time>
  </metadata>
${wpts}
  <trk>
    <name>${escapeXml(routeName)}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}
