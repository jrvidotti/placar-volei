// Persistência da partida em localStorage.

import { estadoInicial } from './state.js';

const CHAVE = 'placar-volei-estado';
const VERSAO = 1;

// Campos efêmeros: nunca são salvos nem restaurados.
const EFEMEROS = ['resetArm', 'settingsOpen', 'isFull'];

const PERSISTIDOS = Object.keys(estadoInicial).filter((k) => !EFEMEROS.includes(k));

/** Estado salvo mesclado sobre os defaults; devolve os defaults se não houver nada válido. */
export function carregar() {
  let bruto;
  try {
    bruto = JSON.parse(localStorage.getItem(CHAVE) || 'null');
  } catch {
    bruto = null;
  }
  if (!bruto || bruto.v !== VERSAO) return { ...estadoInicial };

  const estado = { ...estadoInicial };
  for (const chave of PERSISTIDOS) {
    const valor = bruto[chave];
    if (valor === undefined || valor === null) continue;
    if (typeof valor !== typeof estadoInicial[chave] && estadoInicial[chave] !== null) continue;
    estado[chave] = valor;
  }
  // O cronômetro sempre volta pausado após um recarregamento.
  estado.running = false;
  return estado;
}

export function salvar(estado) {
  const dados = { v: VERSAO };
  for (const chave of PERSISTIDOS) dados[chave] = estado[chave];
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
  } catch {
    // localStorage indisponível (modo privado, cota) — seguir sem persistir.
  }
}

export function limpar() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // ignorado
  }
}
