/**
 * Liens officiels, vérifiés le 29 novembre 2026.
 *
 * Règle : seulement des dépôts ou sites officiels. Aucun jeu, ROM, BIOS ou clé.
 * `status` dit ce qu'on peut réellement télécharger :
 *  - ok          : binaire publié, prêt à installer
 *  - wip         : en travaux, builds publics mais instables
 *  - unpublished : annoncé, rien à télécharger (ne pas chercher ailleurs)
 *  - dead        : arrêté (ne pas prendre de « build officiel » qui traîne)
 *
 * `take` : ce qu'il faut prendre exactement.
 * `need` : ce qu'il faut fournir à côté pour que ça marche.
 * `download` : quand Nebula peut télécharger et extraire tout seul (desktop).
 */

export type SourceStatus = 'ok' | 'wip' | 'unpublished' | 'dead'

export interface SourceDownload {
  /** GitHub slug, `owner/name`. */
  repo: string
  /** Part of the asset name that identifies the right file. */
  pattern: string
  /** Adapter to activate once the archive is extracted. */
  adapterId?: string
}

export interface SourceEntry {
  name: string
  does: string
  href: string
  status: SourceStatus
  note?: string
  take?: string
  need?: string
  /** Concrete, documented advice for small GPUs. */
  lowSpec?: string
  /** Latest published build, when the project ships binaries regularly. */
  build?: string
  download?: SourceDownload
}

export interface SourceGroup {
  id: string
  title: string
  intro: string
  warning?: string
  entries: SourceEntry[]
}

