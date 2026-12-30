// A conta: o que os dez jogos salvos deste aparelho dividem. São só duas coisas: o banco da conta e as classes liberadas.
// Fica fora dos saves, numa chave própria, e nada dela é guardado na memória: cada ação lê, muda e grava na hora. Assim duas abas
// em jogos diferentes não passam por cima uma da outra. Almas, moedas e progresso são de cada jogo salvo e não entram aqui.
const CHAVE = `survivors:conta`;
export const CONTA_ESPACOS = 200;
const guarda = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};
const abre = (texto) => {
  try {
    let e = JSON.parse(texto);
    return e && typeof e === `object` && !Array.isArray(e) ? e : null;
  } catch {
    return null;
  }
};
// { itens: [{ itemId, quantity }], historias: [`vale`, `castelo`] }
export function leConta() {
  let e = {};
  try {
    e = abre(guarda()?.getItem(CHAVE) ?? ``) ?? {};
  } catch {}
  return {
    itens: (Array.isArray(e.itens) ? e.itens : []).filter((i) => i && typeof i.itemId === `string` && Number.isSafeInteger(i.quantity) && i.quantity > 0).map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
    historias: [`vale`, `castelo`].filter((k) => Array.isArray(e.historias) && e.historias.includes(k)),
  };
}
// Devolve se gravou. Um texto que não abria é guardado ao lado antes de ser trocado.
export function gravaConta(c) {
  let l = guarda();
  if (!l) return !1;
  try {
    let velho = l.getItem(CHAVE);
    velho && !abre(velho) && l.setItem(`${CHAVE}#resgate`, velho);
    return (l.setItem(CHAVE, JSON.stringify({ v: 1, itens: c.itens, historias: c.historias })), !0);
  } catch {
    return !1;
  }
}
// Uma história terminada em qualquer jogo salvo vale para todos.
export function contaHistoria(k) {
  let c = leConta();
  return c.historias.includes(k) || gravaConta({ ...c, historias: [...c.historias, k] });
}
export function apagaConta() {
  try {
    guarda()?.removeItem(CHAVE);
  } catch {}
}
