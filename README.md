# 🛡️ WebNAS P2P — Nuvem Privada Zero-Server no Navegador

[![License: MIT](https://shields.io)](https://opensource.org)
[![Flutter Web](https://shields.io)](https://flutter.dev)
[![WebRTC](https://shields.io)](https://webrtc.org)
[![Encryption](https://shields.io)](#arquitetura-de-segurança)

Transforma qualquer pasta do teu computador num **NAS (Servidor de Ficheiros) privado e encriptado**, acessível diretamente pelo navegador do telemóvel ou de outro PC — **sem instalar apps, sem abrir portas no router e sem enviar os teus ficheiros para nenhuma nuvem de terceiros.**

---

## ✨ Porquê o WebNAS é diferente de tudo o que existe?

A maioria das soluções de partilha exige instalar agentes no PC, configurar port-forwarding no router, pagar mensalidades ou confiar os teus ficheiros a servidores externos. O **WebNAS P2P** corre 100% no navegador utilizando APIs nativas modernas:

* 🚀 **Zero-Server & Zero-Install:** Abre o link no navegador do PC, escolhe uma pasta e lê o QR Code no telemóvel. Não precisa de backend nem de instalação no cliente.
* 🔐 **Encriptação Ponta-a-Ponta Real (2FA + AES-256-GCM):** A chave de sessão (no QR Code) é combinada com um **PIN Secreto** (que nunca viaja no link) através de **PBKDF2 (120.000 iterações SHA-256)** para cifrar cada bloco antes de sair do navegador. Bloqueio automático após 3 tentativas falhadas.
* 📦 **Streaming em Disco (Ficheiros > 5 GB sem gastar RAM):** Lê e grava ficheiros em fatias de 64 KB diretamente no disco (`File System Access API` e `OPFS`), permitindo transferir backups de dezenas de gigabytes mesmo em telemóveis com pouca memória.
* 👨‍👧 **Convites Isolados para Família (Subpastas Confinadas):** Gera links de convite independentes para familiares (ex: `Backup_Filha/`) com PIN próprio. O navegador confina fisicamente o convidado àquela subpasta, impedindo qualquer acesso aos restantes ficheiros do teu computador.
* 🔄 **Sinalização Resiliente em Cascata:** Tenta ligar via **MQTT ➔ WebSockets ➔ Cloudflare Worker próprio**, tentando sempre ligação **100% P2P via STUN** durante 30 segundos antes de recorrer a um servidor **TURN** de fallback.
* ☁️ **BYOI (*Bring Your Own Infrastructure*):** Funciona *out-of-the-box* sem configuração, mas permite a cada utilizador ligar o seu próprio **Cloudflare Worker gratuito** (sem cartão) para Bunker de IP dinâmico e sinalização privada.

---

## 🏗️ Arquitetura do Projeto

O código foi desenhado de forma modular para facilitar a manutenção e extensão:

```text
lib/
├── main.dart                          # Arranque e leitura de parâmetros da URL (#s=...&k=...&w=...)
├── config/
│   └── p2p_config.dart                # Brokers, servidores STUN/TURN, timeouts e tamanhos de bloco
├── models/
│   ├── disco_item.dart                # Modelo de ficheiros e diretórios
│   └── guest_invite.dart              # Modelo de convites isolados para familiares
├── services/
│   ├── browser_fs_interop.dart        # Interop JS para File System Access API & OPFS (Streaming)
│   ├── crypto_p2p_service.dart        # WebCrypto API: PBKDF2 + AES-256-GCM
│   ├── user_infra_service.dart        # Persistência local das configurações Cloudflare do utilizador
│   ├── bunker_ip_service.dart         # Atualização inteligente de IP (1x/ciclo + auto-detecção de queda)
│   ├── signaling_service.dart         # Cascata resiliente: MQTT -> WebSockets -> Worker
│   ├── webrtc_transport_service.dart  # Túnel WebRTC, Keep-Alive UDP (15s) e Fallback TURN (30s)
│   ├── file_transfer_manager.dart     # Motor de transferência em streaming com backpressure
│   ├── guest_invite_service.dart      # Gestão de subpastas isoladas e salas de convidados
│   └── webnas_coordinator.dart        # Orquestrador central entre serviços e interface
└── ui/
    ├── screens/                       # Ecrãs (Home, Host Ativo, Explorador, Desbloqueio, Cloud Setup)
    └── widgets/                       # Componentes reutilizáveis (Progresso, Convites, Confirmação)
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
* [Flutter SDK](https://flutter.dev) (`>= 3.6.0`)
* Navegador moderno com suporte a `File System Access API` (Chrome, Edge, Brave) ou `OPFS` (Firefox, Safari).

### Passos
```bash
# 1. Clonar o repositório
git clone https://github.com
cd webnas

# 2. Instalar dependências
flutter pub get

# 3. Executar em modo de desenvolvimento no Chrome
flutter run -d chrome

# 4. Gerar build de produção para hospedar (GitHub Pages / Cloudflare Pages)
flutter build web --release
```

---

## ☁️ Opcional: Configurar o teu Próprio Cloudflare Worker (Grátis, sem cartão)

Embora o WebNAS funcione imediatamente sem configurar nada, podes associar a tua própria conta gratuita da Cloudflare clicando no ícone **☁️ (Nuvem)** no canto superior direito da aplicação:

1. No painel da [Cloudflare](https://cloudflare.com), cria um **KV Namespace** chamado `BUNKER_KV`.
2. Cria um novo **Worker**, cola o código disponível na própria tela de configuração da app e associa o binding `BUNKER_KV`.
3. Cola o URL do teu Worker na app e clica em **Testar Ligação e Guardar**.
4. Ao partilhares o QR Code ou um link de convite, o endereço do teu Worker é incluído automaticamente para o dispositivo remoto.

---

## 🛡️ Modelo de Segurança

* **Zero-Knowledge:** Os servidores de sinalização (MQTT, WebSockets ou Worker) apenas transportam pacotes cifrados em Base64. Sem o **PIN Secreto** (introduzido manualmente no dispositivo cliente), é computacionalmente inviável decifrar os metadados da ligação ou os ficheiros.
* **Proteção contra Força Bruta:** Após **3 tentativas falhadas** de decifrar o *handshake* inicial, o Host bloqueia a sala automaticamente e encerra todas as ligações.
* **Isolamento de Convidados:** As salas de convidados recebem um `FileSystemDirectoryHandle` apontando exclusivamente para a subpasta dedicada, impedindo travessia de diretórios (`../`).

---

## 📄 Licença do teu README.md por este texto:

<!-- Badge para colocar no topo do README.md -->
[![License: AGPL v3](https://shields.io)](https://gnu.org)

