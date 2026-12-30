#!/usr/bin/env python3
"""Testa os jogos salvos, a redistribuição de atributos e as configurações num navegador: save antigo vira o slot 1, jogo novo, trocar, copiar,
excluir, baixar e restaurar cópia, salvar no meio da expedição e os botões do celular.

Uso: python tools/testar_saves.py   (precisa do Playwright; CHROMIUM=/caminho usa outro navegador)
"""
import functools
import http.server
import json
import os
import pathlib
import tempfile
import threading

from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CHAVE = "cidade-2-5d:profile"


class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quieto, directory=str(RAIZ)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_port}/dev.html?debug=1"
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = nav.new_context(viewport={"width": 1100, "height": 700}).new_page()
        erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))

        def cidade():
            pg.wait_for_function("window.__game?.scene?.isActive('CityScene')", timeout=60000)
            pg.wait_for_timeout(300)

        def perfil():
            return pg.evaluate("window.__survivors.store.getProfile()")

        def slot(n):
            return pg.evaluate("k => JSON.parse(localStorage.getItem(k))", CHAVE + (f":{n}" if n > 1 else ""))

        def linha(n):
            return pg.locator(".slot-jogo").nth(n - 1)

        def jogos():
            pg.locator(".so-icone[title='Configurações']").click()
            pg.get_by_role("button", name="Jogos salvos").click()

        def cria(genero, classe):
            # todos nascem Noviço; a classe vem depois, como na Mestra
            pg.get_by_text(genero, exact=True).click()
            cidade()
            assert perfil()["classId"] == "novice"
            pg.evaluate("c => window.__survivors.session.classes.mudaPara(c)", classe)

        def confirma(texto):
            pg.locator(".pergunta").get_by_role("button", name=texto).click()

        # quem já jogava (save da chave antiga) continua no slot 1
        pg.goto(url)
        pg.locator(".start").click()
        cria("Masculino", "vanguard")
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 777, profileLevel: 9 }))")
        pg.evaluate("localStorage.removeItem('survivors:slot')")
        pg.reload()
        assert "Vanguarda · nível 9" in pg.locator("#title-screen .entrada > small").inner_text()

        # da tela de entrada, começa outro jogo no slot 4 com outra classe
        pg.get_by_role("button", name="Jogos salvos").click()
        assert pg.locator(".slot-jogo").count() == 10
        linha(4).get_by_role("button", name="Novo jogo").click()
        cria("Feminino", "arcanist")
        assert (perfil()["classId"], perfil()["bankGold"]) == ("arcanist", 0)
        assert slot(1)["bankGold"] == 777, "o jogo novo mexeu no slot 1"

        # no Treinador, os pontos de atributo voltam inteiros e podem ser gastos de novo
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, unspentAttributePoints: 3, attributes: { strength: 12, agility: 4, intellect: 9, vitality: 0 } }))")
        pg.evaluate("window.__survivors.session.ui.showTrainer()")
        pg.get_by_text("Atributos", exact=True).click()
        pg.get_by_role("button", name="Redistribuir").click()
        pg.get_by_role("button", name="Cancelar").click()
        assert perfil()["attributes"]["strength"] == 12, "cancelar mexeu nos atributos"
        pg.get_by_role("button", name="Redistribuir").click()
        pg.get_by_role("button", name="Confirmar").click()
        pg.wait_for_function("window.__survivors.store.getProfile().unspentAttributePoints === 28")
        assert not any(perfil()["attributes"].values())
        vigor = pg.locator(".row.atrib", has_text="Vitalidade")
        vigor.get_by_role("button", name="+10").click()
        vigor.get_by_role("button", name="+10").click()
        vigor.get_by_role("button", name="+1", exact=True).click()
        assert (perfil()["attributes"]["vitality"], perfil()["unspentAttributePoints"]) == (21, 7)
        assert vigor.get_by_role("button", name="+10").is_disabled()
        pg.keyboard.press("Escape", delay=150)

        # nome, salvar agora, copiar para o 5 e excluir o 5
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 50 }))")
        pg.locator(".so-icone[title='Configurações']").click()
        pg.locator(".cfg-conta input").fill("Dona Lança")
        pg.locator(".cfg-conta input").blur()
        pg.get_by_role("button", name="Jogos salvos").click()
        assert "Dona Lança" in linha(4).inner_text()
        linha(4).get_by_role("button", name="Salvar agora").click()
        linha(5).get_by_role("button", name="Salvar aqui").click()
        assert slot(5)["bankGold"] == 50 and slot(5)["semConta"] == 1 and not slot(4)["semConta"], "a cópia pode duplicar itens pelo banco da conta"
        linha(5).get_by_role("button", name="Excluir").click()
        confirma("Cancelar")
        assert slot(5), "cancelar apagou o slot"
        linha(5).get_by_role("button", name="Excluir").click()
        confirma("Excluir")
        pg.wait_for_function("k => localStorage.getItem(k) === null", arg=CHAVE + ":5")

        # volta ao slot 1 com um clique e vai ao 4 do meio de uma expedição, que fica guardada
        linha(1).get_by_role("button", name="Jogar").click()
        pg.wait_for_function("window.__survivors?.store.getProfile().bankGold === 777", timeout=60000)
        cidade()
        pg.evaluate("window.__survivors.session.startExpedition(3)")
        pg.wait_for_function("window.__game.scene.getScene('expedition')?.sim?.elapsed > 0.5")
        pg.keyboard.press("Escape", delay=150)
        pg.locator(".menu-pausa").get_by_role("button", name="Configurações").click()
        t0 = pg.evaluate("window.__game.scene.getScene('expedition').sim.elapsed")
        pg.wait_for_timeout(400)
        assert pg.evaluate("window.__game.scene.getScene('expedition').sim.elapsed") == t0, "o jogo andou com as configurações abertas"
        pg.keyboard.press("Escape", delay=150)
        pg.wait_for_selector(".menu-pausa")
        pg.locator(".menu-pausa").get_by_role("button", name="Configurações").click()
        pg.get_by_role("button", name="Jogos salvos").click()
        linha(4).get_by_role("button", name="Jogar").click()
        pg.wait_for_function("window.__survivors?.store.getProfile().classId === 'arcanist'", timeout=60000)
        cidade()
        assert slot(1)["pendingRun"]["wave"] == 3, "a expedição do slot 1 se perdeu"

        # cópia em arquivo: baixa, muda o ouro, restaura
        pg.locator(".so-icone[title='Configurações']").click()
        with pg.expect_download() as d:
            pg.get_by_role("button", name="Baixar cópia").click()
        arq = pathlib.Path(tempfile.mkdtemp()) / "copia.json"
        d.value.save_as(arq)
        assert json.loads(arq.read_text())["nome"] == "Dona Lança"
        ruim = arq.with_name("ruim.json")
        ruim.write_text('{"a":1}')
        with pg.expect_file_chooser() as f:
            pg.get_by_role("button", name="Restaurar cópia").click()
        f.value.set_files(str(ruim))
        pg.get_by_text("não é uma cópia").wait_for()
        # arquivo editado à mão, com o selo ou sem ele, não abre
        for sem_selo in (False, True):
            mexido = json.loads(arq.read_text()); mexido["bankGold"] = 999999
            if sem_selo: del mexido["selo"]
            ruim.write_text(json.dumps(mexido))
            pg.evaluate("document.querySelector('.cfg-aviso') && (document.querySelector('.cfg-aviso').textContent = '')")
            with pg.expect_file_chooser() as f:
                pg.get_by_role("button", name="Restaurar cópia").click()
            f.value.set_files(str(ruim))
            pg.get_by_text("foi alterado").wait_for()
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 1 }))")
        with pg.expect_file_chooser() as f:
            pg.get_by_role("button", name="Restaurar cópia").click()
        f.value.set_files(str(arq))
        confirma("Restaurar")
        pg.wait_for_function("window.__survivors?.store.getProfile().bankGold === 50", timeout=60000)
        cidade()

        # excluir o jogo em uso não pode regravá-lo na saída
        jogos()
        linha(4).get_by_role("button", name="Excluir").click()
        confirma("Excluir")
        pg.locator("#title-screen .start").wait_for(timeout=60000)
        assert pg.locator("#title-screen .start").inner_text() == "Jogar"
        assert slot(4) is None or not slot(4).get("gender"), "o slot excluído voltou"

        # save estragado: a tela de entrada avisa, o jogo volta para a cópia da última abertura e o original pode ser baixado
        pg.evaluate("k => { for (const x of Object.keys(localStorage)) x.startsWith(k) && localStorage.removeItem(x); localStorage.setItem('survivors:slot', '1') }", CHAVE)
        pg.reload()
        pg.locator(".start").click()
        cria("Masculino", "arcanist")
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 321, lifetimeKills: 5 }))")
        pg.reload()
        pg.locator(".start").click()
        cidade()
        pg.evaluate("k => { window.__survivors.store.update = () => 0; localStorage.setItem(k, '{\"classId\":') }", CHAVE)
        pg.reload()
        assert "cópia da última vez" in pg.locator(".aviso-save").inner_text()
        pg.locator(".start").click()
        cidade()
        assert (perfil()["bankGold"], perfil()["classId"]) == (321, "arcanist"), "o save estragado apagou o progresso"
        jogos()
        assert linha(1).get_by_role("button", name="Baixar resgate").count() == 1
        pg.keyboard.press("Escape", delay=150)

        # sair da aba no meio da horda guarda o ponto exato
        pg.evaluate("window.__survivors.session.startExpedition(4)")
        pg.wait_for_function("window.__game.scene.getScene('expedition')?.sim?.elapsed > 0.4")
        pg.evaluate("""() => { let s = window.__game.scene.getScene('expedition').sim; s.runCoins = 44;
            Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden }""")
        assert slot(1)["pendingRun"]["runCoins"] == 44, "sair da aba não guardou a expedição"

        # o mesmo jogo em outra aba: a que ficou para trás para de gravar e avisa
        outra = pg.context.new_page()
        outra.goto(url)
        outra.locator(".start").click()
        outra.wait_for_function("window.__game?.scene?.isActive('CityScene')", timeout=60000)
        outra.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 9999 }))")
        pg.get_by_text("Jogo aberto em outra aba").wait_for(timeout=5000)
        pg.evaluate("window.__survivors.store.update(p => ({ ...p, bankGold: 1 }))")
        assert slot(1)["bankGold"] == 9999, "a aba velha gravou por cima da nova"
        outra.close()
        pg.get_by_role("button", name="Continuar por aqui").click()
        pg.wait_for_function("window.__survivors?.store.getProfile().bankGold === 9999", timeout=60000)

        # celular: menus que cabem, X à mão, configurações dos botões e nada saindo da tela
        ctx = nav.new_context(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True)
        cel = ctx.new_page()
        cel.on("pageerror", lambda e: erros.append(str(e)))
        cel.goto(url + "&celular=1")
        cel.locator(".start").tap()
        cel.get_by_text("Masculino", exact=True).tap()
        cel.wait_for_function("window.__game?.scene?.isActive('CityScene')", timeout=60000)
        cel.locator(".so-icone[title='Configurações']").tap()
        cel.get_by_role("button", name="Grande").tap()
        cel.get_by_role("button", name="Esquerdo").tap()
        cel.keyboard.press("Escape")
        cel.set_viewport_size({"width": 740, "height": 300})  # celular pequeno, com a barra do navegador
        for menu in ("showInventory", "showBank", "showShop", "showTecela", "showTrainer"):
            cel.evaluate("m => window.__survivors.session.ui[m]()", menu)
            cabe = cel.evaluate("""() => { let x = document.querySelector('.panel-close').getBoundingClientRect(), p = document.querySelector('.panel').getBoundingClientRect();
                return p.top >= 8 && p.bottom <= innerHeight - 8 && x.width >= 40 && x.top >= p.top && x.right <= p.right }""")
            assert cabe, f"{menu} não cabe na tela do celular"
            cel.locator(".panel-close").tap()
            assert not cel.locator(".panel").count(), f"{menu} não fechou no X"
        cel.evaluate("window.__survivors.session.ui.showShop()")
        cel.touchscreen.tap(12, 150)
        assert not cel.locator(".panel").count(), "tocar fora não fechou o menu"
        cel.set_viewport_size({"width": 844, "height": 390})
        cel.evaluate("window.__survivors.session.startAventura('castelo')")
        cel.wait_for_function("window.__game.scene.getScene('castelo')?.hud?.controles")
        cel.wait_for_timeout(500)
        for w, h in ((844, 390), (390, 844)):
            cel.set_viewport_size({"width": w, "height": h})
            cel.wait_for_timeout(250)
            fora = cel.evaluate("""() => [...document.querySelectorAll('.tq')].filter(e => e.offsetParent && !e.classList.contains('some')).map(e => [e.className, e.getBoundingClientRect()]).filter(([, r]) => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).map(([c]) => c)""")
            assert not fora, f"botões fora da tela em {w}x{h}: {fora}"
            meio = cel.evaluate("(() => { let r = document.querySelector('.tq-ataca').getBoundingClientRect(); return (r.left + r.right) / 2 / innerWidth })()")
            assert meio < 0.5, "o modo canhoto não mudou o lado"
        nav.close()
        assert not erros, erros
    srv.shutdown()
    print("OK: dez jogos salvos (novo, trocar, copiar, excluir, cópia em arquivo) e configurações funcionam, no computador e no celular.")


if __name__ == "__main__":
    main()
