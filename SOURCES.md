# Où trouver chaque émulateur (vérifié le 29 novembre 2026)

Nebula ne fournit **aucun** jeu, ROM, BIOS ni clé, et ne redistribue aucun
émulateur : il lance ceux que tu installes. Ce fichier te dit **où aller** et
**ce que chaque projet sait vraiment faire**, pour que tu ne perdes pas une
soirée sur un site qui promet la lune.

Le même contenu est dans l'application, écran **Où télécharger** (icône ⬇ dans
la barre de gauche), avec une recherche par nom et l'état de chaque projet.
Chaque fiche dit **ce qu'il faut prendre** et **ce qu'il faut fournir à côté**.
Quand un binaire Windows est publié, le bouton « Télécharger et installer » le
récupère, extrait l'archive et active l'émulateur dans « Mes émulateurs ».

Pour les couches Xbox Series, la règle est la même partout : l'exe se lance
**sans argument**, posé dans le dossier de ton propre dump du jeu.

Règle de lecture : un lien `github.com/...` mène au dépôt ; les binaires sont
dans **Releases** quand il y en a. « Pas de release » veut dire : pas de
téléchargement officiel prêt à l'emploi, il faut compiler soi-même.

---

## Xbox

### Xbox Series X|S — la vérité d'abord

**Il n'existe aucun émulateur public qui lance des jeux Xbox Series X|S sur PC.**
Les pages qui vendent un « Xbox Series X Emulator » sont des arnaques ou des
raccourcis vers des ROMs. Ce qui existe réellement :

| Projet | Ce qu'il fait | Où tourne-t-il | Lien | État vérifié |
|---|---|---|---|---|
| Xenia-Xenon | Joue à des jeux **Xbox 360** directement sur une Xbox Series X\|S en mode développeur (UWP, Direct3D 12) | La console elle-même | `github.com/Dushe22/Xenia-Xenon` | Actif (fork de Xenia Canary UWP) ; pas de release GitHub, paquet à installer en Dev Mode |
| Xenia Canary (port UWP) | Même idée, port UWP de Canary pour Xbox One / Series en Dev Mode | La console | `github.com/xenia-canary/xenia-canary` | Actif |

Autrement dit : sur une Series, on ne lance pas des jeux Series ; on lance des
jeux **Xbox 360** via un port UWP. C'est ce que fait Xenia-Xenon.

### Xbox One (jeux One sur PC)

| Projet | Ce qu'il fait | Lien | État vérifié |
|---|---|---|---|
| WinDurango | Couche de traduction Xbox One → Windows (WinRT Xbox, KernelX, D3D11.X), LGPL-3.0 | `github.com/WinDurango/WinDurango` | Jouables : Sonic Mania, Minecraft Xbox One 1.2.0.0, LIMBO. Démarrent : Forza Horizon 2, Forza Motorsport 5, Peggle 2. Pas de binaire publié (compilation Visual Studio) |
| Azimuth | Couche Xbox One orientée Forza | `almost-there-games.itch.io/azimuth` | Travail en cours, builds itch.io |
| Race One Hub | Couche Xbox One (Forza Motorsport 5) | `github.com/LoZazaMastro/RaceOneHub` | Travail en cours |
| Mezcal | Couche Xbox One (FM5, FM6, Minecraft) | `git.etawen.dev/Mezcal` | Travail en cours |
| XWine1 | Couche Xbox One annoncée (≈6 jeux jouables d'après l'équipe) | `x.com/XWineOne` | **Non publié** : rien à télécharger |
| GenERA, Scorpio Emu | Couches Xbox One | dépôts privés | Non publiés |

### Xbox 360 (sur PC) — le choix concret

| Projet | Pour qui | Lien | Téléchargement |
|---|---|---|---|
| Xenia Canary | Le choix par défaut : releases quasi quotidiennes | `github.com/xenia-canary/xenia-canary` | `xenia_canary_windows.7z` |
| Xenia Edge | Plus expérimental, meilleur rendu Vulkan, Linux/macOS/ARM64 | `github.com/has207/xenia-edge` | `xenia_edge_<date>_windows.zip` (20261128.1 au 29/11/2026) |
| Xenia Canary Netplay | Multijoueur en ligne (Xbox Live émulé / LAN) | `github.com/AdrianCassar/xenia-canary` | `xenia_canary_netplay_windows.zip` (v6.0.0) |
| Xenia (master) | Historique, presque plus mis à jour | `xenia.jp` | `xenia_master.zip` |
| xemu | Xbox d'origine (2001), pas la 360 | `xemu.app` | Oui |

