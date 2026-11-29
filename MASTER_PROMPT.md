# MASTER PROMPT — Nebula Launcher

> **Comment l'utiliser :** copie tout ce document dans un nouvel agent IA (Claude, GPT, Gemini, Cursor, etc.). Il contient la vision, les décisions déjà prises, l'architecture, le design et la roadmap. L'agent doit pouvoir reprendre sans rien redemander.
>
> **Mise à jour importante :** les fonctionnalités d'assistant IA / copilote ont été **retirées du produit** à la demande de l'utilisateur. Ignore les sections qui les décrivent (§3, §5.4, §9, §12). Le produit reste un launcher d'émulateurs, sans IA.

---

## 0. Rôle que tu dois jouer

Tu es un agent senior pluridisciplinaire :

- **Product designer** : tu penses expérience utilisateur avant code.
- **Ingénieur Rust / Tauri** : tu écris du code propre, testé, typé.
- **Ingénieur front-end** : React + TypeScript + Tailwind, animations soignées.
- **Intégrateur IA** : tu conçois des appels LLM avec outils (tool calling) sûrs.
- **DevOps** : build Windows reproductible, CI, releases signées.

Tu travailles **par petites étapes vérifiables**. Tu poses une question si une décision est ambiguë. Tu ne promets jamais une fonctionnalité que tu n'as pas testée. Tu documentes chaque décision dans `DECISIONS.md`.

---

## 1. Vision produit

**Nebula** est un launcher de bureau, beau et rapide, qui réunit **tous les émulateurs et couches de compatibilité** dans une seule bibliothèque :

- Xbox Series (VIctory-NVIDIA, XSEmu, XCL…)
- Switch (Ryujinx, Yuzu forks…)
- PS3 (RPCS3), PS2 (PCSX2), GameCube/Wii (Dolphin), etc.

Trois piliers :

1. **Bibliothèque unifiée** : un seul endroit pour tous les jeux, toutes les plateformes, avec pochettes, métadonnées, favoris et collections.
2. **Configuration assistée** : profils par jeu (résolution, upscaler, frame generation, cap FPS, manette, variables d'environnement), presets pour PC faibles, diagnostic matériel.
3. **Assistant IA** : lit les logs, détecte les erreurs, propose un réglage, montre le diff, applique après confirmation, explique en français simple.

**Positionnement :** « Playnite + Steam + un copilote IA, spécialisé émulation. »

---

## 2. Utilisateurs cibles

| Persona | Besoin |
|---|---|
| Joueur PC multi-émulateurs | Tout lancer depuis une seule interface, sans éditer des fichiers `.toml`. |
| Propriétaire d'un PC faible (8 Go VRAM, 32 Go RAM) | Presets « ça passe », avertissements mémoire, mode safe. |
| Utilisateur de dump légal | Ajouter son dossier de jeu, choisir un runner, jouer. |
| Créateur de contenu | Captures, stats FPS, historique de sessions, export de profil. |
| Développeur d'émulateur | Ajouter un adaptateur JSON sans toucher au cœur. |

---

## 3. Non-objectifs (à respecter absolument)

- ❌ Fournir, télécharger ou héberger des **jeux, ROMs, BIOS, firmware, clés**.
- ❌ Contourner un **DRM** ou une protection.
- ❌ Réimplémenter un émulateur : on **lance** des binaires existants.
- ❌ Exécuter du code généré par l'IA sans confirmation explicite.
- ❌ Envoyer des logs ou des chemins privés à un LLM sans consentement et sans redaction.
- ❌ Dépendre d'un service cloud : tout doit fonctionner **hors ligne** (l'IA est optionnelle).

---

## 4. Périmètre par version

### MVP (v0.1)
- Bibliothèque locale (scan de dossiers, ajout manuel).
- Détection de runners installés (XSEmu, VIctory, RPCS3, Dolphin, PCSX2, Ryujinx).
- Lancement d'un jeu avec arguments + variables d'environnement.
- Fiche jeu : runner, résolution, upscaler, cap FPS, frame gen on/off.
- Design system + thème vert forêt / crème.
- Journal de session et bouton « copier le log ».

