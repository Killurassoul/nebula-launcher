# Nebula — Design

## 1. Principes

1. **Le jeu d'abord.** L'image du jeu occupe l'espace ; l'interface s'efface.
2. **Sombre, profond, violet.** Fond nuit, surfaces en verre, accents violet/rose.
3. **Dense mais lisible.** Beaucoup d'infos sans surcharge : hiérarchie typographique nette.
4. **Tout est actionnable.** Chaque écran mène à « Jouer » en un clic.
5. **Rassurant.** Les avertissements (VRAM, RAM) sont explicites et proposent une solution.

## 2. Palette

| Token | Valeur | Usage |
|---|---|---|
| `--bg-0` | `#120a20` | Fond le plus sombre |
| `--bg-1` | `#1b0f2e` | Fond principal |
| `--bg-2` | `#241640` | Panneaux |
| `--surface` | `rgba(38,22,66,.72)` | Cartes en verre |
| `--border` | `rgba(168,132,255,.14)` | Bordures |
| `--text` | `#f4f1ff` | Texte principal |
| `--muted` | `#a99fc4` | Texte secondaire |
| `--accent` | `#8b5cf6` | Actions primaires |
| `--accent-2` | `#ec4899` | Dégradés, mise en avant |
| `--success` | `#34d399` | Compatible |
| `--warning` | `#fbbf24` | Attention |
| `--danger` | `#f87171` | Bloquant |

Dégradé de marque : `linear-gradient(135deg, #8b5cf6, #ec4899)`.

## 3. Typographie

- Famille : `Inter`, `Segoe UI Variable`, `system-ui`.
- H1 hero : 40–56 px, 800, tracking -0.03em.
- H2 section : 18 px, 700.
- Corps : 14 px, 1.5.
- Méta : 12 px, `--muted`, majuscules, tracking +0.08em.
- Chiffres : `font-variant-numeric: tabular-nums`.

## 4. Grille et layout

```
┌──────┬────────────┬──────────────────────────────┬─────────────────┐
│ Rail │ Game list  │ Main                         │ Détails         │
│ 72px │ 240px      │ 1fr                          │ 340px           │
└──────┴────────────┴──────────────────────────────┴─────────────────┘
```

- Hauteur : `100dvh`, scroll interne par zone.
- Gouttières : 16–24 px.
- Rayons : 10 / 16 / 22 px.
- Ombres : `0 18px 60px rgba(0,0,0,.45)`.

### Responsive
- `< 1280px` : panneau détail 300 px.
- `< 1100px` : liste de jeux masquée (drawer).
- `< 860px` : détail en overlay.

## 5. Composants

### Rail
Icônes verticales : logo, Bibliothèque, Store, Communauté, Paramètres, Téléchargements. Avatar en bas.

### Game list
- En-tête « Bibliothèque » + compteur.
- Recherche.
- Chips de plateforme.
- Cartes horizontales : pochette 56×76, titre, plateforme, badge runner.
- État actif : bordure accent + glow.

### Hero
- Image/dégradé du jeu sélectionné.
- Badge « Disponible maintenant ».
- Titre, méta (genre · année · note), description courte.
- Boutons : **Jouer** (primaire), Détails, Favori.
- Orbes lumineux animés en fond.

### Rows
Cartes 16:9 avec pochette, titre, temps de jeu / progression. Hover : scale 1.02 + ombre.

### Detail panel
- Titre, plateforme, note.
- Sélecteur de **runner**.
- Toggles : DLSS, Frame Generation, Ray Tracing.
- Slider cap FPS.
- Avertissement VRAM conditionnel.
- Bouton « Appliquer le profil ».

### Toasts
Coin bas-droit, verre, 3 s, action « Annuler » si applicable.

## 6. Écrans

1. **Bibliothèque** (écran principal) : rail + liste + hero + rows + détail.
2. **Fiche jeu** : plein écran, pochette, description, configuration, sauvegardes, logs.
3. **Runners** : liste des émulateurs détectés, versions, chemins, bouton installer/mettre à jour.
4. **Diagnostics** : matériel, score de compatibilité, page file, HAGS, export du rapport.
5. **Paramètres** : thème, langue, dossiers, mises à jour.

## 7. Motion

- Durée : 150 ms (micro), 220 ms (panneaux), 400 ms (hero).
- Courbe : `cubic-bezier(.2,.8,.2,1)`.
- `prefers-reduced-motion` : désactive les orbes et les transitions longues.

## 8. Accessibilité

- Contraste AA minimum.
- Focus visible (anneau accent 2 px).
- Navigation clavier complète + manette (A = valider, B = retour).
- Cibles ≥ 40×40 px.
- Textes alternatifs sur les pochettes.
- Aucune information portée par la couleur seule.

## 9. État du prototype

`prototype/index.html` implémente :
- le rail, la liste de jeux filtrable, le hero dynamique, les rows ;
- le panneau détail avec runner et toggles ;
- les toasts et les boutons flottants.

Ce prototype est **statique** : il sert à valider le design avant le passage à Tauri/React.
