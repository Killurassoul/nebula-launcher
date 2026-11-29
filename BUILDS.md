# Builds Xbox Series et recommandation

Nebula ne fournit **aucun jeu, ROM, BIOS ni firmware**. Un « build » ici est une
couche de compatibilité open source, lancée comme un processus externe, que
l'utilisateur installe lui-même. Le launcher se contente de choisir celle qui a
le plus de chances de tourner sur sa machine.

## Catalogue

Source unique : `app/src/data/builds.ts`. Une entrée par projet public.

| Build | Projet | GPU | Compatibilité | Images/s | Stabilité | Vérifié |
|---|---|---|---|---|---|---|
| VIctory-NVIDIA | trustno1-coder/VIctory-NVIDIA | NVIDIA | 90 % | 20 | stable | oui |
| DexNom (AMD) | DexNom/VIctory | AMD | 77,4 % | 3 | plantages rares | oui |
| Kelvaroq | stellarr-studio/kelvaroq | NVIDIA | 68,8 % | 10 | plantages rares | non |
| victory-fork | fxceless/victory-fork | NVIDIA | 59,8 % | 3 | inconnue | non |
| VItoriaBr | uiliannn/VItoriaBr | NVIDIA | 59,6 % | 4 | plantages parfois | non |
| VIctory (Marvisak) | Marvisak/VIctory | AMD | 50,3 % | 1 | instable | non |
| XCL | xcl-dev/xcl | NVIDIA + AMD | 35 % | menu | inconnue | non |

Règles du catalogue :

- **Aucune mesure inventée.** Chaque entrée porte sa `source` et une `note`
  affichée à l'utilisateur.
- Un build sans test public reste `verified: false` ; il perd 10 % du poids
  « preuve » et l'UI ne prétend pas le contraire.
- `id` doit être l'identifiant de l'adaptateur correspondant dans
  `app/src-tauri/adapters/*.json`, sinon le bouton « Utiliser ce build » ne
  pourra pas lancer le runner.

## Modèle de recommandation

`app/src/lib/recommend.ts`, version `1.0.0`.

C'est un **modèle linéaire pondéré**, pas un réseau de neurones : chaque score
est expliqué par les cinq mêmes features, et l'utilisateur voit les raisons.

| Feature | Poids | Calcul |
|---|---|---|
| Marque du GPU | 0,30 | 1 si NVIDIA↔NVIDIA ou AMD↔AMD, 0,85 si le build accepte les deux, 0,6 si le GPU est inconnu |
| Fluidité | 0,24 | `min(images/s ÷ 20, 1)` — 20 images/s est le meilleur résultat publié |
| Compatibilité | 0,24 | pourcentage public ÷ 100 |
| Stabilité | 0,12 | stable 1 · rare 0,85 · parfois 0,6 · inconnue 0,5 · instable 0,3 |
| Preuve | 0,10 | test indépendant 1 · auto-déclaré 0,9 |

Puis :

- **pénalité mémoire** : ×0,7 si la VRAM détectée est sous le minimum validé du build ;
- **pénalité de marque** : ×0,22 si le build vise l'autre fabricant (il ne
  démarrera probablement pas) ;
- score borné à 0–100, arrondi.

Chaque appel produit aussi des `reasons` (affichées) et des `warnings`
(mémoire insuffisante, frame generation sur 8 Go, marque incompatible, projet
non vérifié…). Rien n'est caché.

### Tester le modèle

```powershell
cd app
pnpm check:model
```

Node 24 exécute directement `scripts/recommend.test.ts` (aucune dépendance de
test à installer). Les cas couverts : portable NVIDIA 8 Go, Radeon 24 Go,
carte inconnue, VRAM trop faible, ordre du classement, sources présentes.

### Mettre à jour un build

1. Modifier l'entrée dans `app/src/data/builds.ts` (score, images/s, stabilité,
   date de source).
2. Relancer `pnpm check:model`.
3. Si le nom d'exécutable change, mettre à jour le catalogue d'adaptateurs
   (`app/scripts/generate-adapters.mjs`) puis `node scripts/generate-adapters.mjs`.

## Publier le projet sur GitHub

Le dossier est autonome (`Nebula-Launcher/`), mais avant publication :

- choisir et ajouter une `LICENSE` (le projet parent en a une ; ne pas la
  copier sans vérifier qu'elle couvre ce dossier) ;
- ne jamais committer `app/src-tauri/target/`, `app/node_modules/`, `app/dist/`
  (déjà dans `.gitignore`) ;
- les builds cités sont GPL-3.0 ou non licenciés : Nebula ne les embarque pas,
  il pointe vers leur dépôt et lance un processus local ;
- joindre des captures d'écran réelles et la version de l'application dans les
  releases, pas des visuels générés.