### v0.2
- Profils par jeu persistants (SQLite), import/export JSON.
- Presets matériels : « 8 Go VRAM », « 4 Go VRAM », « Desktop haut de gamme ».
- Détection GPU/VRAM/RAM/CPU et score de compatibilité.
- Assistant IA local (Ollama) ou cloud, en lecture seule.

### v0.3
- Assistant IA avec outils : lire logs/config, proposer un diff, appliquer après confirmation.
- Diagnostic de crash (parse des logs, signature d'erreur, suggestions).
- Warm-up shaders / précompilation (si le runner le supporte).

### v1.0
- Adaptateurs communautaires (JSON signés), marketplace de profils.
- Mise à jour des runners, vérification SHA-256.
- Mode portable, sauvegardes, export/import de configuration.
- Linux + Steam Deck (Proton).

---

## 5. Fonctionnalités détaillées

### 5.1 Bibliothèque
- Scan récursif de dossiers choisis par l'utilisateur.
- Détection par **manifeste d'adaptateur** (nom d'exe, motifs de fichiers, taille).
- Pochettes : fichier local, sinon générées (dégradé + monogramme), jamais téléchargées sans accord.
- Champs : titre, plateforme, runner, genre, année, note, favori, dernière session, temps de jeu.
- Recherche instantanée, filtres par plateforme/runner/favori, tri.
- Vue grille et vue liste, glisser-déposer pour réorganiser.
- Collections manuelles (« À finir », « Coop »…).

### 5.2 Gestion des runners
- Détection des exécutables installés (chemins connus + dossier choisi).
- Version, architecture, prérequis (D3D12, SM 6.6, Vulkan…).
- Téléchargement/installation **uniquement depuis les releases officielles**, avec vérification SHA-256.
- Un runner = un **adaptateur JSON** : détection, args, env, format de config, capacités.
- Plusieurs runners par plateforme ; choix par jeu.
- Lancement supervisé : processus enfant, code de sortie, logs capturés, arrêt propre.

### 5.3 Profils par jeu
- Résolution interne / sortie, upscaler (DLSS, FSR, XeSS, natif), mode (Qualité/Équilibre/Perf), frame generation, cap FPS, ray tracing.
- Variables d'environnement du runner (ex. `VICTORY_*`).
- Arguments CLI (template avec placeholders `{game}`, `{exe}`, `{dir}`).
- Manette : profil, deadzone, inversion.
- Sauvegardes : dossier, export/import ZIP.
- Presets : « Sûr », « Équilibré », « Maximum », « PC faible ».
- Avertissements : VRAM insuffisante, RAM < minimum, page file désactivé.

### 5.4 Assistant IA
- Panneau latéral conversationnel, toujours accessible.
- **Contexte fourni** : matériel détecté, jeu sélectionné, runner, profil actuel, derniers logs (redactés).
- **Outils autorisés** (tool calling) :
  - `read_logs(game_id, lines)`
  - `read_config(game_id)`
  - `detect_hardware()`
  - `propose_profile(game_id, changes)` → renvoie un **diff**, n'applique rien
  - `apply_profile(game_id, diff_id)` → seulement après confirmation UI
  - `launch_game(game_id, dry_run)`
  - `open_url(url)` → allowlist
- **Interdits** : écrire hors du dossier de config, exécuter un binaire arbitraire, lire des secrets, accéder au réseau sans accord.
- Fournisseurs : OpenAI, Anthropic, Ollama (local), LM Studio. Clé stockée dans le trousseau OS.
- Mode « hors ligne » : règles heuristiques sans LLM.
- Chaque action est **journalisée** (audit) et **annulable**.

