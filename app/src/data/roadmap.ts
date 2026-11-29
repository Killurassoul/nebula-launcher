/**
 * Ce qui n’est pas prêt, dit clairement.
 *
 * Règle : chaque ligne dit *où ça en est* et *qui bloque*. Pas de date
 * inventée, pas de « bientôt » vague quand rien n’avance.
 */

export type RoadStatus = 'soon' | 'later' | 'never'

export interface RoadItem {
  title: string
  detail: string
  status: RoadStatus
}

export const ROADMAP: RoadItem[] = [
  {
    title: 'Émuler les jeux Xbox Series X|S sur PC',
    detail:
      'Aucun projet public ne le fait. Ce n’est pas une case à cocher de notre côté : c’est un travail de recherche qui n’existe pas encore.',
    status: 'later',
  },
  {
    title: 'Xbox One sur PC (WinDurango)',
    detail:
      'Trois jeux jouables (Sonic Mania, Minecraft, LIMBO), deux qui démarrent. Pas de binaire publié : il faut compiler. On l’affichera ici dès qu’une release sortira.',
    status: 'soon',
  },
  {
    title: 'Xenia-Xenon sur Xbox Series (mode développeur)',
    detail:
      'Ça tourne sur la console, pas sur le PC : Nebula ne peut pas l’installer à ta place. On documentera la procédure complète.',
    status: 'later',
  },
  {
    title: 'GTA VI jouable à 60 images/s sur un PC à 8 Go',
    detail:
      'Ce n’est pas le cas aujourd’hui. Les tests publiés parlent de ~20 images/s sur de grosses cartes de bureau, et de monde noir sur une RTX 3060 Ti 8 Go / 32 Go de RAM.',
    status: 'later',
  },
  {
    title: 'Télécharger les émulateurs restants en un clic',
    detail:
      'Cinq projets ont déjà le bouton. RMG et FBNeo sont vérifiés et arrivent ; les autres n’ont pas de binaire Windows officiel.',
    status: 'soon',
  },
  {
    title: 'Mettre à jour un émulateur depuis Nebula',
    detail:
      'Aujourd’hui on télécharge une fois. La mise à jour en un clic (comparaison de versions) est prévue.',
    status: 'soon',
  },
  {
    title: 'Partager ses réglages avec la communauté',
    detail:
      'Profils par jeu exportables et importables. Utile seulement quand assez de jeux tournent pour avoir quelque chose à partager.',
    status: 'later',
  },
  {
    title: 'Télécharger des jeux, ROM, BIOS ou clés',
    detail:
      'Jamais. Nebula lance ce que tu possèdes ; il ne fournit aucun contenu de jeu.',
    status: 'never',
  },
]

export const ROAD_LABEL: Record<RoadStatus, string> = {
  soon: 'Prochaine mise à jour',
  later: 'Pas encore prêt',
  never: 'Hors périmètre',
}
