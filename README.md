# Nebula Launcher

> **Nom de code :** Nebula (renommable).  
> **But :** un launcher unique, façon RomStation, pour tous les émulateurs et couches de compatibilité (Xbox, Switch, PlayStation, Nintendo, Sega, arcade…), avec une bibliothèque par console et des profils de réglages par jeu — sans jamais fournir de jeux.

## Contenu de ce dossier

| Chemin | Rôle |
|---|---|
| `MASTER_PROMPT.md` | Prompt maître historique (vision, architecture, roadmap). |
| `DESIGN.md` | Spécification de design : vision, tokens, layout, écrans, composants. |
| `ADAPTERS.md` | Format JSON des adaptateurs (comment brancher un émulateur). |
| `BUILDS.md` | Catalogue des builds Xbox Series et modèle de recommandation. |
| `prototype/index.html` | Prototype cliquable historique (HTML/CSS/JS). |
| `app/` | **Application réelle** : Tauri 2 + React 19 + TypeScript + Vite. |

## Lancer l'application

```powershell
cd app
pnpm install
pnpm app        # fenêtre desktop Tauri (recommandé)
# ou
pnpm dev        # aperçu web sur http://localhost:5173
```

Vérifier le modèle de recommandation et les tests backend :

```powershell
cd app
pnpm check:model                      # modèle de choix des builds (Node 24)
cd src-tauri; cargo test --lib        # backend Rust
```

Build de production :

```powershell
cd app
pnpm build          # frontend seul (dist/)
pnpm app:build      # installeur Windows (NSIS + MSI) via Tauri
```

## Architecture

```
app/
├─ scripts/
│  └─ generate-adapters.mjs   # catalogue -> JSON adaptateurs + runners TS
├─ src/                       # UI React
│  ├─ App.tsx                 # état global, navigation, lancement
│  ├─ components/             # Rail, Library, Hero, Rows, DetailPanel, Views
│  ├─ data/games.ts           # jeux de démonstration + hardware
│  ├─ data/runners.generated.ts
│  ├─ lib/tauri.ts            # détection runtime + health-check IPC
│  └─ lib/adapters.ts         # appels IPC adaptateurs
└─ src-tauri/                 # backend Rust
   ├─ src/lib.rs              # builder Tauri + commandes
   ├─ src/adapters.rs         # découverte, détection, lancement, logs
   └─ adapters/*.json         # 50 descripteurs de runners (bundlés)
```

### Commandes IPC disponibles

| Commande | Description |
|---|---|
| `nebula_health` | Version/plateforme du backend (badge « Desktop »). |
| `list_adapters` | Liste les adaptateurs et indique lesquels sont installés. |
| `launch_game` | Lance un runner détecté, avec profil optionnel, sans shell. |
| `read_adapter_log` | Renvoie les N dernières lignes du log d'un runner. |
| `list_profiles` / `save_profile` | Profils par jeu persistés en SQLite (`profiles`). |
| `detect_hardware` | GPU, VRAM, CPU, RAM, OS, pilote, fichier d'échange et HAGS lus sur la machine. |
| `add_runner_path` / `remove_runner_path` | Active un émulateur installé hors des chemins connus, en enregistrant son dossier. |
| `list_library_roots` / `add_library_root` / `remove_library_root` | Dossiers de jeux indexés, par plateforme. |
| `scan_library` / `list_library_games` | Scan récursif des dossiers et lecture de la bibliothèque SQLite. |

### Ajouter / régénérer les adaptateurs

Le catalogue complet est dans `app/scripts/generate-adapters.mjs` :

```powershell
cd app
node scripts/generate-adapters.mjs
```

Cela réécrit `src-tauri/adapters/*.json` **et** `src/data/runners.generated.ts`.

## Règles non négociables

- **Aucun jeu, ROM, BIOS, clé ou firmware** dans le dépôt. L'utilisateur fournit ses propres fichiers.
- **Aucun téléchargement de jeux ni contournement de DRM.** Nebula gère les émulateurs, pas le contenu.
- Le launcher **lance** des émulateurs existants, il ne les réimplémente pas.
- Si du code GPL (XSEmu, VIctory, XCL…) est réutilisé, la licence GPL-3.0 et l'attribution doivent être respectées. Par défaut, on **intègre par processus/adapter**, pas par copie de code.

