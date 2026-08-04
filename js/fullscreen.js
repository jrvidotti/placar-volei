// Tela cheia (com os prefixos webkit ainda necessários no Safari).

function estaEmTelaCheia() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

export function ligarTelaCheia(botao, store) {
  const sincronizar = () => store.setState({ isFull: estaEmTelaCheia() });

  botao.addEventListener('click', () => {
    const el = document.documentElement;
    if (estaEmTelaCheia()) {
      const sair = document.exitFullscreen || document.webkitExitFullscreen;
      sair?.call(document);
    } else {
      const entrar = el.requestFullscreen || el.webkitRequestFullscreen;
      entrar?.call(el);
    }
  });

  document.addEventListener('fullscreenchange', sincronizar);
  document.addEventListener('webkitfullscreenchange', sincronizar);
  sincronizar();
}
