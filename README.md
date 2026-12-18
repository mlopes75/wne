# WebNAS P2P Enterprise — Zero-Server Private Cloud

[![License: AGPL v3](https://shields.io)](https://gnu.org)
[![WebRTC](https://shields.io)](#)
[![Encryption](https://shields.io)](#)

**Nuvem privada P2P diretamente no navegador, sem servidores centrais, sem contas e sem instalar nada.**  
*Zero-server P2P private cloud directly in your browser — no central servers, no accounts, and zero installation.*

---

## 🚀 Funcionalidades / Features

* **P2P Direto via WebRTC / Direct WebRTC P2P:**  
  Ligação direta entre PC e telemóvel com fallback automático para Relay TURN em redes móveis restritas (4G/5G/CGNAT).  
  *Direct connection between PC and mobile with automatic TURN Relay fallback on restrictive mobile networks (4G/5G/CGNAT).*

* **Encriptação Ponta-a-Ponta / End-to-End Encryption (2FA + AES-256-GCM):**  
  Chave derivada localmente via `PBKDF2` (120.000 iterações) combinando a chave do QR Code com o PIN secreto (que nunca passa no QR Code).  
  *Key derived locally via `PBKDF2` (120,000 iterations) combining the QR Code session key with your secret PIN (never included in the QR Code).*

* **Streaming de Ficheiros Grandes (>5 GB) / Large File Streaming (>5 GB):**  
  Leitura e escrita em blocos de 16 KB diretamente no disco (`File System Access API` / `OPFS`) com controlo de fluxo (*backpressure*) e consumo mínimo de RAM.  
  *16 KB chunk streaming directly to disk (`File System Access API` / `OPFS`) with backpressure control and minimal RAM usage.*

* **Convites Isolados / Isolated Guest Invites:**  
  Salas P2P confinadas a uma subpasta específica, com limite de quota (GB), modo **apenas leitura (Read-only)** e **acesso direto com 1 clique**.  
  *P2P rooms confined to a specific subfolder, featuring GB quota limits, **Read-only** mode, and **1-click direct access**.*

* **Partilha de Modelos IA Locais / Local AI Model Sharing:**  
  Conversa remotamente pelo telemóvel com modelos locais (ex.: `llama-server` na porta `8080`) através do túnel encriptado.  
  *Chat remotely from your phone with local AI models (e.g., `llama-server` on port `8080`) over the encrypted tunnel.*

* **BYOI (Bring Your Own Infrastructure):**  
  Suporte opcional para **Cloudflare Worker** próprio (Deploy em 1 Clique) e servidor **Metered TURN**.  
  *Optional support for your own **Cloudflare Worker** (1-Click Deploy) and **Metered TURN** server.*

---

## 🏗️ Arquitetura / Architecture

```text
[Client Device (Mobile / PC)]
       │
       ├── 1. Ephemeral Signaling (MQTT WSS / Cloudflare Worker) -> Encrypted Payload
       │
       └── 2. Direct WebRTC DataChannel Tunnel (STUN / TURN)
                  │
                  ▼ (16 KB chunks encrypted with AES-256-GCM)
[Host Browser (PC)] ──► File System Access API / OPFS (Local Folder)
```

---

## ☁️ Cloudflare Worker (Opcional / Optional)

1. Usa este repositório com `wrangler.toml` e `worker.js` na raiz. / *Use this repository with `wrangler.toml` and `worker.js` in the root.*
2. Na app, abre **Configurar Nuvem Própria (Cloudflare)** e clica em **Deploy Automático na Cloudflare (1 Clique)**. / *In the app, open **Configure Own Cloud (Cloudflare)** and click **1-Click Deploy to Cloudflare**.*

---

## 📄 Licença / License

Distribuído sob a licença **GNU Affero General Public License v3.0 (AGPL-3.0)**. / *Distributed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**.*  
Copyright (C) 2026 — Autor do WebNAS P2P Enterprise.

* **Permissões / Permissions:** Uso pessoal ou comercial, modificação e redistribuição. / *Personal or commercial use, modification, and redistribution.*
* **Obrigações / Obligations:** Obras derivadas ou versões modificadas disponibilizadas em rede devem manter os avisos de autor e disponibilizar o código-fonte sob a mesma licença **AGPL-3.0**. / *Derivative works or modified versions deployed over a network must preserve copyright notices and provide corresponding source code under **AGPL-3.0**.*

Texto completo / *Full license text*: https://gnu.org
