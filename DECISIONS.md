# Nebula — Décisions

Format : date · choix · raison · alternative écartée.

## 2026-11-29 — Profils par jeu en SQLite

**Choix.** Les réglages d'un jeu (runner, résolution, upscaler, mode, frame gen,
ray tracing, cap FPS, favori) sont stockés dans la table `profiles`
(`game_id` TEXT clé primaire, `settings_json` TEXT, `updated_at`), via
`list_profiles` / `save_profile`.

**Raison.** Le prototype ne gardait les réglages que dans `localStorage`, sous
forme d'une copie complète des jeux de démonstration : les jeux scannés
(`scan-<id>`) perdaient donc leur configuration à chaque scan ou redémarrage.
Une table dédiée survit aux rescans, reste lisible par le backend et prépare
l'import/export JSON (v0.2).

**Alternative écartée.** Une colonne par réglage dans `games` : impossible pour
les jeux de démonstration (pas de ligne `games`) et douloureux à faire évoluer.

## 2026-11-29 — Clé de profil = identifiant UI

**Choix.** La clé est l'identifiant affiché (`forza`, `scan-12`), pas le chemin
du fichier.

**Raison.** Il est stable tant que la ligne `games` existe et couvre aussi les
entrées sans fichier local. Le scan réutilise déjà `games.path` comme clé
d'unicité, donc un même fichier garde le même `id` d'un scan à l'autre.

**Limite connue.** Si l'utilisateur supprime puis rescanne le même fichier, la
ligne `games` est recréée avec un nouvel `id` et le profil n'est pas retrouvé.
À traiter avec l'import/export de profils (v0.2).

## 2026-11-29 — Repli `localStorage` hors Tauri

**Choix.** `src/lib/profiles.ts` écrit en SQLite dans l'application desktop et
dans `localStorage` en aperçu web.

**Raison.** L'aperçu `pnpm dev` doit rester utilisable et se comporter comme le
desktop, sans backend. Les deux chemins partagent le même format JSON.

## 2026-11-29 — Presets appliqués en un clic, avec annulation

**Choix.** Quatre presets (Sûr, Équilibré, Maximum, PC faible) modifient les
réglages et les enregistrent immédiatement. Le toast propose « Annuler », qui
restaure l'instantané précédent côté UI **et** en base.

**Raison.** Critère de la roadmap : « Profil PC faible appliqué en un clic ».
Comme l'action touche plusieurs réglages d'un coup, elle doit être réversible
(§13 « Les actions destructives ont un undo »).

**Alternative écartée.** Un brouillon à valider par « Appliquer le profil » pour
les presets : deux clics au lieu d'un, sans gain de sécurité puisque rien
d'irréversible n'est modifié.

## 2026-11-29 — Lancement avec le chemin du jeu

**Choix.** `Game.filePath` porte le chemin du fichier scanné et `launch_game`
reçoit `gamePath`, substitué dans `{game_path}` des adaptateurs.

**Raison.** Le bouton « Jouer » lançait l'émulateur sans lui indiquer quel jeu
ouvrir : inutilisable pour une bibliothèque scannée.

## 2026-11-29 — Matériel détecté par le système, pas en dur

**Choix.** `detect_hardware` lance une requête PowerShell/CIM (`Win32_VideoController`,
`Win32_Processor`, `Win32_ComputerSystem`, `Win32_OperatingSystem`,
`Win32_PageFileUsage`, clé `HwSchMode`), complétée par `nvidia-smi` quand il existe.

**Raison.** L'UI affichait « RTX 2000 Ada · 8 GB » en dur, donc les avertissements
et les presets ne correspondaient à aucune machine réelle.

**Détail utile.** `Win32_VideoController.AdapterRAM` est plafonné à 4 Go sur les
cartes récentes et renvoie le premier adaptateur (souvent l'iGPU Intel) : d'où la
priorité à `nvidia-smi` pour le nom, la VRAM exacte et le pilote. Vérifié sur la
machine de dev : CIM donne « Intel(R) Graphics / 2 Go », `nvidia-smi` donne
« RTX 2000 Ada Generation Laptop GPU / 8188 MiB / 621.40 ».

**Alternative écartée.** La crate `wmi` : dépendance lourde, alors qu'un appel
unique au démarrage suffit et n'ajoute ni service ni droit administrateur.

## 2026-11-29 — Activation d'un runner par import de dossier

**Choix.** Table `runner_paths (adapter_id, path)` + commandes `add_runner_path` /
`remove_runner_path`. `locate()` essaie le dossier enregistré avant les chemins
connus, puis cherche l'exécutable un niveau plus bas.

**Raison.** Beaucoup d'émulateurs s'installent hors de `%LOCALAPPDATA%` ou dans un
sous-dossier versionné (`Dolphin-x64\Dolphin.exe`). Sans cela, un runner installé
restait « absent » et « Jouer » ne faisait rien.

**Validation.** L'import refuse un dossier sans exécutable reconnu et renvoie le
nom attendu, au lieu d'enregistrer un chemin inutilisable.

## 2026-11-29 — Nettoyage de l'UI factice

**Choix.** Suppression des onglets d'en-tête morts (Découvrir / Cloud / Manette),
de la cloche de notifications et du bouton « Détails » qui n'affichaient qu'un
toast « à venir » ; le bouton « Synchroniser » déclenche maintenant un vrai
`scan_library`.

**Raison.** Des boutons qui ne font rien donnent l'impression d'une maquette.
Le reste de l'UI doit soit fonctionner, soit ne pas être là.

## 2026-11-29 — Mode jeu plein écran

**Choix.** L'écran « Jouer » ouvre un mode jeu plein écran (inspiré du dashboard
Rassoul) : jaquette, titre, état de l'émulateur, trois choix (`Plus fluide`,
`Équilibré`, `Plus beau`) et un gros bouton « Lancer le jeu ». `Échap` revient.