## État actuel

- [x] Vision et prompt maître
- [x] Design system et wireframes
- [x] Prototype UI
- [x] Application Tauri 2 + React 19 + TypeScript
- [x] Navigation complète (bibliothèque, runners, diagnostics, paramètres)
- [x] 53 adaptateurs (Xbox : Series VIctory-NVIDIA, sa variante « petit PC 8 Go » avec les options documentées, DexNom, Kelvaroq, victory-fork, VItoriaBr, VIctory Marvisak, XCL, XSEmu, Xenia, Xenia Canary, Xenia Edge, Xenia Canary Netplay, xemu ; Switch, PS1/2/3, PSP, Vita, GC/Wii/Wii U, 3DS/DS, N64, SNES/NES, Mega Drive, Saturn, Dreamcast, arcade, stores PC)
- [x] Détection des installs + lancement + lecture de logs
- [x] Scan de bibliothèque + SQLite (dossiers par plateforme, titres nettoyés, purge des fichiers disparus)
- [x] Vue « Systèmes » par console
- [x] Profils et favoris persistés en SQLite (repli `localStorage` en aperçu web)
- [x] Presets par jeu « Sûr / Équilibré / Maximum / PC faible » avec annulation
- [x] Détection matérielle réelle (PowerShell/CIM + `nvidia-smi`) et profil recommandé
- [x] Import d'un dossier d'émulateur pour l'activer (runners hors chemins connus)
- [x] Optimisation en un clic de tous les jeux selon la machine
- [x] Mode jeu plein écran (trois choix simples : Plus fluide / Équilibré / Plus beau)
- [x] Vocabulaire sans jargon (émulateur, mémoire graphique, images par seconde)
- [x] Écran de session persistant (Rust) : un seul jeu à la fois, arrêt propre, code de sortie
- [x] Écran « Où télécharger » : 58 projets officiels, recherche, état réel de chaque lien (téléchargeable / en travaux / non publié / arrêté)
- [x] Téléchargement depuis l’app : release Windows récupérée, archive ZIP extraite, émulateur activé automatiquement
- [x] Profil « petit PC (8 Go) » pour VIctory-NVIDIA : commande officielle `play --series-s --dlss off --no-framegen-ready --fps 30`
- [x] Écran « Ce qui n’est pas encore prêt » : état réel de chaque promesse, sans date inventée
- [x] Détection élargie des émulateurs (dossiers Emulators / Tools des disques C:, D:, E:)
- [x] Catalogue de 7 builds Xbox Series (VIctory-NVIDIA, DexNom, Kelvaroq, victory-fork, VItoriaBr, VIctory, XCL) avec sources publiques
- [x] Modèle de recommandation explicable (5 features pondérées, 7 tests) + « Utiliser ce build »
- [x] Entrée GTA VI prête à pointer vers ton fichier
- [x] Accueil façon console (bannière plein écran, étagère horizontale, navigation ←/→, Entrée, R, F)
- [x] Écran de session en jeu (chrono réel, statut lu côté Rust, « Arrêter le jeu »)
- [ ] Packaging Windows signé

## Lancer un jeu

1. Choisis un jeu dans l'étagère de l'accueil (`←` / `→` puis `Entrée`).
2. L'écran de jeu montre l'émulateur détecté, le build conseillé et trois
   réglages simples (Plus fluide / Équilibré / Plus beau).
3. « Lancer le jeu » démarre l'émulateur dans sa propre fenêtre ; Nebula passe
   sur un écran « En cours » avec la durée, et laisse un bouton flottant
   « En jeu » pour y revenir. Un seul jeu tourne à la fois, comme sur console.

Dans l'aperçu web (navigateur), aucun jeu ne se lance : l'écran de session est
étiqueté « aperçu » et se contente de compter le temps.

## Où trouver les émulateurs

`SOURCES.md` liste, console par console, les projets officiels avec leur lien et
ce qu'ils savent réellement faire — y compris la vérité sur Xbox : aucun
émulateur public ne lance des jeux Xbox Series X|S, et sur console en mode
développeur c'est Xenia-Xenon qui fait tourner des jeux Xbox 360.

Décisions techniques et alternatives écartées : `DECISIONS.md`.

Voir `MASTER_PROMPT.md` §12 (roadmap) pour la suite.
