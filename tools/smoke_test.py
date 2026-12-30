#!/usr/bin/env python3
"""Teste de fumaça no navegador (Playwright) com o jogar.html: abre o jogo, escolhe a classe, entra na expedição,
sobe de classe com a Mestra, volta à cidade com ela pausada, retoma no mesmo ponto, recarrega a página, retoma de novo e luta com um chefe do labirinto. Depois entra pelos dois portais de
aventura, confere o progresso salvo e vence os chefes finais.

Uso: python tools/smoke_test.py   (requer: pip install playwright && playwright install chromium)
"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "jogar.html").as_uri() + "?debug=1"
SIM = "window.__game.scene.getScene('expedition').sim"
SESSAO = "window.__survivors.session"
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_NAME" not in m.text else None)
    perfil = lambda: json.loads(pg.evaluate("()=>localStorage.getItem('cidade-2-5d:profile')"))
    cena = lambda k: pg.wait_for_function(f"()=>window.__game?.scene?.isActive('{k}')", timeout=15000)
    foto = lambda: pg.evaluate(f"()=>{{const s={SIM};return [s.wave,s.runLevel,s.runKills,s.poderes.laminas,Math.round(s.player.x),Math.round(s.player.hp)]}}")

    pg.goto(URL)
    pg.click("text=Jogar"); pg.click("text=Masculino")
    cena("CityScene"); pg.wait_for_timeout(800)

    # todos nascem Noviço; no nível 25 a Mestra oferece as linhagens abertas
    assert perfil()["classId"] == "novice", "o jogo novo não começou com o Noviço"
    pg.evaluate(f"()=>{{const s={SESSAO};while(s.store.getProfile().profileLevel<25)s.progression.addProfileXp(2000);s.ui.showMestra()}}")
    pg.locator(".ha-abas button", has_text="Ceifador").click()
    # o Ceifador nasce trancado e abre para a conta com o fim do Castelo
    assert "trancada" in pg.inner_text(".mc-ficha").lower() and not pg.locator(".mc-ficha .btn-primary").count(), "o Ceifador não está trancado"
    pg.evaluate("()=>localStorage.setItem('survivors:conta',JSON.stringify({v:1,itens:[],historias:['castelo']}))")
    pg.locator(".ha-abas button", has_text="Ceifador").click()
    pg.locator(".mc-ficha .btn-primary").click(); pg.get_by_role("button", name="Confirmar").click()
    assert "Ceifador" in pg.inner_text(".festa"), "a tela da 1ª classe não apareceu"
    pg.wait_for_timeout(1000); pg.locator(".festa .btn").click(); pg.wait_for_timeout(200)
    assert perfil()["classId"] == "reaper", "a 1ª classe não foi salva"

    # no nível 50 ela oferece os dois caminhos; a nova classe ganha tela própria, e a habilidade aprendida vai para o encaixe X
    pg.evaluate(f"()=>{{const s={SESSAO};while(s.store.getProfile().profileLevel<50)s.progression.addProfileXp(2000);s.ui.showMestra()}}")
    pg.locator(".mc-carta", has_text="Necromante").click()
    pg.locator(".mc-ficha .btn-primary").click(); pg.get_by_role("button", name="Confirmar").click()
    assert "Necromante" in pg.inner_text(".festa"), "a tela da nova classe não apareceu"
    pg.wait_for_timeout(600); pg.locator(".festa .btn").click()
    assert perfil()["classId"] == "necromancer", "a classe nova não foi salva"
    pg.wait_for_timeout(300); pg.evaluate(f"()=>{{const s={SESSAO};s.ui.closeAll?.();document.querySelectorAll('.panel-close').forEach(b=>b.click());s.ui.showTrainer()}}")
    pg.locator(".ha-no", has_text="Lança de Ossos").click(); pg.locator(".ha-botoes .btn", has_text="Aprender").click()
    pg.locator(".ha-equipa button").nth(1).click()
    assert (perfil()["habil"].get("ossos"), perfil()["encaixes"][1]) == (1, "ossos"), "a habilidade aprendida não foi salva"
    pg.click(".panel-close")

    # a horda termina, a próxima começa sem perguntar nada e o progresso fica salvo
    assert pg.evaluate(f"()=>{SESSAO}.startExpedition(10).ok"), "expedição não iniciou"
    cena("expedition"); pg.wait_for_timeout(800)
    assert pg.evaluate(f"()=>{SIM}.encaixes[1]?.id") == "ossos", "a expedição não recebeu a habilidade escolhida"
    pg.evaluate(f"()=>{{const s={SIM};s.placeEnemy('brute',s.player.x+120,s.player.y,{{hpMultiplier:60}})}}")
    pg.keyboard.press("x", delay=150)
    pg.wait_for_function(f"()=>{SIM}.segCd>0", timeout=5000)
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

    # aventuras: anda até o portal na cidade, entra com E, joga, sai, recarrega e continua do mesmo ponto
    pg.evaluate(f"()=>{SESSAO}.vaiPara('cidade')"); cena("CityScene"); pg.wait_for_timeout(500)
    for id_, chefe in (("vale", "avesso"), ("castelo", "conde")):
        AV = f"window.__game.scene.getScene('{id_}')"
        fala = f"const s={AV}.sim;for(let i=0;i<60&&s.fala;i++)s.fechaFala();"
        pg.evaluate(f"()=>{SESSAO}.startAventura('{id_}')"); cena(id_); pg.wait_for_timeout(900)
        assert len(pg.evaluate(f"()=>Object.keys({AV}.sim.s.visto)")) == 1, f"{id_}: a aventura não começou na primeira tela"
        # habilidades próprias do mundo: gastar ponto com o mouse e usar com a tecla Q
        pg.evaluate(f"()=>{{{fala}s.da('dom:centelha');for(let i=0;s.fala;i++)s.fechaFala();s.addXp(400)}}" if id_ == "vale" else f"()=>{{{fala}s.addXp(400)}}")
        pontos = pg.evaluate(f"()=>{AV}.sim.s.pontos"); assert pontos > 1, f"{id_}: subir de nível não deu pontos"
        assert pg.evaluate(f"()=>{AV}.sim.levelChoice===null"), f"{id_}: abriu a escolha de melhorias da expedição"
        pg.evaluate("()=>document.querySelectorAll('#title-screen,.panel-backdrop').forEach(e=>e.remove())")  # tela de entrada e janela de vitória ficam por cima
        pg.wait_for_timeout(300); pg.click(".av-pontos"); pg.click(".p-habs .mais"); pg.click(".atributos .mais")
        assert pg.evaluate(f"()=>{AV}.sim.s.pontos") == pontos - 2, f"{id_}: os botões + não gastaram os pontos"
        pg.click("text=Fechar"); pg.wait_for_timeout(300)
        pg.keyboard.press("q", delay=150); pg.wait_for_timeout(100)
        assert pg.evaluate(f"()=>Object.values({AV}.sim.cds).some(v=>v>0)"), f"{id_}: a tecla Q não usou a habilidade"
        pg.evaluate(f"()=>{{{fala}s.marca('teste');s.s.frag=3;s.guarda()}}")
        pg.evaluate(f"()=>{AV}.irCidade()"); cena("CityScene"); pg.wait_for_timeout(500)
        # volta ao pé do portal: anda até ele e entra com a tecla E
        pg.keyboard.down("w"); pg.wait_for_function("()=>window.__game.scene.getScene('CityScene').nearby", timeout=5000); pg.keyboard.up("w")
        pg.keyboard.press("e"); cena(id_); pg.wait_for_timeout(500)
        pg.evaluate(f"()=>{AV}.irCidade()"); cena("CityScene"); pg.wait_for_timeout(500)
        pg.reload(); cena("CityScene"); pg.wait_for_timeout(400)
        pg.evaluate(f"()=>{SESSAO}.startAventura('{id_}')"); cena(id_); pg.wait_for_timeout(500)
        assert pg.evaluate(f"()=>{AV}.sim.flag('teste')&&{AV}.sim.s.frag===3"), f"{id_}: o progresso não voltou depois de recarregar"
        # todas as telas abrem sem erro, e o chefe final libera a classe
        for tela in pg.evaluate(f"()=>Object.keys({AV}.sim.telas??{AV}.sim.salas)"):
            pg.evaluate(f"(t)=>{{{fala}s.lutando=!1;s.boss=null;s.player.hp=s.maxHp=1e6;const q=(s.telas??s.salas)[t];s.entra(t,q.W?{{x:q.W/2,y:14*32}}:{{x:0,y:100}})}}", tela)
            pg.wait_for_timeout(60)
        pg.evaluate(f"()=>{{{fala}const q=Object.values(s.telas??s.salas).find(t=>t.chefe==='{chefe}'||t.objs?.some(o=>o.chefe==='{chefe}'));s.entra(q.id,q.W?{{x:q.W/2,y:14*32}}:{{x:0,y:200}})}}")
        saiu = False
        for _ in range(60):
            pg.evaluate(f"()=>{{{fala}s.player.hp=s.maxHp=1e6;if(s.boss?.active){{s.boss.shield=0;s.killEnemy(s.boss)}}const o=(s.coisas??Object.values(s.grade)).find?.(o=>o.k==='premio');o&&(s.player.x=o.x,s.player.y=o.y,s.usa(o))}}")
            pg.wait_for_timeout(150)
            if id_ in perfil()["festas"]: break
            if not saiu and pg.evaluate(f"()=>{AV}.sim.flag('chefe-caiu:{chefe}')"):
                # sair da sala antes de pegar o prêmio não pode perdê-lo
                saiu = True
                pg.evaluate(f"()=>{{{fala}const t=(s.tela??s.sala).id;s.voltaAoPonto();{fala.split(';',1)[1]}const q=(s.telas??s.salas)[t];s.entra(t,q.W?{{x:q.W/2,y:14*32}}:{{x:0,y:200}})}}")
        assert id_ in perfil()["festas"] and pg.locator(".festa .hero-el, .festa figure").count(), f"{id_}: o fim da história não mostrou a classe nova"
        pg.evaluate("()=>document.querySelector('#title-screen')?.remove()")  # a página foi recarregada sem clicar em Jogar
        pg.wait_for_timeout(700); pg.locator(".festa .btn").click(); pg.wait_for_timeout(400); pg.evaluate(f"()=>{{{fala}}}")
        # sair com a história terminada: o herói volta andando
        pg.evaluate(f"()=>{AV}.irCidade()"); cena("CityScene"); pg.wait_for_timeout(700)
        pos = "()=>{const p=window.__game.scene.getScene('CityScene').pos;return [p.x,p.y]}"
        antes_ = pg.evaluate(pos); pg.keyboard.down("s"); pg.wait_for_timeout(700); pg.keyboard.up("s"); depois = pg.evaluate(pos)
        assert abs(depois[1] - antes_[1]) > 25, f"{id_}: o herói voltou preso no portal em {depois}"
    assert perfil().get("pendingRun"), "as aventuras apagaram a expedição pausada"
    b.close()

if errs:
    print("ERROS NO CONSOLE:", *errs, sep="\n  ")
    sys.exit(1)
print("OK: jogo abre, a expedição pausa e retoma no mesmo ponto, sobrevive a recarregar, o chefe devolve ao labirinto e as duas aventuras salvam e terminam.")
