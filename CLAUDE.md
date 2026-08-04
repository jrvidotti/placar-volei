# CLAUDE.md

Guia para o Claude Code trabalhar neste repositório.

## O que é

Placar de Vôlei — PWA de placar em tela cheia (pontos, sets, cronômetro, regras configuráveis).
Site estático: **sem build, sem package.json, sem dependências e sem suíte de testes** — não há o
que instalar, compilar ou rodar. UI e commits em pt-BR. Veja `README.md` para a descrição de uso.

Live: https://jrvidotti.github.io/placar-volei/

## Arquitetura

JS vanilla com módulos ES, carregados por `<script type="module" src="js/main.js">`. Sem framework.

- `index.html` — markup estático completo (inclusive os overlays, alternados por `hidden`).
- `css/app.css` — estilos + `@font-face` do Barlow Condensed servido de `fonts/` (nada de CDN: o
  app precisa funcionar offline).
- `js/state.js` — `estadoInicial`, regras puras (`setAtual`, `isTieBreak`, `alvo`, `somarPonto`,
  `confirmarSet`, `inverterLados`, …) e `criarStore` (store mínimo: `estado`, `setState`,
  `assinar`; notifica via `requestAnimationFrame`).
- `js/ui.js` — `nos` (cache dos elementos por id) e `render(estado)`, que escreve direto no DOM.
- `js/storage.js` — persistência em `localStorage['placar-volei-estado']` (`{v:1, ...}`), sem os
  campos efêmeros (`resetArm`, `settingsOpen`, `isFull`); ao carregar, `running` volta `false`.
- `js/gestures.js`, `js/settings.js`, `js/fullscreen.js`, `js/pwa.js` — gesto de toque, overlay de
  configuração, tela cheia e (registro do SW + banner de instalação, incl. iOS).
- `js/main.js` — wiring: liga eventos, mantém o timer de 1s (relógio + salvar) e assina o render.
- `sw.js` — cache-first offline; a lista `ASSETS` precisa ser atualizada ao criar/renomear arquivos.

Regra prática: lógica de partida em `state.js` (funções puras devolvendo patches), efeitos e DOM
nos módulos correspondentes. Nada de `innerHTML` com dados do usuário.

O app nasceu como projeto do Claude Design (`Placar Volei.dc.html`, runtime `support.js`) e foi
reescrito aqui em JS vanilla — o formato DC não é mais a fonte da verdade.

## Git

Trabalhe direto na `main` — sem branches nem PRs. O push dispara o deploy
(`.github/workflows/deploy.yml`, publica a raiz no GitHub Pages, sem build).

## Ao publicar uma versão

Incremente `CACHE` em `sw.js` (`placar-volei-v1` → `v2`), senão os clientes instalados continuam
servindo os arquivos antigos. Ao adicionar arquivos novos, inclua-os em `ASSETS`.

## Testar

`python3 -m http.server 8080` e abrir `http://localhost:8080`. Durante o desenvolvimento o service
worker pode servir versões antigas: limpe com `caches.keys()`/`unregister()` no console ou use
hard reload.
