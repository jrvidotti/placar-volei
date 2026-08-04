// Estado da partida e as regras puras que dependem dele.

export const estadoInicial = {
  a: 0,
  b: 0,
  setsA: 0,
  setsB: 0,
  serve: 'a',
  seconds: 0,
  running: false,
  setOver: false,
  winner: null,
  nomeA: 'TIME A',
  nomeB: 'TIME B',
  totalSets: 3,
  setPoints: 21,
  tiePoints: 15,
  // efêmeros (não persistidos)
  resetArm: 0,
  settingsOpen: false
};

/** Número do set em disputa (1-based). */
export function setAtual(s) {
  return s.setsA + s.setsB + 1;
}

/** O último set de uma partida com mais de um set é tie break. */
export function isTieBreak(s) {
  return s.totalSets > 1 && setAtual(s) >= s.totalSets;
}

/** Pontuação-alvo do set em disputa. */
export function alvo(s) {
  return isTieBreak(s) ? s.tiePoints : s.setPoints;
}

/** Patch de estado ao somar `delta` ponto(s) para a equipe 'a' ou 'b'. */
export function somarPonto(s, equipe, delta) {
  if (s.setOver) return null;
  const proprio = s[equipe] ?? 0;
  const outro = equipe === 'a' ? s.b : s.a;
  const novo = Math.max(0, proprio + delta);
  const patch = { [equipe]: novo, serve: delta > 0 ? equipe : s.serve };
  if (delta > 0 && !s.running) patch.running = true;
  if (novo >= alvo(s) && novo - outro >= 2) {
    patch.setOver = true;
    patch.winner = equipe;
    patch.running = false;
  }
  return patch;
}

/** Patch ao ajustar manualmente o contador de sets. */
export function somarSet(s, chave, delta) {
  return { [chave]: Math.max(0, s[chave] + delta) };
}

/** Patch ao confirmar o fim do set: zera pontos, credita o set e inverte o saque. */
export function confirmarSet(s) {
  return {
    setOver: false,
    a: 0,
    b: 0,
    setsA: s.winner === 'a' ? s.setsA + 1 : s.setsA,
    setsB: s.winner === 'b' ? s.setsB + 1 : s.setsB,
    winner: null,
    serve: s.winner === 'a' ? 'b' : 'a'
  };
}

/** Patch ao inverter os lados da quadra. */
export function inverterLados(s) {
  return {
    a: s.b,
    b: s.a,
    setsA: s.setsB,
    setsB: s.setsA,
    nomeA: s.nomeB,
    nomeB: s.nomeA,
    serve: s.serve === 'a' ? 'b' : 'a',
    winner: s.winner === 'a' ? 'b' : (s.winner === 'b' ? 'a' : null)
  };
}

/** Patch ao zerar a partida (mantém nomes e regras). */
export function zerarPartida() {
  return {
    a: 0,
    b: 0,
    setsA: 0,
    setsB: 0,
    seconds: 0,
    running: false,
    serve: 'a',
    setOver: false,
    winner: null,
    resetArm: 0
  };
}

/** Patch ao restaurar nomes e regras padrão (não mexe no placar em andamento). */
export function restaurarPadroes() {
  const { nomeA, nomeB, totalSets, setPoints, tiePoints } = estadoInicial;
  return { nomeA, nomeB, totalSets, setPoints, tiePoints };
}

/** Segundos → MM:SS */
export function formatarTempo(n) {
  const m = Math.floor(n / 60);
  const s = n % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

/**
 * Store mínimo: estado + patches + assinantes.
 * `setState` aceita um objeto ou uma função `(estado) => patch`; `null` não muda nada.
 */
export function criarStore(inicial) {
  let state = { ...inicial };
  const assinantes = new Set();
  let agendado = false;

  function notificar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(() => {
      agendado = false;
      assinantes.forEach((fn) => fn(state));
    });
  }

  return {
    get estado() {
      return state;
    },
    setState(patch) {
      const p = typeof patch === 'function' ? patch(state) : patch;
      if (!p) return;
      state = { ...state, ...p };
      notificar();
    },
    assinar(fn) {
      assinantes.add(fn);
      fn(state);
      return () => assinantes.delete(fn);
    }
  };
}
