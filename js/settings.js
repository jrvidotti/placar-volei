// Overlay de configuração: nomes das equipes e regras da partida.

import { nos } from './ui.js';
import { restaurarPadroes } from './state.js';

const OPCOES = [
  { container: 'chipsTotalSets', chave: 'totalSets', valores: [1, 3, 5, 7] },
  { container: 'chipsSetPoints', chave: 'setPoints', valores: [12, 15, 18, 21, 25] },
  { container: 'chipsTiePoints', chave: 'tiePoints', valores: [12, 15, 18, 21, 25] }
];

export function ligarConfig(store) {
  const grupos = OPCOES.map(({ container, chave, valores }) => {
    const alvo = nos[container];
    const chips = valores.map((valor) => {
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.textContent = String(valor);
      chip.addEventListener('click', () => store.setState({ [chave]: valor }));
      alvo.appendChild(chip);
      return { valor, chip };
    });
    return { chave, chips };
  });

  // O caixa-alta é visual (text-transform), então o valor é guardado como digitado.
  nos.inputNomeA.addEventListener('input', (e) => store.setState({ nomeA: e.target.value }));
  nos.inputNomeB.addEventListener('input', (e) => store.setState({ nomeB: e.target.value }));

  nos.btnConfig.addEventListener('click', () =>
    store.setState({ settingsOpen: true, running: false })
  );
  nos.configOk.addEventListener('click', () => store.setState({ settingsOpen: false }));

  // Volta nomes e regras ao padrão; o placar em andamento fica como está.
  nos.configRestaurar.addEventListener('click', () => store.setState(restaurarPadroes()));

  // Reflete o estado nos chips e nos inputs (sem brigar com a digitação).
  store.assinar((s) => {
    grupos.forEach(({ chave, chips }) => {
      chips.forEach(({ valor, chip }) => chip.classList.toggle('chip--ativo', s[chave] === valor));
    });
    if (document.activeElement !== nos.inputNomeA) nos.inputNomeA.value = s.nomeA;
    if (document.activeElement !== nos.inputNomeB) nos.inputNomeB.value = s.nomeB;
  });
}
