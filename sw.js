// Faz o jogo instalado abrir sem internet. A VERSAO é trocada por tools/build.py quando o jogo muda;
// aí o navegador baixa a versão nova por trás e ela entra na próxima vez que o jogo for aberto,
// ou na hora, pelo botão Atualizar da tela de entrada (`atualizaJogo` no game.js).
const VERSAO = "5c9cf4483ef9";
const PREFIXO = "survivors-hell-";
const ARQUIVOS = ["jogar.html", "app.webmanifest", "assets/app/icone-180.png", "assets/app/icone-192.png", "assets/app/icone-512.png", "assets/app/icone-recorte-512.png"];
const endereco = (f) => new URL(f, self.registration.scope).href;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(PREFIXO + VERSAO)
      .then((c) => c.addAll(ARQUIVOS.map((f) => new Request(endereco(f), { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIXO) && k !== PREFIXO + VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (/[?&]v=/.test(e.request.url)) return; // pedido do botão Atualizar: tem que ir ao site, não à cópia
  let url = e.request.url.split(/[?#]/)[0];
  // o endereço curto do site também abre o jogo sem internet
  if (url === endereco("") || url === endereco("index.html")) url = endereco("jogar.html");
  if (!ARQUIVOS.some((f) => endereco(f) === url)) return;
  e.respondWith(
    caches
      .open(PREFIXO + VERSAO)
      .then((c) => c.match(url))
      .then((r) => r || fetch(e.request)),
  );
});
