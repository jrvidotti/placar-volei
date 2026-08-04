// Renderização: aplica o estado no DOM já existente no index.html.

import { setAtual, isTieBreak, formatarTempo } from './state.js';

const VERDE = '#00FF5F';
const APAGADO = '#1C1C1C';

const el = (id) => document.getElementById(id);

export const nos = {
  ladoA: el('ladoA'),
  ladoB: el('ladoB'),
  pontosA: el('pontosA'),
  pontosB: el('pontosB'),
  saqueA: el('saqueA'),
  saqueB: el('saqueB'),
  nomeA: el('nomeA'),
  nomeB: el('nomeB'),
  setsA: el('setsA'),
  setsB: el('setsB'),
  relogio: el('relogio'),
  setLabel: el('setLabel'),
  tempo: el('tempo'),
  fimDeSet: el('fimDeSet'),
  fimSetNumero: el('fimSetNumero'),
  fimVencedor: el('fimVencedor'),
  fimPlacar: el('fimPlacar'),
  config: el('config'),
  configOk: el('configOk'),
  inputNomeA: el('inputNomeA'),
  inputNomeB: el('inputNomeB'),
  chipsTotalSets: el('chipsTotalSets'),
  chipsSetPoints: el('chipsSetPoints'),
  chipsTiePoints: el('chipsTiePoints'),
  btnReset: el('btnReset'),
  btnInverter: el('btnInverter'),
  btnTelaCheia: el('btnTelaCheia'),
  btnConfig: el('btnConfig')
};

export function render(s) {
  nos.pontosA.textContent = s.a;
  nos.pontosB.textContent = s.b;
  nos.nomeA.textContent = s.nomeA;
  nos.nomeB.textContent = s.nomeB;
  nos.setsA.textContent = s.setsA;
  nos.setsB.textContent = s.setsB;

  nos.saqueA.style.borderLeftColor = s.serve === 'a' ? VERDE : APAGADO;
  nos.saqueB.style.borderRightColor = s.serve === 'b' ? VERDE : APAGADO;

  nos.setLabel.textContent = isTieBreak(s) ? 'TIE BREAK' : 'SET ' + setAtual(s);
  nos.tempo.textContent = formatarTempo(s.seconds);
  nos.tempo.style.color = s.running ? '#FFFFFF' : '#6E6E6E';

  nos.fimDeSet.hidden = !s.setOver;
  if (s.setOver) {
    nos.fimSetNumero.textContent = setAtual(s);
    nos.fimVencedor.textContent = s.winner === 'a' ? s.nomeA : s.nomeB;
    nos.fimPlacar.textContent = s.a + ' — ' + s.b;
  }

  nos.config.hidden = !s.settingsOpen;
  nos.btnReset.classList.toggle('acao--armado', !!s.resetArm);
  nos.btnTelaCheia.classList.toggle('acao--ativo', !!s.isFull);
}
