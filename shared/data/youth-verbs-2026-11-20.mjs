/** Lot jeunesse : sens usuels, exemples scolaires et définitions originales. CECRL estimatifs. */
export const YOUTH_VERB_BATCH_ID = 'youth-verbs-2026-11-20'

const rows = `
alléger|Rendre une chose moins lourde.|A2|transformation|cod|fs:une valise;ms:un sac;fp:des charges;mp:des cartables
alterner|Faire se succéder plusieurs éléments à tour de rôle.|B1|action-processus|cod|mp:les exercices;fp:les activités;mp:les rôles;fp:les couleurs
annoter|Ajouter de courtes remarques à un document.|B1|communication|cod|fs:une page;ms:un texte;fp:des fiches;mp:des dessins
aplatir|Rendre une chose plate ou moins épaisse.|A2|transformation|cod|fs:une feuille;ms:un carton;fp:des boîtes;mp:des morceaux de pâte
arrondir|Donner à une forme un contour plus rond.|A2|transformation|cod|fs:une forme;ms:un angle;fp:des lignes;mp:des coins
articuler|Prononcer clairement les sons et les mots.|B1|communication|cod|fs:une syllabe;ms:un son;fp:des phrases;mp:des mots
associer|Mettre des éléments en relation les uns avec les autres.|B1|action-processus|cod-after|fs:une couleur à une saison;ms:un mot à une image;fp:des étiquettes à des objets;mp:des mots à des dessins
assortir|Choisir des éléments dont les couleurs vont bien ensemble.|B1|creation-travail|cod-after|fs:une écharpe à une veste;ms:un bonnet à un manteau;fp:des chaussettes aux chaussures;mp:des rubans aux décorations
bercer|Balancer doucement une personne ou une poupée pour l’apaiser.|A2|manipulation|cod|fs:une poupée;ms:un bébé;fp:des poupées;mp:des poupons
bondir|Faire un saut rapide.|A2|mouvement|none|
boutonner|Fermer un vêtement avec ses boutons.|A2|manipulation|cod|fs:une veste;ms:un manteau;fp:des chemises;mp:des gilets
calculer|Trouver un résultat à l’aide de nombres et d’opérations.|A2|action-processus|cod|fs:une somme;ms:un total;fp:des durées;mp:des résultats
clarifier|Rendre une explication plus facile à comprendre.|B1|communication|cod|fs:une consigne;ms:un texte;fp:des explications;mp:des objectifs
clignoter|S’allumer et s’éteindre rapidement, plusieurs fois de suite.|A2|action-processus|none|
colorer|Donner une couleur à une chose.|A2|creation-travail|cod|fs:une pâte à modeler;ms:un dessin;fp:des étiquettes;mp:des tissus
compléter|Ajouter les éléments qui manquent à un ensemble.|A2|action-processus|cod|fs:une phrase;ms:un tableau;fp:des réponses;mp:des dessins
composter|Transformer des déchets végétaux en engrais naturel.|B1|transformation|cod|fs:une épluchure;ms:un reste de légume;fp:des feuilles mortes;mp:des déchets végétaux
confectionner|Fabriquer soigneusement un objet ou une préparation.|B1|creation-travail|cod|fs:une marionnette;ms:un costume de théâtre;fp:des guirlandes;mp:des gâteaux
constater|Remarquer un fait après l’avoir observé.|B1|perception|cod|fs:une amélioration;ms:un progrès;fp:des différences;mp:des changements
contourner|Passer autour d’une chose au lieu de la traverser.|A2|mouvement|cod|fs:une flaque;ms:un tronc;fp:des barrières;mp:des rochers
croquer|Manger un aliment en le mordant avec les dents.|A2|action-processus|cod|fs:une pomme;ms:un biscuit;fp:des noisettes;mp:des biscuits
déchiffrer|Lire et comprendre des signes difficiles à reconnaître.|B1|communication|cod|fs:une écriture;ms:un message;fp:des lettres;mp:des symboles
délimiter|Marquer les limites d’un espace.|B1|position|cod|fs:une zone de jeu;ms:un terrain;fp:des parcelles;mp:des espaces
démêler|Séparer des fils ou des éléments qui sont emmêlés.|A2|manipulation|cod|fs:une pelote de laine;ms:un fil;fp:des ficelles;mp:des rubans
dénombrer|Compter les éléments d’un ensemble.|B1|action-processus|cod|fp:des étoiles;mp:des objets;fp:des graines;mp:des cubes
dénouer|Défaire un nœud ou ce qui est attaché.|A2|manipulation|cod|fs:une ficelle;ms:un nœud;fp:des cordes;mp:des lacets
dépanner|Remettre en état un appareil qui ne fonctionne plus.|B1|manipulation|cod|fs:une machine;ms:un appareil;fp:des imprimantes;mp:des ordinateurs
déplier|Ouvrir et étendre une chose qui était pliée.|A2|manipulation|cod|fs:une carte;ms:un plan;fp:des feuilles;mp:des cartons
détailler|Expliquer une chose en donnant ses différentes parties.|B1|communication|cod|fs:une méthode;ms:un programme;fp:des consignes;mp:des calculs
dialoguer|Parler avec une autre personne en échangeant des idées.|A2|communication|none|
différencier|Reconnaître ce qui distingue plusieurs choses.|B1|action-processus|cod|fp:des formes;mp:des sons;fp:des couleurs;mp:des animaux
doser|Mesurer la quantité d’un ingrédient pour une préparation.|B1|manipulation|cod|fs:une épice;ms:un ingrédient;fp:des épices;mp:des ingrédients
éclaircir|Rendre une question ou une explication plus compréhensible.|B1|communication|cod|fs:une question;ms:un point du cours;fp:des consignes;mp:des passages du texte
emballer|Envelopper un objet pour le protéger ou pour l’offrir.|A2|manipulation|cod|fs:une boîte;ms:un cadeau;fp:des décorations;mp:des colis
embellir|Rendre un lieu ou une chose plus beau.|B1|transformation|cod|fs:une cour;ms:un jardin;fp:des places;mp:des balcons
emboîter|Faire entrer une pièce dans une autre pour les assembler.|B1|manipulation|cod|fs:une pièce;ms:un tube;fp:des briques de jeu;mp:des éléments
émietter|Réduire un aliment en petits morceaux.|A2|manipulation|cod|fs:une tranche de pain;ms:un biscuit;fp:des tranches de brioche;mp:des biscuits
encadrer|Mettre une image ou un document dans un cadre.|A2|manipulation|cod|fs:une photographie;ms:un dessin;fp:des affiches;mp:des portraits
enregistrer|Conserver un son ou des données pour les retrouver plus tard.|A2|creation-travail|cod|fs:une chanson;ms:un message;fp:des voix;mp:des bruits
enrichir|Ajouter des éléments utiles pour rendre une chose plus intéressante.|B1|transformation|cod|fs:une histoire;ms:un texte;fp:des réponses;mp:des récits
énumérer|Dire les éléments d’une liste l’un après l’autre.|B1|communication|cod|fp:des idées;mp:des exemples;fp:des étapes;mp:des objets
épicer|Ajouter des épices à un plat pour lui donner du goût.|A2|manipulation|cod|fs:une soupe;ms:un plat;fp:des sauces;mp:des ragoûts
équilibrer|Répartir des éléments pour maintenir une chose en équilibre.|B1|action-processus|cod|fs:une balance;ms:un plateau;fp:des charges;mp:des objets
équiper|Fournir les éléments nécessaires pour utiliser un lieu ou un objet.|A2|manipulation|cod|fs:une salle;ms:un vélo;fp:des classes;mp:des ateliers
escalader|Monter en s’aidant des mains et des pieds.|A2|mouvement|cod|fs:une paroi d’escalade;ms:un petit mur;fp:des structures de jeu;mp:des blocs d’escalade
espacer|Laisser davantage de place entre plusieurs éléments.|B1|position|cod|fp:des lignes;mp:des mots;fp:des plantations;mp:des arbres
étaler|Étendre une matière ou disposer des objets sur une surface.|A2|manipulation|cod|fs:une pâte;ms:un tapis;fp:des feuilles;mp:des journaux
étiqueter|Mettre une étiquette sur un objet pour l’identifier.|A2|manipulation|cod|fs:une boîte;ms:un bocal;fp:des bouteilles;mp:des dossiers
expérimenter|Essayer une méthode ou un outil pour observer son résultat.|B1|action-processus|cod|fs:une technique;ms:un procédé;fp:des méthodes;mp:des outils
feuilleter|Parcourir un livre en tournant ses pages.|A2|action-processus|cod|fs:une revue;ms:un livre;fp:des brochures;mp:des albums
filtrer|Faire passer un liquide à travers un filtre pour en séparer des éléments.|B1|manipulation|cod|fs:une préparation;ms:un mélange;fp:des boissons;mp:des liquides
fleurir|Décorer un lieu ou un objet avec des fleurs.|B1|creation-travail|cod|fs:une table;ms:un balcon;fp:des fenêtres;mp:des jardins
formuler|Exprimer clairement une idée avec des mots.|B1|communication|cod|fs:une réponse;ms:un avis;fp:des questions;mp:des arguments
freiner|Ralentir ou arrêter le mouvement d’un véhicule.|A2|mouvement|cod|fs:une voiture;ms:un vélo;fp:des roues;mp:des véhicules
frotter|Passer plusieurs fois sur une surface pour la nettoyer.|A2|manipulation|cod|fs:une table;ms:un carreau;fp:des vitres;mp:des meubles
garnir|Remplir ou décorer une chose avec les éléments qui lui conviennent.|B1|manipulation|cod|fs:une tarte;ms:un panier;fp:des boîtes;mp:des plateaux
germer|Commencer à pousser, en parlant d’une graine.|B1|transformation|none|
guider|Montrer le chemin à une personne ou à un groupe.|A2|mouvement|cod|fs:une équipe;ms:un groupe;fp:des visiteuses;mp:des randonneurs
identifier|Reconnaître une chose et déterminer ce qu’elle est.|B1|perception|cod|fs:une plante;ms:un animal;fp:des espèces;mp:des objets
illustrer|Ajouter des images à un texte ou à un document.|A2|creation-travail|cod|fs:une histoire;ms:un livre;fp:des fiches;mp:des poèmes
improviser|Créer une chose sur le moment, sans l’avoir préparée.|B1|creation-travail|cod|fs:une chanson;ms:un jeu;fp:des saynètes;mp:des dialogues
indiquer|Montrer ou préciser une information utile.|A2|communication|cod|fs:une direction;ms:un chemin;fp:des étapes;mp:des repères
informer|Donner des renseignements à une personne.|A2|communication|cod|fs:une équipe;ms:un élève;fp:des familles;mp:des participants
inscrire|Écrire des mots ou des signes sur un support.|A2|communication|cod|fs:une date;ms:un prénom;fp:des lettres;mp:des mots
insérer|Ajouter un élément à l’intérieur d’un ensemble.|B1|manipulation|cod|fs:une image;ms:un dessin;fp:des photographies;mp:des paragraphes
installer|Mettre une chose en place pour pouvoir l’utiliser.|A2|manipulation|cod|fs:une tente;ms:un logiciel;fp:des étagères;mp:des jeux
interroger|Poser des questions à une personne pour mieux comprendre.|A2|communication|cod|fs:une participante;ms:un camarade;fp:des personnes;mp:des visiteurs
interrompre|Arrêter momentanément une activité avant de la reprendre.|B1|action-processus|cod|fs:une activité;ms:un jeu;fp:des discussions;mp:des exercices
jardiner|Faire des travaux pour entretenir un jardin.|A2|creation-travail|none|
jongler|Lancer et rattraper plusieurs objets en les faisant circuler.|A2|action-processus|none|
mémoriser|Apprendre une information pour pouvoir la retrouver de mémoire.|A2|action-processus|cod|fs:une chanson;ms:un poème;fp:des règles;mp:des mots
mesurer|Déterminer une grandeur à l’aide d’une unité.|A2|action-processus|cod|fs:une longueur;ms:un angle;fp:des distances;mp:des volumes
multiplier|Calculer le produit d’un nombre par un autre.|A2|action-processus|cod-after|fs:une quantité par trois;ms:un nombre par deux;fp:des valeurs par cinq;mp:des nombres par dix
nommer|Dire le nom d’un être ou d’une chose.|A2|communication|cod|fs:une couleur;ms:un objet;fp:des formes;mp:des animaux
orienter|Placer une chose dans la bonne direction.|B1|position|cod|fs:une carte;ms:un plan;fp:des flèches;mp:des panneaux
participer|Prendre part à une activité avec d’autres personnes.|A2|relations|coi:à|fs:une activité;ms:un jeu;fp:des rencontres;mp:des ateliers
personnaliser|Modifier une chose pour lui donner un caractère personnel.|B1|creation-travail|cod|fs:une carte;ms:un cahier;fp:des invitations;mp:des objets
photographier|Faire une image avec un appareil photo.|A2|creation-travail|cod|fs:une fleur;ms:un paysage;fp:des plantes;mp:des monuments
planifier|Organiser à l’avance les étapes d’une activité.|B1|creation-travail|cod|fs:une activité;ms:un voyage;fp:des étapes;mp:des projets
plier|Rabattre une partie d’une matière sur une autre.|A2|manipulation|cod|fs:une feuille;ms:un carton;fp:des bandes de papier;mp:des origamis
polir|Rendre une surface lisse et brillante en la frottant.|B1|manipulation|cod|fs:une pierre;ms:un galet;fp:des perles;mp:des objets en bois
ponctuer|Placer les signes de ponctuation nécessaires dans un texte.|B1|communication|cod|fs:une phrase;ms:un texte;fp:des réponses;mp:des dialogues
prédire|Annoncer ce qui pourrait se produire à partir d’indices.|B1|communication|cod|fs:une éclaircie;ms:un résultat;fp:des averses;mp:des changements de temps
préserver|Protéger une chose pour la garder en bon état.|B1|action-processus|cod|fs:une forêt;ms:un paysage;fp:des ressources;mp:des espaces naturels
progresser|Avancer ou s’améliorer peu à peu.|A2|action-processus|none|
prolonger|Rendre une chose plus longue dans l’espace.|B1|transformation|cod|fs:une ligne;ms:un trait;fp:des routes;mp:des chemins
proposer|Présenter une idée ou une activité que l’on pourrait choisir.|A2|communication|cod|fs:une idée;ms:un jeu;fp:des solutions;mp:des exemples
ramasser|Prendre et rassembler des choses qui se trouvent au sol.|A2|manipulation|cod|fs:une feuille;ms:un crayon;fp:des feuilles mortes;mp:des objets
réciter|Dire à voix haute un texte appris par cœur.|A2|communication|cod|fs:une comptine;ms:un poème;fp:des règles;mp:des vers
récolter|Ramasser les produits mûrs d’une culture.|A2|creation-travail|cod|fs:une tomate;ms:un fruit;fp:des fraises;mp:des légumes
recopier|Écrire de nouveau un texte en suivant un modèle.|A2|communication|cod|fs:une phrase;ms:un mot;fp:des consignes;mp:des nombres
recycler|Transformer une matière usagée pour pouvoir l’utiliser de nouveau.|A2|transformation|cod|fs:une boîte;ms:un emballage;fp:des bouteilles;mp:des journaux
regrouper|Rassembler plusieurs éléments dans un même ensemble.|A2|position|cod|fp:des cartes;mp:des objets;fp:des affaires;mp:des crayons
relier|Mettre plusieurs éléments en liaison les uns avec les autres.|A2|action-processus|cod|fp:des images;mp:des points;fp:des idées;mp:des mots
résumer|Présenter les idées principales d’un texte en peu de mots.|A2|communication|cod|fs:une histoire;ms:un texte;fp:des leçons;mp:des livres
réutiliser|Utiliser de nouveau un objet ou une matière.|A2|action-processus|cod|fs:une boîte;ms:un bocal;fp:des feuilles;mp:des matériaux
rincer|Passer une chose à l’eau pour finir de la nettoyer.|A2|manipulation|cod|fs:une assiette;ms:un verre;fp:des fraises;mp:des pinceaux
télécharger|Recevoir et enregistrer un fichier depuis un réseau.|A2|action-processus|cod|fs:une fiche de cours;ms:un fichier;fp:des images;mp:des documents
transmettre|Faire parvenir une information à une autre personne.|B1|communication|cod|fs:une information;ms:un message;fp:des consignes;mp:des renseignements
trier|Séparer et classer des choses selon un critère.|A2|action-processus|cod|fp:des cartes;mp:des objets;fp:des graines;mp:des documents
`.trim()

