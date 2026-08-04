# Placar de Vôlei

Placar de vôlei em tela cheia para usar no celular, tablet ou TV: pontos, sets, cronômetro e
regras configuráveis (sets por partida, pontos por set e tie break). Site estático — **sem build,
sem dependências, sem `npm install`**.

App: https://jrvidotti.github.io/placar-volei/

## Controles

| Ação | Como |
| --- | --- |
| +1 ponto | tocar na metade da equipe |
| −1 ponto | arrastar para baixo na metade da equipe |
| ± set | tocar / arrastar para baixo no contador de sets (topo) |
| Play/pause do cronômetro | tocar no relógio (ele começa sozinho no primeiro ponto) |
| Próximo set | tocar na tela de "FIM DO SET" |
| Zerar partida | tocar duas vezes no botão ↺ (fica vermelho por 3 s) |
| Inverter lados | botão ⇄ |
| Configurar | botão de controles (nomes, sets, pontos, tie break) |
| Restaurar padrões | botão "RESTAURAR PADRÕES" na configuração (volta nomes e regras; não mexe no placar) |

O set termina quando uma equipe atinge o alvo com 2 pontos de vantagem. O último set de uma
partida com mais de um set usa a pontuação de tie break.

## Persistência

Placar, sets, cronômetro, nomes e regras ficam em `localStorage['placar-volei-estado']`
(salvo a cada segundo e ao sair da página). Ao recarregar, tudo volta como estava — **com o
cronômetro pausado**, de propósito.

## Instalação (PWA)

Um banner sugere a instalação. No Android/desktop ele usa o prompt nativo do navegador; no
iPhone/iPad ele mostra o caminho manual (Safari → Compartilhar → "Adicionar à Tela de Início").
Dispensar o banner é lembrado em `localStorage['placar-volei-install-dismiss']`.

O `sw.js` guarda todos os arquivos em cache, então o app funciona offline.

## Estrutura

```
index.html               markup do placar
css/app.css              estilos + @font-face (Barlow Condensed local, para funcionar offline)
js/state.js              estado, regras da partida e store mínimo
js/storage.js            persistência em localStorage
js/ui.js                 render(state) → DOM
js/gestures.js           gesto de toque/arrasto
js/settings.js           overlay de configuração
js/pwa.js                service worker + banner de instalação
js/main.js               wiring
sw.js                    cache offline-first
manifest.webmanifest     metadados do PWA
```

O app nasceu como um projeto do [Claude Design](https://claude.ai/design) e foi reescrito aqui em
JS vanilla, sem runtime proprietário.

## Rodar localmente

```sh
python3 -m http.server 8080   # http://localhost:8080
```

## Publicar

Push na `main` dispara o workflow que publica a raiz do repositório no GitHub Pages (sem build).
**Ao publicar uma versão nova, incremente `CACHE` em `sw.js`** (`placar-volei-v1` → `v2`), senão os
clientes já instalados continuam servindo os arquivos antigos do cache.
