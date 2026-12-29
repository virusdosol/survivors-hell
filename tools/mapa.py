"""Refaz a tabela de linhas do MAPA-DO-CODIGO.md a partir do game.js.

Uso: python tools/mapa.py
"""
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
MAPA = RAIZ / "MAPA-DO-CODIGO.md"
INI, FIM = "<!-- LINHAS:INICIO -->", "<!-- LINHAS:FIM -->"

GRUPOS = {
    "Base e save": "f p _ b chaveSlot leSlot gravaSlot vaiParaSlot abreJogos abreConfig versaoDoSite atualizaJogo",
    "Cidade e labirinto": "CITY_MAP LAB_MAPA LAB P R NPCS en labTextura trevasTextura rn np HubHud anda livrePerto",
    "Classes, skills e atributos": "tr nr rr sd lo dd ef is nc CLASSES_ARMA ORBE HABS ativasDe habsEquipadas trocasLivres premioHistoria",
    "Itens e loja": "or sr shopGen ITEM_POW ITEM_COST ITEM_PRICE ITEM_W itemPrice sellValue ea al ul lc el tl il",
    "Ícones e dicas": "ICONE_FAMILIAS icone iconCell icUrl icEl icoEl na itemBox attachItemTip fillItemTip openItemMenu ligaDica ligaAcoes",
    "Menus e sessão": "da od sf",
    "Chefes": "ii ni ri cu bossGold portaoEstado ascendeu bossLevel ascLevel BOSS_W BOSS_MODS DONS CONJUNTO modsDoEquipamento PORTAL_HP GOLPE_ALVO BOSS_MOVES GOLPE_NOME BOSS_KIT bossMarcas portalBossHp portalBossDamage CHEFE_SHEETS",
    "Horda": "ip rp op sp HORDE ELITES DROP WAVE_COMBOS up cp em RUN_UPS tm PODERES BONUS ghostBonus ghostShare dm eh dh RunHud Controles TOQUE NITIDEZ caixaGfx atlasFormas",
    "Almas": "SOUL_RARITY SOUL_FORCA SOUL_ASPECTOS FUSAO_CUSTO SOUL_PRICE novaAlma soulSoma soulInfoText soulIconEl SOUL_TIPOS nivelHorda SANTA SERVO_GOLPES SOUL_POWER fillSoulTip",
    "Sprites": "PIXEL PODER_FR HORDE_SKINS PORTE FOLHA_NOME MON_ANIMS HERO heroUpdate uf",
}


def linha(codigo, nome):
    n = re.escape(nome)
    padroes = (
        rf"^(?:var|let|const|(?:async )?function|class) {n}\b",
        rf"^  {n} = ",
    )
    for padrao in padroes:
        achado = re.search(padrao, codigo, re.M)
        if achado:
            return codigo.count("\n", 0, achado.start()) + 1
    return None


def main():
    codigo = (RAIZ / "src/game/game.js").read_text(encoding="utf-8")
    texto = MAPA.read_text(encoding="utf-8")
    saida, faltando = ["", "| Grupo | Símbolo: linha |", "|---|---|"], []
    for grupo, nomes in GRUPOS.items():
        partes = []
        for nome in nomes.split():
            n = linha(codigo, nome)
            if n is None:
                faltando.append(nome)
            else:
                partes.append(f"`{nome}`: {n}")
        saida.append(f"| {grupo} | {' · '.join(partes)} |")
    antes, resto = texto.split(INI)
    depois = resto.split(FIM)[1]
    MAPA.write_text(antes + INI + "\n".join(saida) + "\n\n" + FIM + depois, encoding="utf-8")
    print("MAPA-DO-CODIGO.md atualizado.")
    if faltando:
        print("Símbolos não encontrados (renomeados?):", ", ".join(faltando))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
