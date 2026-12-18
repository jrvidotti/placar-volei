# Placar de Vôlei

Placar para a beira da quadra: dois números gigantes, azul e amarelo, num app web que se instala na tela
inicial e funciona sem internet.

Publicado em <https://placar.giro.tec.br> (Coolify, a partir do branch `main`).

## Uso

| Ação | Como |
| --- | --- |
| Somar um ponto | tocar na metade do time |
| Tirar um ponto | deslizar para baixo na metade do time |
| Zerar | tocar em **Reiniciar** e de novo em **Toque p/ confirmar** (dentro de 3 s) |
| Teclado | `W`/`S` no time azul, `↑`/`↓` no amarelo |
| Créditos e compartilhar | tocar no ⓘ do canto superior direito: mostra o endereço, o botão **Compartilhar com amigos** e o ícone do GitHub (fecha no ✕, tocando fora ou com `Esc`) |
| Hora | fica pequena no canto superior esquerdo |

O placar fica salvo no aparelho (`localStorage`): fechar o app ou ficar sem bateria não perde a contagem.
A tela fica acesa enquanto o app está aberto, quando o navegador permite (Screen Wake Lock).

## Instalar no celular

- **iPhone/iPad**: no Safari, Compartilhar → Adicionar à Tela de Início. O próprio app mostra essa dica.
- **Android**: o Chrome oferece **Instalar** (o app mostra o botão depois do primeiro ponto).

Depois de mudar a tela de abertura ou os ícones, apague o app e instale de novo: o iOS só lê esses arquivos
na instalação.

## Como funciona

Tudo é estático, sem build e sem dependências.

| Arquivo | O que é |
| --- | --- |
| `index.html` | a página inteira: HTML, CSS e JS |
| `manifest.webmanifest` | nome, ícones, tela cheia e orientação deitada (Android) |
| `sw.js` | service worker: rede primeiro, cache como reserva; guarda a página, a fonte e os ícones na instalação |
| `fonts/` | Oswald 500 e 700, só caracteres latinos (licença em `fonts/OFL.txt`) |
| `icons/` | ícones do app (180 para o iOS, 192 e 512 para o Android, SVG para o navegador) |
| `splash/` | telas de abertura do iOS, uma por tamanho de aparelho e orientação |
| `tools/splash.py` | gera `splash/` e as tags `<link>` correspondentes |
| `CNAME` | domínio do Surge |

### Sempre deitado

O placar foi feito para o celular deitado. No Android instalado, o manifest trava em paisagem. Onde não dá
para travar (iPhone, navegador comum), o palco (`.stage`) gira 90° quando o celular fica em pé. As variáveis
`--sl/--sr/--st/--sb` são as margens seguras já no referencial do palco girado, e o JS gira os gestos do
mesmo jeito (`ponto()`).

### Particularidades do iPhone

- **Altura da janela**: no app instalado, o iOS pode entregar uma janela mais curta que a tela, e sobra uma
  faixa embaixo. Quando isso acontece, `ajustarTela()` mede o palco pela tela (`screen.width/height`,
  que no iOS são sempre as do aparelho em pé) por meio de `--W/--H`. No iPad isso fica desligado, porque lá
  a janela pode mesmo ser menor (tela dividida). Como reserva, o fundo da página tem as cores das metades.
- **Vibração**: o Safari não tem `navigator.vibrate`. A partir do iOS 18, um `<input type="checkbox" switch>`
  que muda de estado faz o iPhone vibrar, inclusive com um clique feito pelo código (`tremer()`).
- **Tela de abertura**: o iOS não usa o manifest para isso; precisa de uma `apple-touch-startup-image` com
  o tamanho exato de cada aparelho.

### Diagnóstico

Segure **Reiniciar** por 2 s (ou abra com `?debug`) para ver um painel com as medidas que o navegador está
dando: janela, tela, `100dvh/lvh/svh`, margens seguras e a posição do palco. Segure de novo para fechar.
Serve para investigar problemas de layout no app instalado, onde não há barra de endereço.

## Desenvolvimento

Para testar localmente:

```bash
python3 -m http.server 8000
```

e abra <http://localhost:8000>. O service worker funciona em `localhost`; no celular é preciso HTTPS.

Ao mudar arquivos que o service worker guarda, troque o nome do cache em `sw.js` (`placar-v2` → `placar-v3`)
para que os aparelhos descartem a versão antiga.

### Telas de abertura

```bash
python3 tools/splash.py splash > links.html
```

Gera os PNG em `splash/` e imprime as 44 tags `<link rel="apple-touch-startup-image">`, que substituem as do
`<head>` do `index.html`. Para um aparelho novo, acrescente o tamanho dele (largura, altura em pontos,
densidade) na lista `DEV` do script.

### Fonte

Os arquivos em `fonts/` vêm da Oswald variável do Google Fonts, fixada em cada peso e reduzida aos
caracteres latinos, com o [fonttools](https://github.com/fonttools/fonttools):

```bash
pip install fonttools brotli
curl -L -o Oswald.ttf "https://github.com/google/fonts/raw/main/ofl/oswald/Oswald%5Bwght%5D.ttf"
for w in 500 700; do
  fonttools varLib.instancer Oswald.ttf wght=$w -o oswald-$w.ttf
  pyftsubset oswald-$w.ttf \
    --unicodes="U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2212,U+2193,U+2191" \
    --layout-features='kern,tnum,lnum' --flavor=woff2 --output-file=fonts/oswald-$w.woff2
done
```

Se o texto da página passar a usar um caractere fora dessa lista, inclua-o em `--unicodes`.

## Publicar

```bash
npx surge . placar-volei.surge.sh
```

O `.surgeignore` deixa de fora o README e a pasta `tools/`.