function complement(value, afterOnly) {
  const match = value.match(/^(m|f)(s|p):(.+)$/u)
  if (!match) throw new Error(`Genre et nombre manquants : ${value}`)
  const [, g, n, text] = match
  const gender = g === 'f' ? 'feminin' : 'masculin'
  const number = n === 'p' ? 'pluriel' : 'singulier'
  const noun = text.replace(/^(?:un|une|des|le|la|les) /u, '')
  const vowel = /^[aeiouyàâäéèêëîïôöùûüœ]/iu.test(noun) || /^(histoire)(?: |$)/iu.test(noun) // h muet des noms de ce lot
  const anteposed = number === 'pluriel' ? `les ${noun}` : vowel ? `l’${noun}` : `${gender === 'feminin' ? 'la' : 'le'} ${noun}`
  return { text, gender, number, anteposed: afterOnly ? null : anteposed }
}

export const youthVerbEditorialEntries = rows.split('\n').map(line => {
  const [infinitive, definition, cefr, semanticDomain, construction, examples = ''] = line.split('|')
  const preposition = construction.startsWith('coi:') ? construction.slice(4) : null
  const complementFunction = construction.startsWith('cod') ? 'cod' : preposition ? 'coi' : null
  return {
    infinitive, definition, cefr, semanticDomain,
    transitivity: complementFunction === 'cod' ? 'transitif_direct' : complementFunction === 'coi' ? 'transitif_indirect' : 'intransitif',
    preposition, complementFunction,
    complements: examples ? examples.split(';').map(value => complement(value, construction === 'cod-after')) : [],
  }
})

/** Filet lexical complémentaire à la relecture pédagogique des sens et des exemples. */
export function auditYouthEditorialContent(entries) {
  const excluded = new Set(['tuer','meurtre','assassiner','arme','armes','pistolet','fusil','drogue','drogues','alcool','pornographie','sexuel','sexuelle','harceler','humilier','insulter','ridiculiser','pirater','voler','merder','chier','pisser','emmerder'])
  return entries.flatMap(entry => {
    const text = [entry.infinitive, entry.definition, ...entry.complements.flatMap(c => [c.text, c.anteposed || ''])].join(' ')
    const words = text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr').match(/\p{L}+/gu) || []
    return [...new Set(words.filter(word => excluded.has(word)))].map(word => `${entry.infinitive} : terme exclu « ${word} »`)
  })
}