**Raison.** Deux clics maximum avant de jouer, sans panneau latéral ni jargon.
Le choix est enregistré immédiatement et reste annulable via le toast.

**Alternative écartée.** Lancer directement depuis le bouton « Jouer » : plus
court, mais aucune explication quand l'émulateur manque.

## 2026-11-29 — Vocabulaire sans jargon

**Choix.** Les libellés utilisateur remplacent les termes techniques :
Bibliothèque → « Mes jeux », Runners → « Mes émulateurs », Diagnostics → « Mon PC »,
cap FPS → « Images par seconde », frame generation → « Doubler les images »,
ray tracing → « Lumière réaliste », presets → « Réglages rapides ».
Les identifiants techniques (`runners`, `diagnostics`, `low`…) restent inchangés
en interne pour ne pas casser les profils déjà enregistrés.

**Raison.** Demande explicite : un novice doit pouvoir utiliser l'application.
Renommer les identifiants aurait invalidé les profils SQLite existants.

## 2026-11-29 — Une entrée par couche Xbox Series

**Choix.** Ajout de six adaptateurs en plus de VIctory-NVIDIA : DexNom (AMD),
Kelvaroq, victory-fork, VItoriaBr, VIctory (Marvisak) et XCL. Le lien de
VIctory-NVIDIA pointe désormais vers `trustno1-coder/VIctory-NVIDIA`.

**Raison.** Ces couches partagent souvent `victory.exe` et s'installent dans des
dossiers différents ; une entrée par projet permet de choisir celle qui marche
sur sa machine, et la page du projet est affichée dans la fiche (bouton
« Page du projet »).

**Limite connue.** Les noms d'exécutables sont des suppositions raisonnables
(marque + `victory.exe`). Si un fork renomme son binaire, la détection échoue et
il faut passer par « Choisir le dossier… » dans Mes émulateurs.

## 2026-11-29 — Détection dans les dossiers usuels

**Choix.** Après les chemins connus de chaque adaptateur, la recherche regarde
un niveau de sous-dossier dans `%USERPROFILE%`, `%LOCALAPPDATA%` et les dossiers
`Emulators` / `Emulateurs` / `Tools` de C:, D: et E:.

**Raison.** Un émulateur installé dans `D:\Emulators\Dolphin-x64` restait
« introuvable » alors qu'il était bien là.

**Alternative écartée.** Scanner les disques en entier : trop lent au démarrage
et inutilement intrusif.

## 2026-11-29 — Recommandation : modèle linéaire expliqué, pas de boîte noire

**Choix.** `src/lib/recommend.ts` note chaque build avec cinq features pondérées
(marque du GPU, fluidité, compatibilité, stabilité, preuve) et deux pénalités
(VRAM insuffisante, mauvaise marque). Chaque résultat expose ses `reasons` et
ses `warnings` à l'écran.

**Raison.** « Modèle ML » ne veut pas dire réseau de neurones : avec 7 builds et
une poignée de mesures publiques, un modèle linéaire est plus juste, vérifiable
et surtout explicable. Un utilisateur doit pouvoir contester un score.

**Test.** `pnpm check:model` exécute 7 tests (NVIDIA 8 Go, Radeon 24 Go, carte
inconnue, VRAM 4 Go, ordre du classement) sans ajouter de dépendance : Node 24
lit le TypeScript directement.

**Alternative écartée.** Appeler un LLM pour choisir le build : réseau requis,
non déterministe, impossible à tester, et contraire à la règle « hors ligne
d'abord ».

## 2026-11-29 — Un build = un dépôt public, pas un binaire livré

**Choix.** Le catalogue (`src/data/builds.ts`) cite les projets et leurs mesures
publiques, et chaque fiche renvoie vers le dépôt. Nebula ne redistribue aucun
build.

