# Adaptateurs Nebula

Un **adaptateur** est un petit fichier JSON qui explique à Nebula comment trouver et lancer un émulateur ou une couche de compatibilité déjà installé par l'utilisateur. Nebula ne fournit ni jeu, ni ROM, ni BIOS, ni clé.

## Où les placer

| Emplacement | Usage |
|---|---|
| `app/src-tauri/adapters/*.json` | Adaptateurs **bundlés** (livrés avec l'app, en lecture seule). |
| `%APPDATA%/app.nebula.launcher/adapters/*.json` | Adaptateurs **utilisateur** (priorité plus basse que les bundlés). |

Un adaptateur bundlé ne peut pas être écrasé par un adaptateur utilisateur de même `id`.

## Schéma

```jsonc
{
  "id": "xbox-victory",              // identifiant unique, stable
  "name": "VIctory-NVIDIA",          // nom affiché
  "platform": "Xbox Series",
  "kind": "compatibility",           // "compatibility" | "emulator" | "store"
  "homepage": "https://…",           // optionnel

  "detect": {
    // Chemins testés dans l'ordre. Variables %VAR% et ~/ acceptées.
    "paths": ["%LOCALAPPDATA%\\victory"],
    // Noms d'exécutables recherchés dans chaque dossier.
    "executables": ["victory.exe"]
  },

  "launch": {
    "executable": "victory.exe",     // fallback si detect.executables est vide
    "args": ["--game", "{game_path}", "--profile", "{profile}"],
    "working_dir": "{install_dir}",
    "env": { "VICTORY_ADAPTER": "nvidia" }
  },

  // Profils optionnels, sélectionnables depuis l'UI.
  "profiles": {
    "series-s": {
      "label": "Series S · 8 Go VRAM",
      "args": ["--series", "s"],
      "env": { "VICTORY_SERIES": "S" }
    }
  },

  "log": {
    "file": "victory.log",           // relatif au dossier d'installation, ou absolu
    "tail": 200                      // nombre de lignes renvoyées par défaut
  }
}
```

## Placeholders

| Placeholder | Remplacé par |
|---|---|
| `{game_path}` | Chemin du jeu fourni par l'appel IPC (peut être vide). |
| `{profile}` | Identifiant du profil sélectionné (peut être vide). |
| `{install_dir}` | Dossier où l'exécutable a été trouvé. |

Après substitution, les arguments vides sont retirés (un `{game_path}` non fourni ne casse pas la ligne de commande).

## Sécurité

- L'exécutable doit exister **dans un dossier déclaré** par `detect.paths` ; aucun chemin arbitraire n'est lancé.
- Le processus est démarré **sans shell** (`Command::new`, pas de `cmd /c`), donc pas d'injection de commande.
- `stdin`/`stdout`/`stderr` sont détachés : le runner vit sa vie, Nebula ne bloque pas.
- Aucun adaptateur ne peut télécharger de contenu à la place de l'utilisateur.

## Ajouter un émulateur

1. Crée `app/src-tauri/adapters/mon-runner.json`.
2. Renseigne `detect.paths` (dossier d'install typique) et `detect.executables`.
3. Ajoute les arguments attendus par le runner dans `launch.args`.
4. Relance l'app, ouvre **Runners**, clique **Détecter**.
5. Si le runner est trouvé, **Lancer** démarre le processus et **Logs** lit les dernières lignes.

Adaptateurs prévus : RPCS3, Ryujinx, PCSX2, Dolphin, XSEmu Core.
