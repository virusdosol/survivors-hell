// A conta: o que os dez jogos salvos deste aparelho dividem. São só duas coisas: o banco da conta e as classes liberadas.
// Fica fora dos saves, numa chave própria, e nada dela é guardado na memória: cada ação lê, muda e grava na hora. Assim duas abas
// em jogos diferentes não passam por cima uma da outra. Almas, moedas e progresso são de cada jogo salvo e não entram aqui.
const CHAVE = `survivors:conta`;
export const CONTA_ESPACOS = 200;
const CONTA_V = 2; // sobe junto com o recomeço geral: o que uma aba esquecida na versão antiga gravar não vale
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
// { itens: [{ itemId, quantity }], historias: [`vale`, `castelo`], usos: { uid do personagem: quantas vezes guardou aqui },
//   id: identidade deste aparelho, saiu: 1 se já se baixou uma cópia daqui, aceita: { id, v } do aparelho de onde este veio }
export function leConta() {
  let e = {};
  try {
    let t = guarda()?.getItem(CHAVE) ?? ``;
    e = abre(t) ?? {};
    (e.v === CONTA_V && seloCerto(t)) || (e = {});
  } catch {}
  return {
    itens: (Array.isArray(e.itens) ? e.itens : []).filter((i) => i && typeof i.itemId === `string` && Number.isSafeInteger(i.quantity) && i.quantity > 0).map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
    historias: [`vale`, `castelo`].filter((k) => Array.isArray(e.historias) && e.historias.includes(k)),
    usos: Object.fromEntries(Object.entries(e.usos && typeof e.usos === `object` ? e.usos : {}).filter(([, n]) => Number.isSafeInteger(n) && n > 0)),
    id: typeof e.id === `string` ? e.id : ``,
    saiu: e.saiu ? 1 : 0,
    aceita: e.aceita ?? null,
  };
}
// Devolve se gravou. Um texto que não abria é guardado ao lado antes de ser trocado.
export function gravaConta(c) {
  let l = guarda();
  if (!l) return !1;
  try {
    let velho = l.getItem(CHAVE);
    velho && !seloCerto(velho) && l.setItem(`${CHAVE}#resgate`, velho);
    return (l.setItem(CHAVE, textoSelado({ v: CONTA_V, itens: c.itens, historias: c.historias, usos: c.usos ?? {}, id: c.id || novoUid(), saiu: c.saiu ?? 0, aceita: c.aceita ?? null })), !0);
  } catch {
    return !1;
  }
}
// Uma história terminada em qualquer jogo salvo vale para todos.
export function contaHistoria(k) {
  let c = leConta();
  return c.historias.includes(k) || gravaConta({ ...c, historias: [...c.historias, k] });
}
// De que aparelho sai uma cópia em arquivo, e em que ponto estava o banco da conta dele.
const guardadas = (c) => Object.values(c.usos).reduce((n, v) => n + v, 0);
export function carimbo() {
  gravaConta({ ...leConta(), saiu: 1 });
  let c = leConta();
  return { id: c.id, v: guardadas(c) };
}
// Um personagem de outro aparelho pode guardar neste banco da conta? Só na mudança para um aparelho novo: daqui nunca saiu cópia, ninguém
// guardou nada, e todos os arquivos são do mesmo aparelho e do mesmo momento. Sem isso, um item iria e voltaria em dobro entre os dois.
export function deCasa(de, grava) {
  let c = leConta();
  if (!de?.id || typeof de.id !== `string`) return !1;
  if (de.id === c.id) return !0;
  if (c.aceita) return c.aceita.id === de.id && c.aceita.v === de.v;
  if (c.saiu || guardadas(c)) return !1;
  grava && gravaConta({ ...c, aceita: { id: de.id, v: de.v } });
  return !0;
}
// Selo dos saves, da conta e do arquivo de cópia: muda se alguém mexer em qualquer valor dele. Pega edição à mão, não quem estude este código.
function selo(texto) {
  let r = ``;
  for (let k = 1; k < 4; k++) {
    let a = 0xdeadbeef ^ k,
      b = 0x41c6ce57 ^ (k * 7919);
    for (let i = 0, t = `limiar:${k}:${texto}:brasa`; i < t.length; i++) {
      let x = t.charCodeAt(i);
      ((a = Math.imul(a ^ x, 2654435761)), (b = Math.imul(b ^ x, 1597334677)));
    }
    ((a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)), (b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)));
    r += (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }
  return r;
}
export function textoSelado(perfil) {
  let { selo: _velho, ...p } = perfil;
  return JSON.stringify({ ...p, selo: selo(JSON.stringify(p)) });
}
// O texto é como o jogo gravou? Todo save desta versão do save tem selo, então sem ele também não abre.
export function seloCerto(texto) {
  let e = abre(texto);
  if (!e) return !1;
  let { selo: s, ...p } = e;
  return s === selo(JSON.stringify(p));
}
export const novoUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
// Um personagem copiado tem os itens em dobro. Diz se o perfil `q`, vindo de um arquivo, pode guardar no banco da conta:
// `repetida` = o mesmo personagem está em outro slot; `velha` = depois desta cópia ele já guardou itens na conta; `null` = é o único.
// Arquivo sem `uid`, de antes desta regra, só passa num aparelho onde não há mais nada.
export function copiaSuspeita(q, outros) {
  let c = leConta();
  if (!q.uid) return outros.length || c.itens.length || Object.keys(c.usos).length ? `velha` : null;
  return outros.some((o) => o.uid === q.uid) ? `repetida` : (c.usos[q.uid] ?? 0) > q.contaN ? `velha` : null;
}
export const semBancoDaConta = (q) => ({ ...q, uid: novoUid(), contaN: 0, semConta: 1 });
export function apagaConta() {
  try {
    for (let k of [CHAVE, `${CHAVE}#resgate`]) guarda()?.removeItem(k);
  } catch {}
}
