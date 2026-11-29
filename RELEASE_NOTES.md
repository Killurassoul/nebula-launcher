## Nebula Launcher 0.1.0 — première version utilisable

Un launcher console pour Windows, qui **dit la vérité** sur ce que ta machine peut faire.

### Ce qu'il fait
- **53 couches de lancement** détectées automatiquement (Xbox Series, Xbox, Xbox 360, Switch, PS1/2/3, PSP, Vita, GameCube/Wii/Wii U, 3DS/DS, N64, SNES/NES, Mega Drive, Saturn, Dreamcast, arcade, stores PC).
- **Mes émulateurs** : recherche, filtres par console, « seulement les miens », un dossier à choisir et c'est prêt.
- **Mode jeu** : un verdict pour *ton* PC (« jouable », « ça tourne sans confort », « pas encore jouable »), le build conseillé avec son score et ses raisons, les réglages enregistrés tout seuls.
- **Petit PC** : une couche VIctory-NVIDIA dédiée qui passe les options documentées pour 8 Go de VRAM (`--series-s --dlss off --no-framegen-ready --fps 30`), et le rappel F1 → Series S → 1280×720.
- **Où télécharger** : 59 projets vérifiés, leur état réel, quoi prendre et quoi fournir.
- **Téléchargement officiel** depuis l'app : ZIP récupéré, extrait, couche activée.
- **Feuille de route honnête** : ce qui arrive, ce qui n'existe pas encore, ce qui ne viendra jamais.

### Limites connues
- Windows uniquement.
- L'émulation Xbox Series sur PC n'existe pas encore : aucun projet public n'y arrive. Sur 8 Go de VRAM, les essais publiés s'arrêtent à l'image noire.
- Nebula ne fournit aucun jeu, ROM, BIOS ni clé, et ne choisit pas de réglages magiques : une machine trop juste restera juste.
- L'installateur n'est pas signé : Windows affichera « Éditeur inconnu », c'est normal.

### Vérifié avant publication
`pnpm build`, `pnpm lint` (0 erreur), `pnpm check:model` (7/7), `cargo test --lib` (17/17).