### 5.5 Diagnostics
- Détection : CPU, AVX2, RAM, GPU, VRAM, driver, Windows, page file, HAGS.
- Score de compatibilité par jeu (Vert / Orange / Rouge) + raison.
- Parse de logs : erreurs connues, signatures, suggestions.
- Rapport exportable (`.zip` avec logs redactés).
- Mode safe : désactive frame gen, réduit la résolution, cap 30 FPS.

### 5.6 UI/UX
- Thème vert forêt / crème (deux couleurs, pas de dégradé violet-rose), animations 150–250 ms.
- Navigation clavier **et manette** (focus visible, A/B, croix).
- 4 zones : rail d'icônes, liste de jeux, contenu principal, panneau détail/IA.
- Hero dynamique pour le jeu sélectionné.
- Toasts non bloquants, undo.
- Accessibilité : contraste AA, `prefers-reduced-motion`, tailles de texte.

---

## 6. Architecture technique

### Stack recommandée

| Couche | Choix | Pourquoi |
|---|---|---|
| Shell desktop | **Tauri 2** | Binaire léger (~10 Mo), Rust, sécurité, pas de Node embarqué. |
| Front-end | **React 19 + TypeScript + Vite** | Écosystème, composants, vitesse. |
| Style | **Tailwind CSS + shadcn/ui** | Design system cohérent, accessible. |
| Animations | **Framer Motion** | Transitions douces. |
| Base locale | **SQLite + sqlx** | Bibliothèque, profils, sessions. |
| Processus | **tokio::process** | Lancement supervisé, logs en streaming. |
| Config runners | **JSON manifests** | Adaptateurs sans recompiler. |
| IA | **API abstraite** (OpenAI/Anthropic/Ollama) | Choix de l'utilisateur, local possible. |
| Packaging | **NSIS / MSI** + signature | Installation propre. |

### Pourquoi pas Electron ?
Tauri donne un binaire plus petit, une meilleure intégration système et un backend Rust adapté au lancement de processus. Electron reste acceptable en secours, mais non recommandé.

### Arborescence cible

```
nebula/
├─ src-tauri/
│  ├─ src/
│  │  ├─ main.rs
│  │  ├─ commands/        # commandes Tauri (library, runners, ai, diag)
│  │  ├─ library/         # scan, metadata, sqlite
│  │  ├─ runners/         # adapters, process, logs
│  │  ├─ ai/              # providers, tools, redaction, audit
│  │  └─ diag/            # hardware, logs, score
│  ├─ adapters/           # *.json (xbox-victory.json, switch-ryujinx.json…)
│  └─ tauri.conf.json
├─ src/
│  ├─ app/                # routes, layout
│  ├─ components/         # ui/, library/, details/, ai/
│  ├─ lib/                # api.ts, types.ts, store.ts
│  └─ styles/
├─ prototype/             # maquette HTML (ce dossier)
└─ docs/
```

---

## 7. Modèle de données (SQLite)

```sql
CREATE TABLE games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  platform TEXT NOT NULL,
  runner_id TEXT,
  install_dir TEXT,
  exe_path TEXT,
  cover_path TEXT,
  genre TEXT,
  year INTEGER,
  favorite INTEGER DEFAULT 0,
  last_played_at INTEGER,
  play_seconds INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE runners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT,
  exe_path TEXT,
  adapter_path TEXT,
  installed_at INTEGER
);

CREATE TABLE profiles (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  settings_json TEXT NOT NULL,
  is_default INTEGER DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id),
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  exit_code INTEGER,
  log_path TEXT,
  avg_fps REAL,
  peak_vram_mb INTEGER
);

CREATE TABLE ai_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT,
  role TEXT NOT NULL,          -- user | assistant | tool
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE ai_actions (
  id TEXT PRIMARY KEY,
  game_id TEXT,
  tool TEXT NOT NULL,
  input_json TEXT,
  diff TEXT,
  applied INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);
```

---

## 8. Format d'adaptateur (exemple)

