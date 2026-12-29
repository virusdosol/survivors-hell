// Gerado por tools/gerar_gotico.py: folhas e medidas dos inimigos e moradores do Castelo. Não edite à mão.
// `pe` é a linha dos pés, `alt` e `larg` a medida do corpo (pixels do desenho), `esc` a escala no mundo [comum, chefe];
// animação = [primeiro quadro, último, por segundo].
export const BICHOS = {
  olhorubro: {"file": "assets/aventura/gotico/olhorubro.png", "fw": 50, "fh": 50, "pe": 49, "alt": 24, "larg": 25, "voa": 10, "esc": [2, 3.5], "anims": {"idle": [0, 7, 10], "walk": [0, 7, 10], "attack": [0, 7, 10], "hurt": [8, 8, 8], "death": [9, 16, 16]}},
  espectro: {"file": "assets/aventura/gotico/espectro.png", "fw": 50, "fh": 50, "pe": 49, "alt": 33, "larg": 30, "voa": 8, "esc": [2, 3.5], "anims": {"idle": [0, 5, 9], "walk": [0, 5, 9], "attack": [0, 5, 9], "hurt": [6, 6, 8], "death": [7, 14, 16]}},
  corvo: {"file": "assets/aventura/gotico/corvo.png", "fw": 50, "fh": 50, "pe": 49, "alt": 33, "larg": 26, "voa": 10, "esc": [2, 3], "anims": {"idle": [0, 1, 9], "walk": [0, 1, 9], "attack": [0, 1, 9], "hurt": [2, 2, 8], "death": [3, 10, 16]}},
  lobisomem: {"file": "assets/aventura/gotico/lobisomem.png", "fw": 96, "fh": 52, "pe": 51, "alt": 39, "larg": 54, "voa": 0, "esc": [2, 3.5], "anims": {"idle": [0, 4, 7], "walk": [5, 10, 11], "attack": [11, 12, 8], "hurt": [13, 13, 8], "death": [14, 21, 16]}},
  ogro: {"file": "assets/aventura/gotico/ogro.png", "fw": 144, "fh": 78, "pe": 77, "alt": 58, "larg": 66, "voa": 0, "esc": [2, 3], "anims": {"idle": [0, 3, 6], "walk": [4, 9, 8], "attack": [10, 16, 13], "hurt": [17, 17, 8], "death": [18, 25, 16]}},
  cao: {"file": "assets/aventura/gotico/cao.png", "fw": 54, "fh": 50, "pe": 49, "alt": 21, "larg": 39, "voa": 0, "esc": [2, 4], "anims": {"idle": [0, 10, 9], "walk": [11, 15, 12], "attack": [16, 21, 12], "hurt": [22, 22, 8], "death": [23, 30, 16]}},
  sapo: {"file": "assets/aventura/gotico/sapo.png", "fw": 82, "fh": 60, "pe": 59, "alt": 36, "larg": 48, "voa": 0, "esc": [1.5, 3.5], "anims": {"idle": [0, 3, 6], "walk": [4, 7, 7], "attack": [8, 10, 7], "hurt": [11, 11, 8], "death": [12, 19, 16]}},
  encapuzado: {"file": "assets/aventura/gotico/encapuzado.png", "fw": 50, "fh": 50, "pe": 49, "alt": 31, "larg": 22, "voa": 0, "esc": [2, 3.5], "anims": {"idle": [0, 1, 3], "walk": [2, 7, 8], "attack": [8, 9, 5], "hurt": [10, 10, 8], "death": [11, 18, 16]}},
  ceifador: {"file": "assets/aventura/gotico/ceifador.png", "fw": 50, "fh": 49, "pe": 48, "alt": 42, "larg": 25, "voa": 0, "esc": [2, 3.5], "anims": {"idle": [0, 6, 8], "walk": [7, 10, 9], "cast": [11, 14, 8], "attack": [15, 19, 11], "hurt": [20, 20, 8], "death": [21, 27, 9]}},
  anciao: {"file": "assets/aventura/gotico/anciao.png", "fw": 204, "fh": 160, "pe": 159, "alt": 97, "larg": 138, "voa": 0, "esc": [1, 1.5], "anims": {"idle": [0, 5, 8], "cast": [6, 10, 9], "attack": [11, 17, 12], "walk": [0, 5, 8], "hurt": [18, 18, 8], "death": [19, 26, 16]}},
  conde: {"file": "assets/aventura/gotico/conde.png", "fw": 98, "fh": 50, "pe": 49, "alt": 40, "larg": 28, "voa": 0, "esc": [2, 3], "anims": {"idle": [0, 3, 6], "walk": [4, 15, 10], "cast": [16, 18, 8], "attack": [19, 24, 12], "hurt": [25, 27, 8], "death": [28, 35, 16]}},
  ferarubra: {"file": "assets/aventura/gotico/ferarubra.png", "fw": 78, "fh": 161, "pe": 160, "alt": 60, "larg": 46, "voa": 0, "esc": [2, 2.75], "anims": {"idle": [0, 5, 8], "cast": [6, 8, 7], "attack": [9, 12, 9], "death": [13, 18, 8], "walk": [0, 5, 8], "hurt": [19, 19, 8]}},
};
export const GENTE = {
  velho: {"file": "assets/aventura/gotico/velho.png", "fw": 34, "fh": 44, "pe": 43, "alt": 36, "larg": 23, "n": 7, "fps": 6},
  chapeu: {"file": "assets/aventura/gotico/chapeu.png", "fw": 20, "fh": 47, "pe": 46, "alt": 44, "larg": 15, "n": 3, "fps": 5},
  moca: {"file": "assets/aventura/gotico/moca.png", "fw": 26, "fh": 42, "pe": 41, "alt": 40, "larg": 18, "n": 6, "fps": 6},
  ferreiro: {"file": "assets/aventura/gotico/ferreiro.png", "fw": 30, "fh": 46, "pe": 45, "alt": 42, "larg": 25, "n": 4, "fps": 5},
};