export const SOURCES: SourceGroup[] = [
  {
    id: 'series',
    title: 'Xbox Series X|S',
    intro: 'Ce qui existe vraiment pour la console la plus récente.',
    warning:
      'Aucun émulateur public ne lance des jeux Xbox Series X|S sur PC. Un site qui promet ça se moque de toi. Sur console, en mode développeur, on lance des jeux Xbox 360.',
    entries: [
      {
        name: 'Xenia-Xenon',
        does: 'Jeux Xbox 360 sur Xbox Series X|S en mode développeur (UWP, Direct3D 12).',
        href: 'https://github.com/Dushe22/Xenia-Xenon',
        status: 'wip',
        note: 'S’installe sur la console, pas sur le PC.',
        take: 'Le dépôt, puis un paquet UWP construit depuis ses sources.',
        need: 'Une Xbox Series en mode développeur. Aucun binaire PC ici.',
      },
      {
        name: 'Xenia Canary (port UWP)',
        does: 'Même idée sur Xbox One et Series en mode développeur.',
        href: 'https://github.com/xenia-canary/xenia-canary',
        status: 'wip',
        take: 'Le dossier UWP du dépôt (pas la release Windows).',
        need: 'Une console en mode développeur.',
      },
    ],
  },
  {
    id: 'one',
    title: 'Xbox One',
    intro: 'Les couches de traduction qui font tourner des jeux Xbox One sur PC.',
    entries: [
      {
        name: 'WinDurango',
        does: 'Couche Xbox One → Windows (WinRT Xbox, KernelX, D3D11.X), licence LGPL-3.0.',
        href: 'https://github.com/WinDurango/WinDurango',
        status: 'wip',
        note: 'Jouables : Sonic Mania, Minecraft Xbox One 1.2.0.0, LIMBO. Démarrent : Forza Horizon 2 et 5, Peggle 2.',
        take: 'Le dépôt entier : aucun binaire n’est publié.',
        need: 'Visual Studio 2026 + vcpkg + cmake, et ton propre paquet de jeu Xbox One.',
      },
      {
        name: 'Azimuth',
        does: 'Couche Xbox One orientée Forza (FH2, FH3, FM5, FM6).',
        href: 'https://almost-there-games.itch.io/azimuth',
        status: 'wip',
        take: 'Le build itch.io (archive Windows).',
        need: 'Ton dump du jeu Forza, que tu possèdes.',
      },
      {
        name: 'Race One Hub',
        does: 'Couche Xbox One pour Forza Motorsport 5.',
        href: 'https://github.com/LoZazaMastro/RaceOneHub',
        status: 'wip',
        take: 'Les sources (pas de release).',
        need: 'Compilation maison, et ton dump du jeu.',
      },
      {
        name: 'Mezcal',
        does: 'Couche Xbox One : FM5, FM6, Minecraft.',
        href: 'https://git.etawen.dev/Mezcal/',
        status: 'wip',
        take: 'Les sources du dépôt.',
        need: 'Compilation maison, et ton dump du jeu.',
      },
      {
        name: 'XWine1',
        does: 'Couche Xbox One annoncée par son équipe.',
        href: 'https://x.com/XWineOne',
        status: 'unpublished',
        note: 'Annoncée en 2024, jamais publiée : il n’y a rien à installer.',
        take: 'Rien. Ce qui circule sous ce nom n’est pas officiel.',
        need: '—',
      },
    ],
  },
  {
    id: 'x360',
    title: 'Xbox 360 (sur PC)',
    intro: 'Le seul Xbox qu’on peut vraiment jouer sur un PC aujourd’hui.',
    entries: [
      {
        name: 'Xenia Canary',
        does: 'Le choix par défaut : releases quasi quotidiennes, la meilleure compatibilité.',
        href: 'https://github.com/xenia-canary/xenia-canary',
        status: 'ok',
        take: 'xenia_canary_windows.7z',
        need: 'Tes propres jeux Xbox 360. Rien à copier dans le dossier de Xenia : tu ouvres le jeu depuis l’émulateur.',
        download: { repo: 'xenia-canary/xenia-canary', pattern: 'windows' },
      },
      {
        name: 'Xenia Edge',
        does: 'Plus expérimental : meilleur rendu Vulkan, Linux, macOS, ARM64.',
        href: 'https://github.com/has207/xenia-edge',
        status: 'ok',
        take: 'xenia_edge_<date>_windows.zip (build du 28/11/2026)',
        need: 'Tes jeux Xbox 360. L’archive contient déjà tout le reste.',
        download: { repo: 'has207/xenia-edge', pattern: 'windows', adapterId: 'xenia-edge' },
      },
      {
        name: 'Xenia Canary Netplay',
        does: 'Multijoueur en ligne (Xbox Live émulé ou réseau local).',
        href: 'https://github.com/AdrianCassar/xenia-canary',
        status: 'ok',
        take: 'xenia_canary_netplay_windows.zip (v6.0.0)',
        need: 'Tes jeux Xbox 360. Le réseau passe par un serveur Xenia Web Services.',
        download: { repo: 'AdrianCassar/xenia-canary', pattern: 'windows', adapterId: 'xenia-netplay' },
      },
      {
        name: 'Xenia (master)',
        does: 'La branche historique du projet.',
        href: 'https://xenia.jp',
        status: 'ok',
        take: 'xenia_master.zip depuis xenia.jp',
        need: 'Tes jeux Xbox 360.',
      },
    ],
  },
  {
    id: 'xbox',
    title: 'Xbox (2001)',
    intro: 'La première Xbox, émulée de bas niveau.',
    entries: [
      {
        name: 'xemu',
        does: 'Émulateur Xbox d’origine, la référence.',
        href: 'https://xemu.app',
        status: 'ok',
        take: 'L’installateur Windows de la page de téléchargement.',
        need: 'Ton ISO de jeu, et le BIOS/firmware que tu fournis toi-même.',
      },
    ],
  },
  {
    id: 'layer',
    title: 'Les 7 couches Xbox Series du catalogue Nebula',
    intro:
      'Les projets notés dans l’écran de jeu (GTA VI). Nebula cite leurs mesures publiées, ne les fournit pas.',
    warning:
      'Toutes ces couches se lancent depuis le dossier de TON dump du jeu, sans argument : l’exe à côté de game_scarlett_master.exe, double-clic. Aucune ne contient de jeu.',
    entries: [
      {
        name: 'VIctory-NVIDIA',
        does: 'Couche NVIDIA : DLSS et génération d’images, ~20 images/s mesurées.',
        href: 'https://github.com/trustno1-coder/VIctory-NVIDIA',
        status: 'ok',
        take: 'victory.exe (11,6 Mo), seul fichier de la release.',
        need: 'Ton dump Xbox Series v1.0.2.1 : pose victory.exe dans le dossier qui contient game_scarlett_master.exe, puis double-clic (Windows : « More info » → « Run anyway », le fichier n’est pas signé). Au premier lancement il propose de récupérer DLSS (~70 Mo, NVIDIA) et D3D12 (~22 Mo, Microsoft) à côté de l’exe.',
        lowSpec:
          'GPU 8 Go : deux chemins, tous deux documentés. (1) Le menu F1 dans le jeu : CONSOLE → Series S, puis SERIES S PICTURE → 1280x720 (l’image reste en 1080p à l’écran, c’est DLSS qui réduit le rendu) ; 960x540 pour la vitesse maximale. (2) La ligne de commande : `victory.exe play <ton jeu> --series-s --dlss off --no-framegen-ready --fps 30`, que lance la couche « petit PC » de Nebula. Depuis le build du 28/11, la mémoire est rendue par défaut (textures, allocateurs, petits tampons) : c’est ce qui baisse la VRAM, laisse-le activé. Sur une RTX 3060 Ti 8 Go / 32 Go de RAM, ce profil atteint le menu puis la cinématique d’ouverture après activation du fichier d’échange Windows ; l’image 3D restait noire et le gameplay n’était pas validé. Sans fichier d’échange actif, Windows coupe le jeu au chargement.',
        build: 'v2026.11.28.01 — 28/11, victory.exe 11,1 Mo',
        download: { repo: 'trustno1-coder/VIctory-NVIDIA', pattern: 'victory' },
      },
      {
        name: 'Kelvaroq',
        does: 'Prologue jouable, images et effets manquants.',
        href: 'https://github.com/stellarr-studio/kelvaroq',
        status: 'ok',
        take: 'Kelvaroq-0.2.0-windows-x64.zip (31,9 Mo) : l’exe est native\\kelvaroq-engine.exe, avec un runtime Python à côté.',
        download: { repo: 'stellarr-studio/kelvaroq', pattern: 'windows' },
      },
      {
        name: 'DexNom (AMD)',
        does: 'Meilleure image du lot, très lente (~3 images/s).',
        href: 'https://github.com/DexNom/VIctory',
        status: 'wip',
        note: 'Aucune release GitHub. Radeon d’abord : la voie NVIDIA est donnée pour non testée. Machine de test : RX 7900 XTX 24 Go, 64 Go de RAM.',
        take: 'Les sources : rien à télécharger de tout prêt.',
        need: 'Compiler (Rust + Visual Studio Build Tools), puis poser l’exe dans le dossier du jeu.',
      },
      {
        name: 'VItoriaBr',
        does: 'Va jusqu’à la première mission, rendu cassé.',
        href: 'https://github.com/uiliannn/VItoriaBr',
        status: 'wip',
        note: 'Aucune release GitHub. L’auteur annonce le monde ouvert à 6 images/s sur RTX 5060 Ti (26/11/2026).',
        take: 'Les sources.',
        need: 'Compilation maison, puis l’exe dans le dossier du jeu.',
      },
      {
        name: 'victory-fork',
        does: 'Ray tracing allumé par défaut, ~8 à 15 images/s selon la scène.',
        href: 'https://github.com/fxceless/victory-fork',
        status: 'wip',
        note: 'Actif : reparti de VIctory-NVIDIA le 27/11, avec son propre travail sur le ray tracing. Mesuré par son auteur sur RTX 4070 en 1080p : ~15 images/s, ~8 quand il y a beaucoup d’objets à dessiner ; 25 min sans plantage avec le RT coupé.',
        build: 'commit du 28/11 (aucune release : binaire à compiler)',
        take: 'Les sources, et un compilateur C++.',
        need: 'Compilation maison, puis l’exe dans le dossier du jeu.',
      },
      {
        name: 'VIctory (Marvisak)',
        does: 'Encore instable, ~1 image/s.',
        href: 'https://github.com/Marvisak/VIctory',
        status: 'wip',
        note: 'Aucune release GitHub. Son auteur écrit « pas encore jouable » : le jeu démarre, charge le monde et atteint le prologue, à ~1 image/s.',
        take: 'Les sources.',
        need: 'Compilation maison, puis l’exe dans le dossier du jeu.',
      },
      {
        name: 'XCL',
        does: 'Reste souvent au menu : à essayer en dernier.',
        href: 'https://github.com/xcl-dev/xcl',
        status: 'wip',
        note: 'Aucune release GitHub : construction depuis les sources (Rust, Direct3D 12 SM 6.6).',
        take: 'Les sources.',
        need: 'Compilation maison, puis l’exe dans le dossier du jeu.',
      },
    ],
  },
  {
    id: 'nintendo',
    title: 'Nintendo',
    intro: 'Switch, GameCube/Wii, Wii U, 3DS, DS, N64, SNES/NES.',
    entries: [
      {
        name: 'Eden',
        does: 'Switch : la suite la plus active de yuzu, sur PC, Linux, macOS et Android.',
        href: 'https://git.eden-emu.dev/eden-emu/eden',
        status: 'ok',
        take: 'Le build Windows de la page Releases du dépôt.',
        need: 'Tes propres jeux Switch et tes clés, que tu extrais toi-même de ta console.',
      },
      {
        name: 'Ryujinx',
        does: 'Switch, reprise communautaire après l’archivage du projet d’origine.',
        href: 'https://ryujinx.app',
        status: 'ok',
        note: 'Le Ryujinx officiel est archivé depuis octobre 2024 ; cette reprise continue le travail.',
      },
      {
        name: 'Suyu',
        does: 'Switch, ancien fork de yuzu.',
        href: 'https://github.com/suyu-emu/suyu',
        status: 'dead',
        note: 'Dépôt retiré pour raisons légales (HTTP 451) après la notice DMCA de février 2026. Le domaine suyu.dev ne résout plus.',
        take: 'Rien : le dépôt n’est plus accessible.',
        need: 'Utilise Eden à la place.',
      },
      {
        name: 'Sudachi',
        does: 'Switch, fork de yuzu (arrêté en août 2025).',
        href: 'https://git.eden-emu.dev/sudachi/sudachi',
        status: 'dead',
        note: 'Le dépôt GitHub d’origine a disparu ; seule une archive existe encore, avec le dernier build Windows en .7z.',
        take: 'L’archive du dépôt (v1.0.15) si tu y tiens.',
        need: 'Tes jeux Switch. Aucun correctif à attendre : le projet est arrêté.',
      },
      {
        name: 'Citron',
        does: 'Switch, fork de yuzu.',
        href: 'https://github.com/citron-neo',
        status: 'dead',
        note: 'Le Citron d’origine s’est arrêté en février 2026 ; son dépôt de builds répond 451 (retrait légal). Le domaine citron-emu.org ne résout plus.',
        take: 'Rien de fiable : les builds sont bloqués.',
        need: 'Utilise Eden à la place.',
      },
      {
        name: 'yuzu',
        does: 'Switch : projet arrêté en 2024.',
        href: 'https://yuzu-emu.org',
        status: 'dead',
        note: 'Tout « build officiel » qui circule encore n’en est pas un.',
        take: 'Rien. Le projet est arrêté.',
        need: '—',
      },
      { name: 'Dolphin', does: 'GameCube et Wii, la référence.', href: 'https://dolphin-emu.org', status: 'ok' },
      { name: 'Cemu', does: 'Wii U, très bon état.', href: 'https://cemu.info', status: 'ok' },
      { name: 'Azahar', does: '3DS, successeur de Citra et Lime3DS.', href: 'https://azahar-emu.org', status: 'ok' },
      { name: 'Citra', does: '3DS, archivé en 2024.', href: 'https://citra-emu.org', status: 'dead' },
      { name: 'Lime3DS', does: '3DS, fusionné dans Azahar.', href: 'https://lime3ds.github.io', status: 'dead' },
      { name: 'melonDS', does: 'DS, le plus précis.', href: 'https://melonds.kuribo64.net', status: 'ok' },
      { name: 'DeSmuME', does: 'DS, historique.', href: 'https://desmume.org', status: 'ok' },
      { name: 'Project64', does: 'N64, simple sous Windows.', href: 'https://www.pj64-emu.com', status: 'ok' },
      { name: 'Mupen64Plus', does: 'N64, multiplateforme.', href: 'https://mupen64plus.org', status: 'ok' },
      { name: 'RMG', does: 'N64, interface moderne sur Mupen64Plus.', href: 'https://github.com/Rosalie241/RMG', status: 'ok' },
      { name: 'Snes9x', does: 'Super Nintendo, valeur sûre.', href: 'https://www.snes9x.com', status: 'ok' },
      { name: 'bsnes', does: 'Super Nintendo, précision maximale.', href: 'https://bsnes.dev', status: 'ok' },
      { name: 'Mesen', does: 'NES et SNES, très précis.', href: 'https://www.mesen.ca', status: 'ok' },
      { name: 'FCEUX', does: 'NES, outils de debug.', href: 'https://fceux.com', status: 'ok' },
      { name: 'ares', does: 'Plusieurs consoles, de la NES à la PS1.', href: 'https://ares-emu.net', status: 'ok' },
    ],
  },
  {
    id: 'sony',
    title: 'Sony',
    intro: 'PS1, PS2, PS3, PSP, PS Vita.',
    entries: [
      { name: 'DuckStation', does: 'PS1, le plus avancé.', href: 'https://www.duckstation.org', status: 'ok' },
      { name: 'ePSXe', does: 'PS1, ancien mais encore utile.', href: 'https://www.epsxe.com', status: 'ok' },
      { name: 'PCSX2', does: 'PS2, la référence.', href: 'https://pcsx2.net', status: 'ok' },
      { name: 'RPCS3', does: 'PS3, demande un CPU costaud.', href: 'https://rpcs3.net', status: 'ok' },
      { name: 'PPSSPP', does: 'PSP, tourne partout.', href: 'https://www.ppsspp.org', status: 'ok' },
      { name: 'Vita3K', does: 'PS Vita, en progrès.', href: 'https://vita3k.org', status: 'wip' },
    ],
  },
  {
    id: 'sega',
    title: 'Sega et arcade',
    intro: 'Saturn, Dreamcast, Mega Drive, bornes d’arcade.',
    entries: [
      { name: 'Mednafen', does: 'Saturn et autres, en ligne de commande.', href: 'https://mednafen.github.io', status: 'ok' },
      { name: 'Ymir', does: 'Saturn, interface moderne.', href: 'https://github.com/StrikerX3/Ymir', status: 'ok' },
      { name: 'Kronos', does: 'Saturn, fork de Yabause.', href: 'https://github.com/FCare/Kronos', status: 'ok' },
      { name: 'Flycast', does: 'Dreamcast et Naomi.', href: 'https://flycast.net', status: 'ok' },
      { name: 'Redream', does: 'Dreamcast, simple et rapide.', href: 'https://redream.io', status: 'ok' },
      { name: 'BlastEm', does: 'Mega Drive, précision.', href: 'https://www.retrodev.com/blastem', status: 'ok' },
      { name: 'Kega Fusion', does: 'Mega Drive et Master System.', href: 'https://www.carpeludum.com/kega-fusion', status: 'ok' },
      { name: 'MAME', does: 'Arcade, le catalogue le plus large.', href: 'https://www.mamedev.org', status: 'ok' },
      { name: 'FinalBurn Neo', does: 'Arcade, plus léger que MAME.', href: 'https://github.com/finalburnneo/FBNeo', status: 'ok' },
    ],
  },
  {
    id: 'stores',
    title: 'Boutiques PC',
    intro: 'Des jeux achetés légalement, que Nebula lance comme les autres.',
    entries: [
      { name: 'Steam', does: 'La plus grosse boutique PC.', href: 'https://store.steampowered.com', status: 'ok' },
      { name: 'Epic Games', does: 'Boutique Epic.', href: 'https://store.epicgames.com', status: 'ok' },
      { name: 'GOG Galaxy', does: 'Jeux sans DRM.', href: 'https://www.gog.com/galaxy', status: 'ok' },
      { name: 'Battle.net', does: 'Blizzard.', href: 'https://www.blizzard.com', status: 'ok' },
    ],
  },
]

export const STATUS_LABEL: Record<SourceStatus, string> = {
  ok: 'Téléchargement officiel',
  wip: 'En travaux',
  unpublished: 'Pas encore publié',
  dead: 'Arrêté',
}

export const DEFAULT_TAKE = 'Le fichier proposé dans la page Releases.'
export const DEFAULT_NEED =
  'Ton propre jeu (et un BIOS si ta console en a besoin) : rien du jeu n’est à copier dans l’émulateur.'
