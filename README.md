# maps2gpx

Converte links de rota do Google Maps em arquivos GPX, sem necessidade de API key.

## Stack

- **Astro.js** (SSR com adapter Node) — frontend + API routes
- **Nominatim** (OpenStreetMap) — geocodificação de endereços
- **OSRM** — cálculo da rota e exportação de coordenadas
- **GPX 1.1** — formato de saída compatível com Garmin, Komoot, Strava, etc.

## Como usar

```bash
npm install
npm run dev        # desenvolvimento → http://localhost:4321
npm run build      # build de produção
node dist/server/entry.mjs  # rodar em produção
```

## Formatos de URL suportados

| Formato | Exemplo |
|---|---|
| Padrão longo | `https://www.google.com/maps/dir/Cidade+A/Cidade+B` |
| Com parâmetros | `https://www.google.com/maps/dir/?api=1&origin=...&destination=...` |
| Link curto | `https://maps.app.goo.gl/XXXXX` |
| Coordenadas | `https://www.google.com/maps/dir/-23.5505,-46.6333/-22.9068,-43.1729` |

## Limitações

- A rota gerada pelo OSRM pode diferir ligeiramente da rota do Google Maps (algoritmos diferentes)
- O Nominatim tem limite de 1 requisição/segundo — rotas com muitas paradas levam alguns segundos
- URLs curtas (`goo.gl`) precisam de acesso à internet para resolver o redirecionamento
