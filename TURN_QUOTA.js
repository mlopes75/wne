const LIMITE_MENSAL_BYTES = Math.floor(1000 * 0.95 * 1024 * 1024 * 1024); // 950 GB

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const mesAtual = new Date().toISOString().slice(0, 7); // Ex: "2026-12"
    const chaveUso = `uso_${mesAtual}`;
    const usadoAtual = Number(await env.TURN_QUOTA.get(chaveUso)) || 0;

    // 1. Endpoint para a app reportar bytes transferidos quando estiver em modo relay
    if (request.method === "POST") {
      const { bytes } = await request.json();
      if (bytes > 0) {
        await env.TURN_QUOTA.put(chaveUso, String(usadoAtual + bytes), {
          expirationTtl: 60 * 60 * 24 * 35,
        });
      }
      return new Response(JSON.stringify({ ok: true }), { headers: cors });
    }

    // 2. Endpoint GET: Se já atingiu 95% (950 GB), recusa fornecer o TURN
    if (usadoAtual >= LIMITE_MENSAL_BYTES) {
      return new Response(JSON.stringify({ iceServers: [] }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    // 3. Pede credenciais temporárias (TTL 4 horas) à API da Cloudflare
    const cfRes = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.TURN_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl: 14400 }),
      }
    );

    const data = await cfRes.json();
    return new Response(JSON.stringify(data), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