**Raison.** Licences hétérogènes (GPL-3.0 ou absent), exécutables non signés :
les embarquer poserait un problème légal et un risque de sécurité. Lancer un
processus installé par l'utilisateur reste la règle du projet.

**Limite connue.** Les noms d'exécutables des forks sont des suppositions ; si
un projet renomme son binaire, il faut passer par « Choisir le dossier… ».

## 2026-11-29 — Retirer les éléments factices de l'interface

**Choix.** Suppression de l'avatar de profil, de la pastille « Disponible
maintenant » et de la note ★ inventée ; à la place, un badge « Fichier à
ajouter » quand le jeu n'est pas installé, et une phrase qui dit clairement que
la bibliothèque affichée est un exemple tant qu'aucun dossier n'est scanné.

**Raison.** Une fausse note, un faux profil ou une fausse disponibilité font
« maquette ». L'interface doit toujours dire la vérité sur ce qu'elle sait.

## 2026-11-29 — Un accueil de console, pas une grille de bureau

**Choix.** L'accueil devient une bannière plein écran (le jeu sélectionné) suivie
d'une étagère horizontale, avec les mêmes gestes qu'une console : `←` / `→`
pour changer de jeu, `Entrée` pour jouer, `R` pour les réglages, `F` pour le
favori. Les réglages s'ouvrent dans un tiroir latéral au lieu d'occuper une
colonne permanente.

**Raison.** Une grille à quatre colonnes avec un panneau de détail fixe ressemble
à un tableau de bord d'administration, pas à un launcher. La bannière donne la
place à l'image et le tiroir rend enfin les réglages accessibles sur un écran
étroit (le panneau de détail était auparavant masqué sans remplacement).

**Détail.** La bannière montre toujours un jeu présent dans l'étagère : si le
filtre ou la recherche cachent la sélection, elle retombe sur le premier jeu
visible, et le titre de l'étagère indique le filtre actif.

## 2026-11-29 — La partie est suivie côté Rust

**Choix.** `session.rs` garde le processus de l'émulateur (`Child`), expose son
état (`En cours` / `Terminé` avec code de sortie) et un arrêt propre. L'écran
« En cours » interroge cet état une fois par seconde et affiche un chrono basé
sur l'heure de démarrage réelle, pas sur un compteur côté interface.

**Raison.** Un chrono en JavaScript se désynchronise, et une interface qui
« croit » qu'un jeu tourne ment dès que l'émulateur plante. L'état réel du
processus est la seule source fiable ; il permet aussi de dire « Terminé » tout
seul quand le jeu se ferme.

**Limite connue.** Un seul jeu à la fois, volontairement : c'est le
comportement d'une console et cela évite de saturer la machine. En aperçu web,
l'écran de session est explicitement étiqueté comme une démonstration.

## 2026-11-29 — Palette vert forêt / crème à la place du violet-rose

**Choix.** Deux couleurs seulement : Evergreen Shadow `#043222` et Almond Cream
`#F6E9D9` (avec `#032B1D` et `#0D4C37` pour les profondeurs). Les dégradés
violet→rose, les halos pourpres et les vignettes multicolores sont supprimés :
une vignette est un aplat vert avec le sigle en crème, et les boutons principaux
sont crème avec le texte en vert.

**Raison.** Le duo violet/rose-magenta avec des halos flous est la signature
visuelle des interfaces générées à la va-vite : ça brille partout et rien ne se
distingue. Deux teintes franches donnent une identité lisible, un contraste
élevé (crème sur vert ≈ 11:1) et une hiérarchie claire — le crème ne sert qu'à
ce sur quoi on peut cliquer.

**Détail.** La couleur par jeu (`c1`/`c2`) n'est plus utilisée pour peindre les
vignettes ; elle reste dans les données pour de futurs visuels de jaquette.

## 2026-11-29 — Un écran « Où télécharger » plutôt qu’un catalogue inventé

**Choix.** L’écran liste 58 projets réels, groupés par console, avec pour chacun
ce qu’il fait vraiment et son état : téléchargement officiel, en travaux, pas
encore publié, arrêté. Le lien « Télécharger » n’apparaît que si une release
existe réellement.

**Raison.** Chercher « émulateur Xbox Series » mène d’abord sur des pages qui
vendent un logiciel qui n’existe pas. Dire la vérité dans l’app — aucun
émulateur public ne lance des jeux Series ; sur console en mode développeur
c’est Xenia-Xenon qui fait tourner des jeux Xbox 360 — évite de perdre des
heures et de télécharger n’importe quoi.

**Vérifié le 29/11/2026.** Les dépôts cités répondent ; cinq des sept couches du
catalogue GTA VI n’ont aucune release GitHub, et c’est écrit dans leur fiche au
lieu de laisser croire qu’un binaire existe.

