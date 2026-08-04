// PWA: registro do service worker e banner de instalação (incl. instruções de iOS).

const CHAVE_DISPENSA = 'placar-volei-install-dismiss';

const ICONE_COMPARTILHAR =
  '<svg width="2.6vh" height="2.6vh" viewBox="0 0 24 24" fill="none" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M12 3v12M8 7l4-4 4 4"></path>' +
  '<path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"></path></svg>';

function ehIOS() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // iPadOS se apresenta como Mac, mas tem touch
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function jaInstalado() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true
  );
}

function foiDispensado() {
  try {
    return localStorage.getItem(CHAVE_DISPENSA) === '1';
  } catch {
    return false;
  }
}

function dispensar() {
  try {
    localStorage.setItem(CHAVE_DISPENSA, '1');
  } catch {
    // ignorado
  }
}

export function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol === 'file:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // sem service worker o app continua funcionando, só não fica offline
    });
  });
}

export function ligarBannerInstalar({ banner, botao, fechar, titulo, descricao }) {
  let prompt = null;

  const esconder = () => {
    banner.hidden = true;
  };
  const mostrar = () => {
    if (jaInstalado() || foiDispensado()) return;
    banner.hidden = false;
  };

  fechar.addEventListener('click', () => {
    dispensar();
    esconder();
  });

  // Android / desktop: o navegador oferece o prompt nativo.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    titulo.textContent = 'INSTALAR O PLACAR';
    descricao.textContent = 'Funciona offline, em tela cheia, direto da tela de início.';
    botao.hidden = false;
    mostrar();
  });

  botao.addEventListener('click', async () => {
    if (!prompt) return;
    esconder();
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    prompt = null;
    if (outcome === 'dismissed') mostrar();
  });

  window.addEventListener('appinstalled', () => {
    dispensar();
    esconder();
  });

  // iOS/iPadOS: não existe beforeinstallprompt — resta explicar o caminho manual.
  if (ehIOS() && !jaInstalado()) {
    titulo.textContent = 'ADICIONAR À TELA DE INÍCIO';
    descricao.innerHTML =
      'No Safari, toque em <span class="instalar__compartilhar">' +
      ICONE_COMPARTILHAR +
      '</span> Compartilhar e escolha “Adicionar à Tela de Início”.';
    botao.hidden = true;
    mostrar();
  }
}
