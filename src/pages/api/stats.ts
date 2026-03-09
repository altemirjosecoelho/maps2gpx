import type { APIRoute } from 'astro';
import { increment, readStats } from '../../lib/stats';

/** GET /api/stats — incrementa acessos (se não for refresh/bot) e retorna todos os contadores */
export const GET: APIRoute = async ({ request }) => {
  const ua = request.headers.get('user-agent') ?? '';
  const isBot = /bot|crawler|spider|curl|wget|python/i.test(ua);
  const isRefresh = request.headers.has('X-No-Increment');

  const stats = isBot || isRefresh ? readStats() : increment('accesses');

  return new Response(JSON.stringify(stats), {
    headers: { 'Content-Type': 'application/json' },
  });
};