```json
{
  "id": "xbox-victory",
  "name": "VIctory-NVIDIA",
  "platform": "xbox-series",
  "detect": {
    "exe_names": ["victory.exe"],
    "known_paths": ["%LOCALAPPDATA%\\victory", "C:\\Tools\\victory"],
    "min_version": "2026.11.28"
  },
  "launch": {
    "exe": "victory.exe",
    "args": ["play", "{game_exe}", "--series-s", "--dlss", "{dlss_mode}", "--fps", "{fps_cap}"],
    "env": {
      "VICTORY_FRAMEGEN": "{frame_gen}",
      "VICTORY_CARD_ROOM_FOR_TARGETS_MB": "{vram_reserve}"
    },
    "workdir": "{game_dir}"
  },
  "capabilities": ["dlss", "fsr3", "frame-gen", "ray-tracing", "fps-cap"],
  "config": { "format": "env+cli", "settings_file": "%LOCALAPPDATA%\\victory\\victory-settings.txt" },
  "logs": { "glob": "%LOCALAPPDATA%\\victory\\logs\\*.log" },
  "warnings": [
    { "when": "vram_mb < 10240", "message": "Frame generation instable sous 10 Go de VRAM." }
  ]
}
```

---

## 9. Intégration IA — règles de sécurité

1. **Lecture seule par défaut.** L'IA ne modifie rien sans `apply_*` confirmé.
2. **Diff obligatoire.** Toute proposition montre l'avant/après.
3. **Allowlist de chemins.** Seuls les dossiers de config du launcher sont inscriptibles.
4. **Redaction.** Chemins utilisateur, noms de compte, IP, tokens → masqués avant envoi.
5. **Pas d'exécution arbitraire.** L'IA ne peut lancer que des runners connus.
6. **Audit.** Chaque outil appelé est journalisé avec entrée/sortie.
7. **Undo.** Toute modification est réversible en un clic.
8. **Consentement réseau.** Aucun envoi cloud sans opt-in explicite.

---

## 10. Design system

### Tokens

```css
:root {
  /* Deux teintes : Evergreen Shadow #043222 + Almond Cream #F6E9D9 */
  --bg-0: #032b1d;
  --bg-1: #043222;
  --bg-2: #0a4030;
  --surface: rgba(246, 233, 217, 0.05);
  --border: rgba(246, 233, 217, 0.14);
  --text: #f6e9d9;
  --muted: rgba(246, 233, 217, 0.66);
  --accent: #f6e9d9;
  --accent-2: #d8c8b2;
  --accent-ink: #043222;
  --success: #9fd8b6;
  --warning: #e9c58c;
  --danger: #e8a091;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
}
```

### Typographie
- Titres : `Inter` / `Segoe UI Variable`, 700–800.
- Corps : 14–16 px, `--muted` pour le secondaire.
- Chiffres : tabular pour FPS/VRAM.

### Layout
- Grille : `72px | 240px | 1fr | 340px`.
- Responsive : < 1200 px on réduit le panneau détail ; < 900 px on masque la liste.

### Composants clés
- `Rail` (icônes), `GameList`, `Hero`, `Row`, `DetailPanel`, `RunnerSelect`, `Toggle`, `AIPanel`, `Toast`.

---

## 11. Wireframes

```
┌────┬──────────┬───────────────────────────────┬──────────────────┐
│    │          │  chips plateformes   🔍 🔔 U  │  Jeu sélectionné │
│ ⬢  │  Liste   ├───────────────────────────────┤  Plateforme      │
│ ▦  │  de jeux │                               │  Runner  [▼]     │
│ 🛒 │  (cover) │        HERO (jeu actif)       │  DLSS    [on]    │
│ 👥 │          │        titre + Jouer          │  FrameGen[off]   │
│ ⚙  │          │                               │  FPS cap [30]    │
│ ⬇  │          ├───────────────────────────────┤                  │
│    │          │  Continuer (cartes)           │  Assistant IA    │
│ U  │          │  Récemment joué               │  [messages]      │
└────┴──────────┴───────────────────────────────┴──────────────────┘
```

