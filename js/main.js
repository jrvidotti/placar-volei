// Ponto de entrada: monta o store, liga os eventos e mantém o relógio girando.

import {
  criarStore,
  somarPonto,
  somarSet,
  confirmarSet,
  inverterLados,
  zerarPartida
} from './state.js';
import { carregar, salvar } from './storage.js';
import { nos, render } from './ui.js';
import { ligarSwipe } from './gestures.js';
import { ligarConfig } from './settings.js';
import { ligarTelaCheia } from './fullscreen.js';
import { registrarServiceWorker, ligarBannerInstalar } from './pwa.js';

const store = criarStore(carregar());

// Placar: toque soma, arrasto para baixo subtrai.
ligarSwipe(nos.ladoA, (d) => store.setState((s) => somarPonto(s, 'a', d)));
ligarSwipe(nos.ladoB, (d) => store.setState((s) => somarPonto(s, 'b', d)));
ligarSwipe(nos.setsA, (d) => store.setState((s) => somarSet(s, 'setsA', d)));
ligarSwipe(nos.setsB, (d) => store.setState((s) => somarSet(s, 'setsB', d)));

// Relógio: toque alterna play/pause.
nos.relogio.addEventListener('click', () => store.setState((s) => ({ running: !s.running })));

// Fim de set: toque confirma e vai para o próximo.
nos.fimDeSet.addEventListener('click', () => store.setState(confirmarSet));

nos.btnInverter.addEventListener('click', () => store.setState(inverterLados));

// Zerar exige dois toques: o primeiro "arma" o botão por 3s.
let timerReset = null;
nos.btnReset.addEventListener('click', () => {
  if (store.estado.resetArm) {
    clearTimeout(timerReset);
    store.setState(zerarPartida());
    return;
  }
  store.setState({ resetArm: 1 });
  timerReset = setTimeout(() => store.setState({ resetArm: 0 }), 3000);
});

ligarTelaCheia(nos.btnTelaCheia, store);
ligarConfig(store);
store.assinar(render);

// Relógio + persistência a cada segundo.
setInterval(() => {
  if (store.estado.running) store.setState((s) => ({ seconds: s.seconds + 1 }));
  salvar(store.estado);
}, 1000);

window.addEventListener('beforeunload', () => salvar(store.estado));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') salvar(store.estado);
});

const banner = document.getElementById('bannerInstalar');
// O banner sai da frente enquanto um overlay está aberto (quem decide se ele
// existe é o pwa.js, via atributo `hidden`).
store.assinar((s) => banner.classList.toggle('instalar--oculto', s.setOver || s.settingsOpen));

registrarServiceWorker();
ligarBannerInstalar({
  banner,
  botao: document.getElementById('instalarBtn'),
  fechar: document.getElementById('instalarFechar'),
  titulo: document.getElementById('instalarTitulo'),
  descricao: document.getElementById('instalarDesc')
});