Site officiel unique de Xenia : **xenia.jp** (le site le dit lui-même : tout
autre site qui se présente comme Xenia est un imposteur).

### Les 7 couches « Xbox Series » du catalogue de Nebula (GTA VI)

Ces projets sont des forks de couche de compatibilité, listés dans
`app/src/data/builds.ts` avec leurs mesures publiques. Nebula les cite, ne les
fournit pas :

| Build | Dépôt | Binaire publié ? |
|---|---|---|
| VIctory-NVIDIA | `github.com/trustno1-coder/VIctory-NVIDIA` | Oui (releases) |
| Kelvaroq | `github.com/stellarr-studio/kelvaroq` | Oui (releases) |
| DexNom (AMD) | `github.com/DexNom/VIctory` | Non : dépôt seulement |
| VItoriaBr | `github.com/uiliannn/VItoriaBr` | Non |
| victory-fork | `github.com/fxceless/victory-fork` | Non |
| VIctory (Marvisak) | `github.com/Marvisak/VIctory` | Non |
| XCL | `github.com/xcl-dev/xcl` | Non |

Vérifié le 29/11/2026 : les sept dépôts répondent, mais cinq n'ont aucune
release GitHub — donc rien à installer sans compiler. Seuls deux publient un
binaire : **VIctory-NVIDIA** (un build par jour) et **Kelvaroq** (zip + runtime).

### Dernier build VIctory-NVIDIA : v2026.11.28.01 (28/11, victory.exe 11,1 Mo)

Deux nouveautés qui comptent pour un PC modeste :

- **SERIES S PICTURE** dans le menu F1 : 1920x1080 (DLAA), **1280x720** (le jeu),
  1113x626, 960x540 (le plus rapide). L'image reste en 1080p à l'écran, c'est
  DLSS qui réduit le rendu — donc 720 est le choix « Quality », 540 le « Performance ».
- **Mémoire rendue par défaut** : textures inutilisées libérées, anciens
  allocateurs remplacés, petits tampons mutualisés (`VICTORY_SLOT_EVICT`,
  `VICTORY_ALLOCATOR_TRIM`, `VICTORY_BUDGET_PACK`). C'est ce qui baisse VRAM et RAM :
  ne pas les couper.

À savoir : le build v2026.11.27.8 est **volontairement plus lent** (éclairage et
textures corrigés), le projet le dit lui-même. Et chaque nouveau build redémarre
une fois tout seul au premier lancement (sinon il reste à 14 images/s).

Où suivre les builds : les releases GitHub du dépôt, une par jour. Il n'y a pas
de compte X officiel du projet ; les joueurs y publient leurs réglages (par
exemple @h4nkick, build du 28/11 via VILauncher en preset « Fast », sans DLSS
ni frame generation).

### Petit PC : ce que dit vraiment VIctory pour 8 Go de VRAM

Le projet documente une invocation dédiée (`docs/windows-memory.md`), reprise
dans Nebula par la couche **VIctory-NVIDIA · petit PC (8 Go)** :

```
victory.exe play <ton jeu> --series-s --dlss off --no-framegen-ready --fps 30
```

Résultats publiés par le projet, pas par nous :

| Machine | Ce qui se passe |
|---|---|
| RTX 5070 (bureau) | 26–30 images/s en monde ouvert, 1440p, DLSS Qualité |
| RTX 3060 Ti 8 Go + 32 Go de RAM | menu, puis cinématique d'ouverture **après activation du fichier d'échange** ; image 3D noire ; gameplay non validé |
| RTX 3050 portable 4 Go | ~2,3 images/s, surfaces éclairées délavées |

Autrement dit : sur un PC comme le tien (8 Go de VRAM), attends-toi à voir les
menus, et pas à jouer confortablement. Le fichier d'échange Windows doit être
actif, sinon le jeu est coupé au chargement (événement 2004).

---

## Nintendo

