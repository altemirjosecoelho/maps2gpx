export const languages = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'pt';

export const SITE_URL = 'https://maps2gpx.app';

export const ui = {
  pt: {
    // Meta / SEO
    'meta.title': 'maps2gpx — Converter Google Maps em GPX grátis',
    'meta.description':
      'Converta rotas do Google Maps para GPX gratuitamente. Exporte para Garmin, Strava, Komoot e OsmAnd sem precisar de API key. Suporta links curtos e rotas com múltiplas paradas.',
    'meta.keywords':
      'converter google maps gpx, exportar rota garmin, google maps para gpx gratis, rota gpx download, converter trilha GPS, strava gpx, komoot gpx, osmand gpx, garmin connect gpx',

    // Header
    'header.tagline':
      'Converta rotas do Google Maps em arquivos GPX para GPS, Garmin e apps de trilha',

    // Form
    'form.label': 'URL da rota do Google Maps',
    'form.placeholder': 'https://www.google.com/maps/dir/...',
    'form.btn.convert': 'Converter',
    'form.btn.converting': 'Convertendo...',

    // Transport modes
    'mode.driving': 'Carro',
    'mode.walking': 'Pedestre',
    'mode.cycling': 'Bicicleta',

    // Result
    'result.distance': 'Distância',
    'result.duration': 'Duração est.',
    'result.elevation.gain': 'Ganho alt.',
    'result.elevation.max': 'Alt. máx.',
    'result.elevation.min': 'Alt. mín.',
    'result.download.gpx': '⬇ Baixar GPX',
    'result.download.kml': '⬇ Baixar KML',
    'result.map.title': 'Pré-visualização da rota',

    // Elevation toggle
    'form.elevation': 'Incluir dados de elevação',
    'form.elevation.hint': '(Open-Elevation API — pode ser lento)',

    // Errors
    'error.empty': 'Cole a URL da rota do Google Maps.',
    'error.network': 'Falha na requisição. Verifique sua conexão e tente novamente.',

    // Hints
    'hints.title': 'Formatos de URL suportados:',
    'hints.short': '(links curtos)',

    // Stats
    'stats.accesses': 'Acessos',
    'stats.conversions': 'Rotas convertidas',
    'stats.errors': 'Erros',

    // Language switcher
    'lang.switch': 'Idioma',

    // Footer
    'footer.routing': 'Roteamento via',
    'footer.geocoding': 'Geocodificação via',
    'footer.osm': '(OpenStreetMap)',
    'footer.nokey': 'Sem API key necessária',
  },

  en: {
    'meta.title': 'maps2gpx — Free Google Maps to GPX Converter',
    'meta.description':
      'Convert Google Maps routes to GPX files for free. Export to Garmin, Strava, Komoot and OsmAnd — no API key required. Supports short links and multi-stop routes.',
    'meta.keywords':
      'google maps to gpx, convert google maps route gpx, export garmin gpx free, gpx converter online, strava gpx import, komoot gpx, osmand gpx, garmin connect route',

    'header.tagline':
      'Convert Google Maps routes to GPX files for GPS devices, Garmin and trail apps',

    'form.label': 'Google Maps route URL',
    'form.placeholder': 'https://www.google.com/maps/dir/...',
    'form.btn.convert': 'Convert',
    'form.btn.converting': 'Converting...',

    'mode.driving': 'Driving',
    'mode.walking': 'Walking',
    'mode.cycling': 'Cycling',

    'result.distance': 'Distance',
    'result.duration': 'Est. duration',
    'result.elevation.gain': 'Elev. gain',
    'result.elevation.max': 'Max alt.',
    'result.elevation.min': 'Min alt.',
    'result.download.gpx': '⬇ Download GPX',
    'result.download.kml': '⬇ Download KML',
    'result.map.title': 'Route preview',

    'form.elevation': 'Include elevation data',
    'form.elevation.hint': '(Open-Elevation API — may be slow)',

    'error.empty': 'Paste a Google Maps route URL.',
    'error.network': 'Request failed. Check your connection and try again.',

    'hints.title': 'Supported URL formats:',
    'hints.short': '(short links)',

    'stats.accesses': 'Accesses',
    'stats.conversions': 'Routes converted',
    'stats.errors': 'Errors',

    'lang.switch': 'Language',

    'footer.routing': 'Routing by',
    'footer.geocoding': 'Geocoding by',
    'footer.osm': '(OpenStreetMap)',
    'footer.nokey': 'No API key required',
  },

  es: {
    'meta.title': 'maps2gpx — Convertidor Google Maps a GPX gratis',
    'meta.description':
      'Convierte rutas de Google Maps a archivos GPX gratis. Exporta a Garmin, Strava, Komoot y OsmAnd sin necesitar API key. Soporta enlaces cortos y rutas con múltiples paradas.',
    'meta.keywords':
      'convertir google maps gpx, exportar ruta garmin gpx gratis, google maps a gpx, convertidor ruta GPS, strava gpx importar, komoot gpx, osmand gpx, garmin connect ruta',

    'header.tagline':
      'Convierte rutas de Google Maps en archivos GPX para GPS, Garmin y apps de senderismo',

    'form.label': 'URL de la ruta de Google Maps',
    'form.placeholder': 'https://www.google.com/maps/dir/...',
    'form.btn.convert': 'Convertir',
    'form.btn.converting': 'Convirtiendo...',

    'mode.driving': 'Auto',
    'mode.walking': 'A pie',
    'mode.cycling': 'Bicicleta',

    'result.distance': 'Distancia',
    'result.duration': 'Duración est.',
    'result.elevation.gain': 'Desnivel pos.',
    'result.elevation.max': 'Alt. máx.',
    'result.elevation.min': 'Alt. mín.',
    'result.download.gpx': '⬇ Descargar GPX',
    'result.download.kml': '⬇ Descargar KML',
    'result.map.title': 'Vista previa de ruta',

    'form.elevation': 'Incluir datos de elevación',
    'form.elevation.hint': '(Open-Elevation API — puede ser lento)',

    'error.empty': 'Pega la URL de la ruta de Google Maps.',
    'error.network': 'Error en la solicitud. Verifica tu conexión e intenta de nuevo.',

    'hints.title': 'Formatos de URL admitidos:',
    'hints.short': '(enlaces cortos)',

    'stats.accesses': 'Accesos',
    'stats.conversions': 'Rutas convertidas',
    'stats.errors': 'Errores',

    'lang.switch': 'Idioma',

    'footer.routing': 'Enrutamiento por',
    'footer.geocoding': 'Geocodificación por',
    'footer.osm': '(OpenStreetMap)',
    'footer.nokey': 'Sin API key requerida',
  },
} as const;

export type TranslationKey = keyof (typeof ui)['pt'];

export function useTranslations(lang: Lang) {
  return function t(key: TranslationKey): string {
    return (ui[lang] as Record<string, string>)[key] ?? (ui[defaultLang] as Record<string, string>)[key] ?? key;
  };
}

/** Returns the URL for each locale's home page */
export const localeUrls: Record<Lang, string> = {
  pt: `${SITE_URL}/`,
  en: `${SITE_URL}/en/`,
  es: `${SITE_URL}/es/`,
};

/** Returns the path prefix for a given locale (empty for default) */
export function localePath(lang: Lang): string {
  return lang === defaultLang ? '/' : `/${lang}/`;
}
