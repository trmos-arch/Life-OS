// Life.OS: сервер синхронизации для Cloudflare Workers (бесплатный тариф подходит).
// Нужно: KV-хранилище с привязкой LIFEOS и секретная переменная KEY (ваш пароль).
export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.headers.get('Authorization') !== 'Bearer ' + env.KEY)
      return new Response('Unauthorized', { status: 401, headers: cors });
    if (req.method === 'PUT') {
      const body = await req.text();
      if (body.length > 5000000) return new Response('Too large', { status: 413, headers: cors });
      await env.LIFEOS.put('data', body);
      return new Response('ok', { headers: cors });
    }
    const v = await env.LIFEOS.get('data');
    if (!v) return new Response(null, { status: 204, headers: cors });
    return new Response(v, { headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
