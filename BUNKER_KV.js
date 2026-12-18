export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const roomId = url.searchParams.get("s");
    if (!roomId) {
      return new Response(JSON.stringify({ erro: "Falta ID da sala" }), { status: 400, headers: cors });
    }

    if (url.pathname === "/signal") {
      const roomId = url.searchParams.get("s");
      if (!roomId) return new Response("Falta ?s=", { status: 400, headers: cors });

      const cache = caches.default;
      const cacheKey = new Request(`https://signal-cache.local{roomId}`);
      let lista = [];

      const cached = await cache.match(cacheKey);
      if (cached) lista = await cached.json();

      if (request.method === "POST") {
        const { cipher } = await request.json();
        if (cipher) {
          lista.push(cipher);
          if (lista.length > 15) lista.shift(); // Mantém apenas as últimas 15 mensagens
          await cache.put(
            cacheKey,
            new Response(JSON.stringify(lista), {
              headers: { "Cache-Control": "max-age=30", "Content-Type": "application/json" },
            })
          );
        }
        return new Response(JSON.stringify({ ok: true }), { headers: cors });
      }

      if (request.method === "GET") {
        return new Response(JSON.stringify({ messages: lista }), {
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }
    }


    // 1. HOST (PC): Atualiza o registo no bunker (ex: de hora em hora)
    if (request.method === "POST") {
      const body = await request.json();
      // A Cloudflare deteta automaticamente o IP público real do PC no cabeçalho CF-Connecting-IP
      const ipPublico = request.headers.get("CF-Connecting-IP") || "0.0.0.0";

      const registo = {
        ip: ipPublico,
        payloadCifrado: body.payload || null, // Opcional: SDP ou porta cifrada em AES-256
        atualizadoEm: Date.now(),
      };

      // Guarda no KV com validade de 2 horas (7200s) para dar margem à atualização horária
      await env.BUNKER_KV.put(`node_${roomId}`, JSON.stringify(registo), {
        expirationTtl: 7200,
      });

      return new Response(JSON.stringify({ ok: true, ip: ipPublico }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    // 2. CLIENTE (Telemóvel): Lê o último IP/dados guardados
    if (request.method === "GET") {
      const dados = await env.BUNKER_KV.get(`node_${roomId}`);
      if (!dados) {
        return new Response(JSON.stringify({ online: false }), { status: 404, headers: cors });
      }
      return new Response(dados, {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    return new Response("Método não suportado", { status: 405, headers: cors });
  },
};