**Alternative écartée.** Noter Xenia, Dolphin ou RPCS3 dans le catalogue de
builds : aucune mesure publique ne permet de leur donner un score honnête pour
GTA VI, et un chiffre inventé vaudrait moins que pas de chiffre.

## 2026-11-29 — Lancer les couches comme leurs projets le documentent

**Choix.** Les sept adaptateurs Xbox Series ne passent plus aucun argument :
`args: []`. Ils lancent l’exécutable trouvé dans le dossier choisi, point.
Les options inventées (`--game`, `--profile`, `--series`, `VICTORY_ADAPTER`)
sont supprimées, ainsi que les deux profils qui n’existaient que pour elles.

**Raison.** Le README de VIctory-NVIDIA est explicite : on pose `victory.exe`
dans le dossier du dump, à côté de `game_scarlett_master.exe`, et on double-clique.
Tout le reste se règle dans `victory.toml` ou via `play-nvidia.ps1`. Passer des
options non documentées, c’est fabriquer une panne : l’exe ne les comprend pas
et rien ne se lance. Mieux vaut ne rien passer et laisser le dossier décider.

**Conséquence à connaître.** Pour ces couches, « Choisir le dossier… » doit
pointer **le dossier du jeu** (celui qui contient l’exe de la couche), pas un
dossier d’émulateur séparé.

## 2026-11-29 — Télécharger depuis l’app, pas renvoyer sur GitHub

**Choix.** Le bouton « Télécharger et installer » appelle une commande Rust
(`download_release`) qui interroge l’API GitHub, choisit le fichier Windows de
la dernière release, le télécharge dans les données de l’app, extrait les ZIP et
active l’adaptateur correspondant. Sur un navigateur, il ouvre la page Releases.

**Raison.** Envoyer l’utilisateur chercher le bon asset parmi dix fichiers est
la première marche où on se trompe (mauvais OS, mauvaise version, dépôt de
sources au lieu d’une release). Le motif de nom (`windows`, `victory`) évite de
coder en dur un nom versionné qui change à chaque build.

**Limites assumées.** Les `.7z` (Xenia Canary) sont téléchargés mais pas
extraits : cela demanderait une dépendance 7-Zip. Un exe seul (VIctory) n’est
pas « installé » automatiquement, parce qu’il doit finir dans le dossier du
jeu, que Nebula ne connaît pas. Un test réseau existe mais reste ignoré par
défaut (`cargo test --lib -- --ignored`) pour ne pas dépendre de GitHub.

## 2026-11-29 — « Petit PC » : les options documentées, pas un boost inventé

**Choix.** Ajout d’une couche `xbox-victory-low` qui lance la commande que le
projet documente lui-même pour 8 Go de VRAM :
`victory.exe play <jeu> --series-s --dlss off --no-framegen-ready --fps 30`.
Elle apparaît dans « Mes émulateurs » sous le nom « VIctory-NVIDIA · petit PC
(8 Go) », à côté de la version double-clic.

**Raison.** On ne peut pas « booster » le code d’une couche GPL qui publie des
builds tous les jours depuis notre launcher : le gain, s’il existe, est dans son
code, pas dans Nebula. Ce qu’on peut faire honnêtement, c’est passer les bons
réglages — ceux que ses auteurs ont écrits pour exactement cette classe de
machine, et qui sont vérifiables dans `docs/windows-memory.md`.

**Ce que ces réglages donnent vraiment (chiffres du projet).** 26–30 images/s
sur une RTX 5070 de bureau ; sur une RTX 3060 Ti 8 Go avec 32 Go de RAM : menu,
puis cinématique d’ouverture après activation du fichier d’échange Windows,
image 3D noire, gameplay non validé ; ~2,3 images/s sur une RTX 3050 portable
4 Go. Aucune promesse de « beaucoup d’images par seconde » n’est donc tenable.

**Alternative écartée.** Modifier la couche ou annoncer un fps gagné : on n’a
ni le matériel de référence ni le jeu pour le mesurer, et un chiffre inventé
coûterait plus cher que pas de chiffre.

## 2026-11-29 — Dire ce qui n’est pas prêt, dans l’app

**Choix.** Un bloc « Ce qui n’est pas encore prêt » en tête de l’écran Où
télécharger, avec trois états : prochaine mise à jour, pas encore prêt, hors
périmètre. Chaque ligne dit qui bloque, sans date inventée.

**Raison.** Les demandes les plus fréquentes portent sur des choses qui
n’existent pas (émuler une Series sur PC, GTA VI à 60 fps sur 8 Go). Les
afficher noir sur blanc évite de laisser croire que la prochaine version le
fera, et garde la feuille de route honnête : elle liste aussi ce qui ne
viendra jamais (jeux, ROM, BIOS, clés).
