#!/usr/bin/env python3
"""Anda da praça até os dois portais de aventura e testa o botão Atualizar da tela de entrada, no jogar.html.

Uso: python tools/testar_cidade.py   (uns 40 s; requer Playwright; CHROMIUM=/caminho usa outro navegador)
"""
import http.server, math, os, pathlib, re, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# pontos por onde o herói passa; o último é a frente do portal
ROTAS = {
    "vale": [(480, 740), (424, 860), (398, 980), (392, 1130), (388, 1280), (350, 1372), (256, 1366)],
    "castelo": [(560, 740), (675, 850), (800, 960), (976, 1072), (1110, 1180), (1062, 1260), (1080, 1335), (1200, 1325)],
}
VERSAO = re.search(r'VERSAO = "(\w+)"', (ROOT / "sw.js").read_text(encoding="utf-8"))[1]
site = {"versao": VERSAO, "fora": False}


class Site(http.server.SimpleHTTPRequestHandler):
    """O site do jogo, que finge ter publicado outra versão."""

    def __init__(self, *a):
        super().__init__(*a, directory=str(ROOT))

    def do_GET(self):
        nome = self.path.split("?")[0].lstrip("/")
        if nome not in ("jogar.html", "sw.js"):
            return super().do_GET()
        if nome == "jogar.html" and site["fora"]:
            return self.send_error(503)
        corpo = (ROOT / nome).read_bytes().replace(VERSAO.encode(), site["versao"].encode())
        self.send_response(200)
        self.send_header("Content-Type", "text/html" if nome.endswith("html") else "text/javascript")
        self.send_header("Cache-Control", "max-age=600")
        self.end_headers()
        self.wfile.write(corpo)

    def log_message(self, *a):
        pass


def anda(pg, id_, toque):
    pg.goto((ROOT / "jogar.html").as_uri() + "?debug=1" + ("&celular=1" if toque else ""))
    pg.click("text=Jogar"); pg.click("text=Masculino"); pg.click("text=Vanguarda")
    pg.wait_for_function("()=>window.__game?.scene?.isActive('CityScene')"); pg.wait_for_timeout(500)
    for x, y in ROTAS[id_]:
        fim, teclas = time.time() + 12, set()
        while True:
            px, py = pg.evaluate("()=>{const p=window.__game.scene.getScene('CityScene').pos;return [p.x,p.y]}")
            if math.hypot(x - px, y - py) < 34:
                break
            assert time.time() < fim, f"{id_}: o herói ficou preso em {px:.0f},{py:.0f} a caminho de {x},{y}"
            quer = {t for t, v in (("d", x - px > 14), ("a", px - x > 14), ("s", y - py > 14), ("w", py - y > 14)) if v}
            for t in teclas - quer: pg.keyboard.up(t)
            for t in quer - teclas: pg.keyboard.down(t)
            teclas = quer
            pg.wait_for_timeout(25)
        for t in teclas: pg.keyboard.up(t)
    pg.wait_for_timeout(200)
    if toque:
        pg.click('.tq:visible:has-text("Entrar")', timeout=4000)
    else:
        pg.keyboard.press("e")
    pg.wait_for_function(f"()=>window.__game.scene.isActive('{id_}')", timeout=8000)


def atualiza(ctx, url):
    botao = "()=>document.querySelector('#title-screen .start')?.textContent"
    versao = lambda pg: pg.evaluate("()=>window.VERSAO_JOGO")
    pg = ctx.new_page(); pg.goto(url); pg.evaluate("()=>localStorage.setItem('teste','fica')"); pg.wait_for_timeout(2500)
    assert pg.evaluate(botao) == "Jogar", "ofereceu atualizar sem ter versão nova"
    assert "mais nova" in pg.inner_text("#title-screen .versao"), "não disse que o jogo está em dia"
    pg.close()
    site["versao"] = "a" * 12
    pg = ctx.new_page(); pg.goto(url)
    pg.wait_for_function(f"()=>({botao})()==='Atualizar'", timeout=8000)
    with pg.expect_navigation(timeout=15000):
        pg.click(".start")
    pg.wait_for_timeout(1200)
    assert versao(pg) == "a" * 12 and pg.evaluate(botao) == "Jogar", "o botão não trocou a versão"
    assert pg.evaluate("()=>localStorage.getItem('teste')") == "fica", "atualizar apagou o progresso"
    pg.close()
    # com o site fora do ar, o botão volta a abrir o jogo que já está no aparelho
    site.update(versao="b" * 12, fora=True)
    pg = ctx.new_page(); pg.goto(url)
    pg.wait_for_function(f"()=>({botao})()==='Atualizar'", timeout=8000)
    pg.click(".start"); pg.wait_for_function(f"()=>({botao})()==='Jogar'", timeout=8000)
    pg.click(".start"); pg.wait_for_function("()=>!document.querySelector('#title-screen')", timeout=5000)
    pg.close()


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    erros = []
    for id_, toque, tela in (("castelo", False, (1280, 720)), ("vale", True, (844, 390))):
        pg = b.new_page(viewport={"width": tela[0], "height": tela[1]})
        pg.on("pageerror", lambda e: erros.append(str(e)))
        anda(pg, id_, toque); pg.close()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Site)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    ctx = b.new_context(); atualiza(ctx, f"http://localhost:{srv.server_port}/jogar.html")
    srv.shutdown(); b.close()
    assert not erros, erros
print("OK: dá para ir da praça aos dois portais, no teclado e no toque, e o botão Atualizar troca a versão sem mexer no progresso.")
