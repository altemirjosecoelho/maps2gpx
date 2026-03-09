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

function waypointStyle(index: number, total: number): string {
  if (index === 0) return '#icon-start';
  if (index === total - 1) return '#icon-end';
  return '#icon-mid';
}

export function buildKml(points: RoutePoint[], waypoints: Coord[], routeName: string): string {
  const now = new Date().toISOString();

  const coordStr = points
    .map((p) => `${p.lon},${p.lat},${p.ele ?? 0}`)
    .join(' ');

  const waypointPlacemarks = waypoints
    .map(
      (w, i) => `
    <Placemark>
      <name>${escapeXml(w.displayName.split(',')[0])}</name>
      <styleUrl>${waypointStyle(i, waypoints.length)}</styleUrl>
      <Point>
        <altitudeMode>clampToGround</altitudeMode>
        <coordinates>${w.lon},${w.lat},0</coordinates>
      </Point>
    </Placemark>`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"
     xmlns:gx="http://www.google.com/kml/ext/2.2">
  <Document>
    <name>${escapeXml(routeName)}</name>
    <description>Gerado por maps2gpx em ${now}</description>

    <!-- Styles -->
    <Style id="route-style">
      <LineStyle>
        <color>ff2ecc40</color>
        <width>5</width>
      </LineStyle>
    </Style>

    <Style id="icon-start">
      <IconStyle>
        <color>ff2ecc40</color>
        <scale>1.3</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/grn-circle.png</href></Icon>
      </IconStyle>
      <LabelStyle><scale>0.8</scale></LabelStyle>
    </Style>

    <Style id="icon-end">
      <IconStyle>
        <color>ff1411ff</color>
        <scale>1.3</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/red-circle.png</href></Icon>
      </IconStyle>
      <LabelStyle><scale>0.8</scale></LabelStyle>
    </Style>

    <Style id="icon-mid">
      <IconStyle>
        <color>ff0088ff</color>
        <scale>1.0</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/ylw-circle.png</href></Icon>
      </IconStyle>
      <LabelStyle><scale>0.7</scale></LabelStyle>
    </Style>

    <!-- Route track -->
    <Placemark>
      <name>${escapeXml(routeName)}</name>
      <styleUrl>#route-style</styleUrl>
      <LineString>
        <tessellate>1</tessellate>
        <altitudeMode>clampToGround</altitudeMode>
        <coordinates>${coordStr}</coordinates>
      </LineString>
    </Placemark>

    <!-- Waypoints -->${waypointPlacemarks}
  </Document>
</kml>`;
}