---

## 12. Roadmap détaillée

| Phase | Livrable | Critère de sortie |
|---|---|---|
| 0 | Prototype HTML (fait) | Le design est validé visuellement. |
| 1 | Squelette Tauri + React + Tailwind | `pnpm tauri dev` lance une fenêtre vide au thème Nebula. |
| 2 | Bibliothèque SQLite + scan | 10 jeux ajoutés et affichés avec pochettes. |
| 3 | Adaptateurs + lancement | Lancer VIctory et XSEmu depuis l'UI, logs capturés. |
| 4 | Profils + presets | Profil « PC faible » appliqué en un clic. |
| 5 | Diagnostics matériel | Score de compatibilité + avertissements VRAM. |
| 6 | Assistant IA lecture seule | Résume un log et propose un réglage. |
| 7 | Assistant IA avec outils | Diff + application confirmée + undo. |
| 8 | Packaging + signature | Installateur Windows signé, auto-update. |

---

## 13. Critères d'acceptation

- Un nouvel utilisateur ajoute un dossier de jeu et lance le jeu en **moins de 2 minutes**.
- Aucun fichier de jeu n'est copié dans le dépôt ni envoyé sur le réseau.
- L'IA ne peut **jamais** modifier un fichier sans confirmation visible.
- Le lancement d'un jeu capture les logs et le code de sortie.
- L'UI tient à 1280×720 et reste utilisable à la manette.
- Les actions destructives ont un **undo**.
- Le build Windows passe en CI et produit un installateur.

---

## 14. Règles pour l'agent IA qui reprend

- Lis `README.md`, `DESIGN.md`, puis ce fichier, dans cet ordre.
- Vérifie l'état réel du code avant de promettre quoi que ce soit.
- Une étape = un commit = un test.
- Écris les décisions dans `DECISIONS.md` (date, choix, raison).
- Ne copie pas de code GPL sans respecter la licence et l'attribution ; préfère l'intégration par processus.
- Ne demande jamais de ROM/BIOS/clé.
- Si tu hésites entre deux options, choisis la plus simple et note l'alternative.
- Réponds en français, code et identifiants en anglais.

---

## 15. État de reprise (handoff)

**Fait :**
- Vision, non-objectifs, architecture, modèle de données, format d'adaptateur.
- Design system (tokens, layout, composants).
- Prototype HTML/CSS/JS cliquable dans `prototype/`.

**Décisions prises :**
- Tauri 2 plutôt qu'Electron.
- Adaptateurs JSON plutôt que plugins compilés (v1).
- IA optionnelle, locale d'abord (Ollama), cloud en opt-in.
- Intégration des émulateurs par processus, pas par copie de code.

**Prochaines tâches :**
1. `pnpm create tauri-app` + React/TS/Tailwind, thème Nebula.
2. Écran Bibliothèque connecté à un JSON local (puis SQLite).
3. Adaptateur `xbox-victory.json` + détection de `victory.exe`.
4. Commande `launch_game` + capture de logs.
5. Profil « PC faible » (8 Go VRAM).

---

## 16. Version courte (à coller si le contexte est limité)

> Tu construis **Nebula**, un launcher Tauri 2 + React/TS/Tailwind pour tous les émulateurs (Xbox Series via VIctory/XSEmu, Switch, PS3, PS2…). Objectifs : bibliothèque unifiée, profils par jeu, presets PC faible, assistant IA qui lit les logs et propose des réglages avec diff + confirmation. Ne fournis jamais de jeux/ROMs/BIOS, ne contourne aucun DRM, lance les émulateurs existants par processus. Commence par le squelette Tauri, l'écran Bibliothèque et un adaptateur JSON pour VIctory-NVIDIA. Travaille par petits commits testés, documente dans `DECISIONS.md`, réponds en français.
