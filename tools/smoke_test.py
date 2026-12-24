#!/usr/bin/env python3
"""Teste de fumaça no navegador (Playwright) com o jogar.html: abre o jogo, escolhe a classe, entra na expedição,
volta à cidade com ela pausada, retoma no mesmo ponto, recarrega a página, retoma de novo e luta com um chefe do labirinto.

Uso: python tools/smoke_test.py   (requer: pip install playwright && playwright install chromium)
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "jogar.html").as_uri() + "?debug=1"
SIM = "window.__game.scene.getScene('expedition').sim"
SESSAO = "window.__survivors.session"
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_NAME" not in m.text else None)
    perfil = lambda: json.loads(pg.evaluate("()=>localStorage.getItem('cidade-2-5d:profile')"))
    cena = lambda k: pg.wait_for_function(f"()=>window.__game?.scene?.isActive('{k}')", timeout=15000)
    foto = lambda: pg.evaluate(f"()=>{{const s={SIM};return [s.wave,s.runLevel,s.runKills,s.poderes.laminas,Math.round(s.player.x),Math.round(s.player.hp)]}}")

    pg.goto(URL)
    pg.click("text=Jogar"); pg.click("text=Masculino"); pg.click("text=Ceifador")
    cena("CityScene"); pg.wait_for_timeout(800)

    # a horda termina, a próxima começa sem perguntar nada e o progresso fica salvo
    assert pg.evaluate(f"()=>{SESSAO}.startExpedition(10).ok"), "expedição não iniciou"
    cena("expedition"); pg.wait_for_timeout(800)
    pg.evaluate(f"()=>{{const s={SIM};s.mods.incomingDamageMult=0;s.poderes.laminas=3;s.runCoins=50;s.totalXp=100;s.waveElapsed=39.9}}")
    pg.wait_for_function(f"()=>{SIM}.wave===11", timeout=15000)
    assert perfil().get("pendingRun"), "a horda vencida não salvou a expedição"
    assert perfil()["bestWave"] >= 10, "bestWave não atualizado"

    # a mochila abre por cima do HUD da expedição e fecha no X
    pg.click('[aria-label^="Inventário"]'); pg.click(".panel-close", timeout=3000)
    assert pg.evaluate(f"()=>!{SIM}.paused"), "a expedição não voltou depois de fechar a mochila"

    # volta à cidade e retoma no mesmo ponto
    pg.evaluate(f"()=>{{{SIM}.player.x=123}}")
    pg.evaluate("()=>window.__game.scene.getScene('expedition').irCidade()")
    antes = foto()
    cena("CityScene"); pg.wait_for_timeout(500)
    ouro = perfil()["bankGold"]
    assert ouro >= 50, "as moedas da expedição não foram para o banco"
    assert pg.evaluate(f"()=>!{SESSAO}.startExpedition(1).ok"), "abriu outra expedição por cima da pausada"
    pg.evaluate(f"()=>{SESSAO}.retomaExpedicao()"); cena("expedition")
    assert foto()[:4] == antes[:4], f"a expedição não voltou igual: {antes} → {foto()}"
    assert abs(foto()[4] - 123) < 80, "o herói não voltou ao mesmo lugar"

    # recarregar a página mantém a expedição pausada e não paga duas vezes
    pg.evaluate("()=>window.__game.scene.getScene('expedition').irCidade()"); cena("CityScene")
    ouro = perfil()["bankGold"]
    pg.reload(); pg.wait_for_function("()=>window.__game?.scene?.isActive('CityScene')", timeout=15000)
    assert perfil().get("pendingRun"), "a expedição pausada se perdeu ao recarregar"
    assert perfil()["bankGold"] == ouro, "as moedas foram pagas duas vezes"
    pg.evaluate(f"()=>{SESSAO}.retomaExpedicao()"); cena("expedition"); pg.wait_for_timeout(300)
    assert foto()[3] == 3 and foto()[0] == antes[0], "os poderes não voltaram depois de recarregar"
    pg.evaluate("()=>window.__game.scene.getScene('expedition').irCidade()"); cena("CityScene")

    # chefe do labirinto com a expedição ainda pausada
    pg.evaluate(f"()=>{{const s={SESSAO};s.store.update(p=>({{...p,bestWave:100}}));s.syncPortals();s.startBoss(1)}}")
    cena("expedition"); pg.wait_for_timeout(600)
    pg.evaluate(f"()=>{{const s={SIM};s.killEnemy(s.boss)}}")
    cena("CityScene"); pg.wait_for_timeout(500)
    assert pg.evaluate(f"()=>{SESSAO}.lugar") == "labirinto", "depois do chefe deveria voltar ao labirinto"
    assert perfil().get("pendingRun"), "a luta do portal apagou a expedição pausada"
    # cada portão tem duas lutas e depois fecha
    itens = lambda: sorted(r for r in perfil()["claimedBossRewards"] if r.startswith("boss-1:"))
    assert itens() == ["boss-1:armor", "boss-1:helmet", "boss-1:relic"], f"primeira recompensa errada: {itens()}"
    assert pg.evaluate("()=>window.__game.scene.getScene('CityScene').nearby") is None, "o herói volta colado no portão"
    pg.evaluate(f"()=>{SESSAO}.startBoss(1)"); cena("expedition"); pg.wait_for_timeout(600)
    pg.evaluate(f"()=>{{const s={SIM};s.killEnemy(s.boss)}}")
    cena("CityScene"); pg.wait_for_timeout(500)
    assert len(itens()) == 6, f"a segunda luta não deu as armas: {itens()}"
    assert not pg.evaluate(f"()=>{SESSAO}.startBoss(1).ok"), "o portão deveria fechar depois da segunda vitória"
    b.close()

if errs:
    print("ERROS NO CONSOLE:", *errs, sep="\n  ")
    sys.exit(1)
print("OK: jogo abre, a expedição pausa e retoma no mesmo ponto, sobrevive a recarregar e o chefe devolve ao labirinto.")