| Console | Projet | Lien | Remarque |
|---|---|---|---|
| Switch | **Eden** | `git.eden-emu.dev/eden-emu/eden` | La suite la plus active de yuzu (vérifié : 200) |
| Switch | Ryujinx | `ryujinx.app` | Le Ryujinx officiel est archivé depuis octobre 2024 ; cette reprise continue |
| Switch | Suyu | `github.com/suyu-emu/suyu` | **Mort** : HTTP 451 (retrait légal, DMCA février 2026), domaine `suyu.dev` disparu |
| Switch | Sudachi | `git.eden-emu.dev/sudachi/sudachi` | **Arrêté** (août 2025) ; le dépôt GitHub d'origine a disparu, il ne reste que cette archive |
| Switch | Citron | `github.com/citron-neo` | **Bloqué** : arrêt en février 2026, dépôt de builds en 451, domaine `citron-emu.org` disparu |
| Switch | yuzu | `yuzu-emu.org` | Arrêté (accord Nintendo, 2024) : ne pas chercher de build « officiel » |
| GameCube / Wii | Dolphin | `dolphin-emu.org` | Référence, très stable |
| Wii U | Cemu | `cemu.info` | Excellent état |
| 3DS | Azahar | `azahar-emu.org` | Successeur de Citra + Lime3DS |
| 3DS | Citra | `citra-emu.org` | Archivé (2024) |
| 3DS | Lime3DS | `lime3ds.github.io` | Fusionné dans Azahar |
| DS | melonDS | `melonds.kuribo64.net` | Le plus précis |
| DS | DeSmuME | `desmume.org` | Historique, compatible |
| N64 | Project64 | `pj64-emu.com` | Simple sous Windows |
| N64 | Mupen64Plus | `mupen64plus.org` | Multiplateforme, ligne de commande |
| N64 | RMG | `github.com/Rosalie241/RMG` | Interface moderne basée Mupen64Plus |
| SNES | Snes9x | `snes9x.com` | Valeur sûre |
| SNES | bsnes | `bsnes.dev` | Précision maximale |
| SNES/NES | Mesen | `mesen.ca` | Meilleure précision NES |
| NES | FCEUX | `fceux.com` | Outils de triche/debug |
| Multi (NES→PS1) | Ares | `ares-emu.net` | Un seul émulateur, plusieurs consoles |

---

## Sony

| Console | Projet | Lien | Remarque |
|---|---|---|---|
| PS1 | DuckStation | `duckstation.org` | Le plus avancé |
| PS1 | ePSXe | `epsxe.com` | Ancien, encore utile pour les vieux plugins |
| PS2 | PCSX2 | `pcsx2.net` | Référence, 99 % du catalogue jouable |
| PS3 | RPCS3 | `rpcs3.net` | Demande un CPU costaud |
| PSP | PPSSPP | `ppsspp.org` | Tourne partout, même sur téléphone |
| PS Vita | Vita3K | `vita3k.org` | En progrès, tous les jeux ne passent pas |

---

## Sega, arcade et le reste

| Console | Projet | Lien |
|---|---|---|
| Saturn | Mednafen | `mednafen.github.io` |
| Saturn | Ymir | `github.com/StrikerX3/Ymir` |
| Saturn | Kronos | `github.com/FCare/Kronos` |
| Dreamcast | Flycast | `flycast.net` |
| Dreamcast | Redream | `redream.io` |
| Mega Drive / Genesis | BlastEm | `retrodev.com/blastem` |
| Mega Drive / Genesis | Kega Fusion | `carpeludum.com/kega-fusion` |
| Arcade | MAME | `mamedev.org` |
| Arcade | FinalBurn Neo | `github.com/finalburnneo/FBNeo` |

## Stores PC (jeux achetés, lancés par Nebula)

Steam `store.steampowered.com` · Epic `store.epicgames.com` · GOG `gog.com` ·
Battle.net `blizzard.com`.

---

## Ce que ça change dans Nebula

- **52 adaptateurs** embarqués (50 + Xenia Edge + Xenia Canary Netplay) :
  chacun sait où chercher l'émulateur, comment le lancer et où lire son journal.
- Dans **Mes émulateurs**, chaque ligne affiche « Page du projet » : c'est le
  lien officiel ci-dessus.
- Si un émulateur est installé ailleurs, **Choisir le dossier…** l'enregistre :
  Nebula lance l'exécutable qu'il a réellement trouvé dans ce dossier, pas un
  nom supposé.
- Le catalogue de builds (`builds.ts`) ne note **que** les couches GTA VI :
  Xenia, Dolphin ou RPCS3 n'y figurent pas parce qu'aucune mesure publique ne
  permet de les noter honnêtement pour ce jeu.
