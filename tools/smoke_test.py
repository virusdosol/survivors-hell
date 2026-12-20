#!/usr/bin/env python3
"""Teste de fumaça no navegador (Playwright): abre jogar.html, escolhe a classe, inicia a expedição,
força o checkpoint da horda 10 e confere que o progresso foi salvo e recuperado após recarregar.

Uso: python tools/smoke_test.py   (requer: pip install playwright && playwright install chromium)
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "jogar.html").as_uri() + "?debug=1"
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_NAME" not in m.text else None)
    pg.goto(URL)
    pg.wait_for_timeout(1500)
    pg.click("text=START GAME!"); pg.wait_for_timeout(700)
    pg.click("text=Masculino"); pg.wait_for_timeout(800)
    pg.click("text=Ceifador"); pg.wait_for_timeout(2500)
    assert pg.evaluate("()=>window.__survivors.session.startExpedition(10).ok"), "expedição não iniciou"
    pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const s=window.__game.scene.getScene('expedition').sim;s.mods.incomingDamageMult=0;s.waveElapsed=39.9}")
    pg.wait_for_timeout(3000)
    prof = json.loads(pg.evaluate("()=>localStorage.getItem('cidade-2-5d:profile')"))
    assert prof.get("pendingRun"), "checkpoint não salvou o progresso"
    pg.reload(); pg.wait_for_timeout(3500)
    prof = json.loads(pg.evaluate("()=>localStorage.getItem('cidade-2-5d:profile')"))
    assert prof.get("pendingRun") is None, "expedição interrompida não foi recuperada"
    assert prof["bestWave"] >= 10, "bestWave não atualizado"
    b.close()

if errs:
    print("ERROS NO CONSOLE:", *errs, sep="\n  ")
    sys.exit(1)
print("OK: jogo abre, checkpoint salva e recuperação funciona.")
