export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);
    const ipAtual = request.headers.get("CF-Connecting-IP") || "0.0.0.0";

    // =========================================================================
    // 1. ROTA /ip -> Consulta leve de IP (0 escritas no KV - 100.000/dia grátis)
    // =========================================================================
    if (url.pathname === "/ip") {
      return new Response(JSON.stringify({ ip: ipAtual }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const roomId = url.searchParams.get("s");
    if (!roomId) {
      return new Response(JSON.stringify({ erro: "Falta parâmetro ?s=" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    // =========================================================================
    // 2. ROTA /signal -> Nível 3 de Sinalização (Usa Cache API gratuita, 0 KV)
    // =========================================================================
    if (url.pathname === "/signal") {
      const cache = caches.default;
      const cacheKey = new Request(`https://webnas.local{roomId}`);
      let lista = [];

      const cached = await cache.match(cacheKey);
      if (cached) {
        try {
          lista = await cached.json();
        } catch (_) {
          lista = [];
        }
      }

      if (request.method === "POST") {
        let body = {};
        try {
          body = await request.json();
        } catch (_) {}

        if (body.cipher) {
          lista.push(body.cipher);
          if (lista.length > 15) lista.shift(); // Guarda apenas as últimas 15 mensagens

          await cache.put(
            cacheKey,
            new Response(JSON.stringify(lista), {
              headers: {
                "Cache-Control": "max-age=30",
                "Content-Type": "application/json",
              },
            })
          );
        }
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }

      if (request.method === "GET") {
        return new Response(JSON.stringify({ messages: lista }), {
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }
    }

    // =========================================================================
    // 3. ROTA RAIZ (/) -> Bunker de IP (1x/dia + 1x queda no BUNKER_KV)
    // =========================================================================
    if (request.method === "POST") {
      let body = {};
      try {
        body = await request.json();
      } catch (_) {}

      const registo = {
        ip: ipAtual,
        payloadCifrado: body.payload || null,
        atualizadoEm: Date.now(),
      };

      // Guarda por 26 horas (93600s) para dar folga ao ciclo diário de 24h
      await env.BUNKER_KV.put(`node_${roomId}`, JSON.stringify(registo), {
        expirationTtl: 93600,
      });

      return new Response(JSON.stringify({ ok: true, ip: ipAtual }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    if (request.method === "GET") {
      const dados = await env.BUNKER_KV.get(`node_${roomId}`);
      if (!dados) {
        return new Response(JSON.stringify({ online: false }), {
          status: 404,
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }
      return new Response(dados, {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    return new Response("Método não suportado", { status: 405, headers: cors });
  },
};
/*1. Acede ao painel Cloudflare Workers & Pages e vai a Storage & Databases > KV para criar um Namespace chamado BUNKER_KV.
  2. Vai a Compute (Workers) > Create > Create Worker, dá-lhe um nome (ex: webnas-bunker), clica em Deploy e depois em Edit code para colar o script acima.
  3. No menu do Worker, vai a Settings > Bindings > Add > KV Namespace, define o nome da variável exatamente como BUNKER_KV, seleciona o Namespace que criaste no passo 1 e clica em Deploy.
  4. Copia o URL gerado (https://webnas-bunker.<teu-subdominio>.workers.dev) e cola-o na constante bunkerWorkerUrl do teu ficheiro lib/config/p2p_config.dart.
  (Nota: A caches.default da Cloudflare funciona quando o Worker está associado a um domínio personalizado ou em produção; se testares apenas no subdomínio gratuito .workers.dev e notares que a rota /signal não retém mensagens entre pedidos, basta trocar a linha const cache = caches.default; por const cache = await caches.open("webnas-signal"); que funciona imediatamente em qualquer .workers.dev).
*/