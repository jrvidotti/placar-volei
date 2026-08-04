// Gesto de toque das áreas do placar: toque soma 1, arrastar para baixo subtrai 1.

const LIMIAR = 28; // px de arrasto para baixo que caracterizam "diminuir"

/**
 * Liga o gesto a um elemento. `onDelta` recebe +1 (toque/arrasto para cima)
 * ou -1 (arrasto para baixo maior que o limiar).
 */
export function ligarSwipe(el, onDelta) {
  let inicioY = null;

  el.addEventListener('pointerdown', (e) => {
    inicioY = e.clientY;
  });

  el.addEventListener('pointerup', (e) => {
    const dy = e.clientY - (inicioY ?? e.clientY);
    inicioY = null;
    onDelta(dy > LIMIAR ? -1 : 1);
  });

  el.addEventListener('pointercancel', () => {
    inicioY = null;
  });
}
