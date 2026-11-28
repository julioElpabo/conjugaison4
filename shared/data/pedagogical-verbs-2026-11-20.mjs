/** Définitions et exemples rédigés pour les exercices ; niveaux CECRL estimatifs. */
export const PEDAGOGICAL_VERB_BATCH_ID = 'pedagogical-verbs-2026-11-20'

// ms/fs/mp/fp indiquent explicitement le genre et le nombre de la tête du COD/COI.
// cod-after réserve les constructions à deux compléments à leur ordre naturel.
const editorialRows = `
abaisser|Mettre une chose plus bas.|A2|manipulation|cod|fs:une barrière;ms:un rideau;fp:des étagères;mp:des stores
abîmer|Mettre une chose en mauvais état.|A2|transformation|cod|fs:une feuille;ms:un cahier;fp:des chaussures;mp:des vêtements
abolir|Supprimer officiellement une règle ou une pratique.|B2|action-processus|cod|fs:une ancienne loi;ms:un privilège;fp:des taxes;mp:des règlements dépassés
accéder|Pouvoir consulter ou utiliser quelque chose.|B1|action-processus|coi:à|fs:une ressource;ms:un document;fp:des informations;mp:des services
accomplir|Faire entièrement une tâche ou une action.|B1|action-processus|cod|fs:une mission;ms:un travail;fp:des tâches;mp:des exercices
accoucher|Mettre un enfant au monde.|B1|corps|none|
actualiser|Mettre des informations à jour.|B1|communication|cod|fs:une liste;ms:un document;fp:des données;mp:des renseignements
administrer|Organiser et gérer le fonctionnement d’un ensemble.|B2|creation-travail|cod|fs:une association;ms:un établissement;fp:des ressources;mp:des services
afficher|Placer un document à un endroit où on peut le lire.|A2|communication|cod|fs:une annonce;ms:un programme;fp:des consignes;mp:des horaires
agrandir|Donner une plus grande taille à une chose.|A2|transformation|cod|fs:une photographie;ms:un dessin;fp:des pièces;mp:des jardins
alimenter|Fournir de l’énergie à un appareil.|B1|action-processus|cod|fs:une lampe;ms:un appareil;fp:des machines;mp:des moteurs
aménager|Organiser un lieu pour le rendre utilisable.|B1|position|cod|fs:une salle;ms:un jardin;fp:des chambres;mp:des bureaux
anéantir|Faire disparaître complètement une chose.|B2|transformation|cod|fs:une illusion;ms:un espoir;fp:des chances de réussite;mp:des projets
approfondir|Étudier un sujet pour mieux le comprendre.|B1|action-processus|cod|fs:une question;ms:un sujet;fp:des connaissances;mp:des thèmes
arbitrer|Faire respecter les règles d’une rencontre sportive.|B1|action-processus|cod|fs:une rencontre;ms:un match;fp:des parties;mp:des tournois
assembler|Réunir plusieurs éléments pour former un ensemble.|A2|manipulation|cod|fs:une maquette;ms:un meuble;fp:des pièces;mp:des éléments
attribuer|Donner une chose à une personne selon un choix ou une règle.|B1|echange|cod-after|fs:une place à un élève;ms:un prix à une équipe;fp:des notes aux travaux;mp:des points à chaque joueur
bâtir|Construire un bâtiment.|B1|creation-travail|cod|fs:une maison;ms:un abri;fp:des écoles;mp:des immeubles
bénéficier|Recevoir un avantage ou une aide.|B1|echange|coi:de|fs:une aide;ms:un conseil;fp:des réductions;mp:des avantages
bénir|Demander une protection divine pour quelqu’un ou quelque chose.|B2|relations|cod|fs:une famille;ms:un mariage;fp:des récoltes;mp:des voyageurs
braquer|Orienter un appareil dans une direction.|B2|manipulation|cod|fs:une caméra;ms:un projecteur;fp:des lampes;mp:des appareils photo
capter|Recevoir un signal ou un son avec un appareil.|B1|perception|cod|fs:une émission;ms:un signal;fp:des voix;mp:des sons
circuler|Se déplacer d’un endroit à un autre.|A2|mouvement|none|
claquer|Fermer une chose en faisant un bruit sec.|B1|manipulation|cod|fs:une porte;ms:un tiroir;fp:des fenêtres;mp:des volets
compenser|Réduire les effets d’un manque ou d’une perte.|B1|action-processus|cod|fs:une perte;ms:un retard;fp:des dépenses;mp:des désavantages
composer|Créer un texte ou une œuvre musicale.|B1|creation-travail|cod|fs:une chanson;ms:un poème;fp:des mélodies;mp:des morceaux
confesser|Reconnaître une erreur ou une faute que l’on a commise.|B2|communication|cod|fs:une erreur;ms:un oubli;fp:des fautes;mp:des mensonges
confier|Remettre une chose à une personne en qui l’on a confiance.|B1|echange|cod-after|fs:une clé à un voisin;ms:un livre à une amie;fp:des plantes à une voisine;mp:des documents au secrétariat
confirmer|Dire ou montrer qu’une information est exacte.|B1|communication|cod|fs:une réservation;ms:un rendez-vous;fp:des dates;mp:des résultats
contrarier|Empêcher une chose de se dérouler comme prévu.|B1|action-processus|cod|fs:une intention;ms:un projet;fp:des prévisions;mp:des plans
contribuer|Participer à la réalisation de quelque chose.|B1|relations|coi:à|fs:une collecte;ms:un projet;fp:des recherches;mp:des travaux collectifs
convertir|Changer le format ou la forme d’une chose.|B1|transformation|cod|fs:une image;ms:un document;fp:des vidéos;mp:des fichiers
coopérer|Travailler avec d’autres pour réaliser quelque chose.|B1|relations|coi:à|fs:une enquête;ms:un projet;fp:des recherches;mp:des travaux
coordonner|Organiser plusieurs actions pour qu’elles fonctionnent ensemble.|B1|creation-travail|cod|fs:une réunion;ms:un projet;fp:des activités;mp:des travaux
débattre|Examiner une question en échangeant des arguments.|B1|communication|coi:de|fs:une question;ms:un projet;fp:des idées;mp:des problèmes
décéder|Mourir, en parlant d’une personne.|B1|corps|none|
décorer|Ajouter des éléments pour rendre un lieu ou un objet plus beau.|A2|creation-travail|cod|fs:une salle;ms:un gâteau;fp:des vitrines;mp:des murs
déduire|Trouver une conclusion grâce à un raisonnement.|B1|action-processus|cod|fs:une règle;ms:un résultat;fp:des conclusions;mp:des principes
défaire|Démonter une chose ou dénouer ce qui est attaché.|A2|manipulation|cod|fs:une tresse;ms:un nœud;fp:des attaches;mp:des lacets
définir|Expliquer précisément le sens ou les limites de quelque chose.|B1|communication|cod|fs:une notion;ms:un mot;fp:des règles;mp:des objectifs
déguiser|Habiller une personne ou un personnage pour changer son apparence.|A2|manipulation|cod|fs:une marionnette;ms:un personnage;fp:des poupées;mp:des comédiens
dérouler|Étendre une chose qui était roulée.|A2|manipulation|cod|fs:une affiche;ms:un tapis;fp:des cartes;mp:des rouleaux de papier
désespérer|Perdre l’espoir de voir une situation s’améliorer.|B1|emotion|none|
destiner|Prévoir une chose pour un usage ou une personne.|B1|action-processus|cod-after|fs:une salle à la musique;ms:un budget au projet;fp:des affiches au hall;mp:des livres à la bibliothèque
détecter|Découvrir la présence d’une chose difficile à remarquer.|B1|perception|cod|fs:une erreur;ms:un signal;fp:des anomalies;mp:des défauts
détenir|Avoir une chose en sa possession.|B2|position|cod|fs:une information;ms:un document;fp:des données;mp:des renseignements
diffuser|Faire parvenir une information ou une émission à un public.|B1|communication|cod|fs:une annonce;ms:un message;fp:des émissions;mp:des programmes
distribuer|Donner des choses à plusieurs personnes.|A2|echange|cod|fs:une feuille;ms:un questionnaire;fp:des cartes;mp:des livres
dominer|Avoir un avantage net dans une activité ou une compétition.|B1|action-processus|cod|fs:une rencontre;ms:un match;fp:des courses;mp:des tournois
dresser|Mettre par écrit une liste ou un bilan organisé.|B1|communication|cod|fs:une liste;ms:un inventaire;fp:des fiches;mp:des bilans
économiser|Utiliser moins de ressources ou garder de l’argent pour plus tard.|A2|action-processus|cod|fs:une somme;ms:un litre d’eau;fp:des ressources;mp:des matériaux
élargir|Rendre une chose plus large.|B1|transformation|cod|fs:une route;ms:un passage;fp:des manches;mp:des chemins
émettre|Produire et envoyer un son, un signal ou un avis.|B1|communication|cod|fs:une hypothèse;ms:un signal;fp:des propositions;mp:des sons
empirer|Devenir plus mauvais.|B1|transformation|none|
encaisser|Recevoir le paiement d’une somme.|B1|echange|cod|fs:une somme;ms:un chèque;fp:des recettes;mp:des paiements
enchanter|Faire très plaisir à quelqu’un.|B1|emotion|cod|fs:une spectatrice;ms:un lecteur;fp:des visiteuses;mp:des enfants
endurer|Supporter une difficulté ou une sensation désagréable.|B2|emotion|cod|fs:une longue attente;ms:un froid intense;fp:des fatigues;mp:des désagréments
entretenir|Prendre régulièrement soin d’une chose pour la garder en bon état.|B1|manipulation|cod|fs:une machine;ms:un jardin;fp:des routes;mp:des outils
éprouver|Ressentir un sentiment ou une sensation.|B1|emotion|cod|fs:une grande joie;ms:un soulagement;fp:des émotions;mp:des regrets
évoluer|Changer progressivement.|B1|transformation|none|
exclure|Laisser volontairement une chose en dehors d’un ensemble.|B1|action-processus|cod|fs:une possibilité;ms:un élément;fp:des options;mp:des exemples
financer|Fournir l’argent nécessaire à une réalisation.|B1|echange|cod|fs:une activité;ms:un projet;fp:des recherches;mp:des travaux
flotter|Rester à la surface d’un liquide sans couler.|A2|position|none|
gaspiller|Utiliser inutilement une ressource.|A2|action-processus|cod|fs:une feuille;ms:un matériau;fp:des ressources;mp:des aliments
gonfler|Remplir une chose d’air pour augmenter son volume.|A2|manipulation|cod|fs:une bouée;ms:un ballon;fp:des roues de vélo;mp:des pneus
gratter|Frotter une surface avec un outil ou les ongles.|A2|manipulation|cod|fs:une étiquette;ms:un mur;fp:des traces de peinture;mp:des fonds de casserole
grouiller|Se déplacer en grand nombre, avec beaucoup d’agitation.|B2|mouvement|none|
hériter|Recevoir un bien laissé par une personne après sa mort.|B1|echange|coi:de|fs:une maison;ms:un terrain;fp:des photographies;mp:des meubles
imiter|Faire comme une personne ou reproduire un modèle.|A2|action-processus|cod|fs:une démarche;ms:un geste;fp:des voix;mp:des mouvements
imprimer|Produire sur du papier un texte ou une image.|A2|creation-travail|cod|fs:une affiche;ms:un document;fp:des photographies;mp:des billets
infecter|Contaminer un organisme ou une matière par des microbes.|B2|transformation|cod|fs:une plante témoin;ms:un échantillon;fp:des cellules;mp:des tissus végétaux
insinuer|Faire comprendre une idée sans la dire directement.|B2|communication|cod|fs:une idée;ms:un doute;fp:des critiques;mp:des reproches
interpréter|Jouer une œuvre ou un rôle devant un public.|B1|creation-travail|cod|fs:une chanson;ms:un rôle;fp:des mélodies;mp:des personnages
limiter|Réduire la quantité ou l’étendue d’une chose.|B1|action-processus|cod|fs:une dépense;ms:un risque;fp:des pertes;mp:des déplacements
modifier|Changer une partie de quelque chose.|A2|transformation|cod|fs:une phrase;ms:un réglage;fp:des consignes;mp:des documents
mouiller|Mettre de l’eau sur une chose.|A2|manipulation|cod|fs:une éponge;ms:un chiffon;fp:des feuilles;mp:des pinceaux
obséder|Occuper de façon persistante les pensées de quelqu’un.|B2|emotion|cod|fs:une narratrice;ms:un personnage;fp:des lectrices;mp:des spectateurs
pêcher|Prendre des poissons dans l’eau.|A2|action-processus|cod|fs:une truite;ms:un poisson;fp:des carpes;mp:des brochets
pénétrer|Entrer à l’intérieur d’un lieu.|B1|mouvement|none|
percer|Faire un trou dans une matière ou un objet.|A2|manipulation|cod|fs:une planche;ms:un carton;fp:des feuilles;mp:des trous
piloter|Conduire un véhicule qui demande une technique particulière.|B1|mouvement|cod|fs:une embarcation;ms:un avion;fp:des voitures de course;mp:des bateaux
pirater|Copier un contenu protégé ou accéder à un système sans autorisation.|B2|action-processus|cod|fs:une console de jeu;ms:un logiciel;fp:des vidéos;mp:des jeux vidéo
plaider|Présenter des arguments pour défendre une cause.|B2|communication|cod|fs:une cause;ms:un dossier;fp:des affaires;mp:des procès
présumer|Penser qu’une chose est probable sans en avoir la preuve.|B2|action-processus|cod|fs:une intention;ms:un accord;fp:des difficultés;mp:des résultats
programmer|Prévoir le fonctionnement d’un appareil ou le déroulement d’une activité.|B1|action-processus|cod|fs:une machine;ms:un robot;fp:des activités;mp:des appareils
rajouter|Ajouter encore un élément.|A2|action-processus|cod|fs:une phrase;ms:un exemple;fp:des précisions;mp:des détails
régner|Exercer le pouvoir comme roi ou reine.|B1|relations|none|
réjouir|Donner de la joie à quelqu’un.|B1|emotion|cod|fs:une amie;ms:un camarade;fp:des spectatrices;mp:des enfants
remporter|Gagner un prix ou une compétition.|A2|action-processus|cod|fs:une victoire;ms:un tournoi;fp:des médailles;mp:des prix
repartir|Partir de nouveau après un arrêt ou une arrivée.|A2|mouvement|none|
repenser|Réfléchir de nouveau à une chose ou à une personne.|B1|action-processus|coi:à|fs:une conversation;ms:un voyage;fp:des vacances;mp:des souvenirs
ressortir|Sortir de nouveau une chose qui avait été rangée.|B1|manipulation|cod|fs:une photographie;ms:un ancien jeu;fp:des affiches;mp:des cahiers
rétablir|Remettre une chose dans un état ou un fonctionnement antérieur.|B1|transformation|cod|fs:une connexion;ms:un contact;fp:des communications;mp:des liens
semer|Mettre des graines dans la terre pour les faire pousser.|A2|creation-travail|cod|fs:une graine;ms:un mélange de graines;fp:des graines de fleurs;mp:des haricots
soupçonner|Supposer la présence d’une chose sans en avoir la certitude.|B1|action-processus|cod|fs:une erreur;ms:un problème;fp:des difficultés;mp:des défauts
stopper|Arrêter un mouvement ou une activité.|A2|action-processus|cod|fs:une machine;ms:un moteur;fp:des activités;mp:des véhicules
stresser|Provoquer de la tension ou de l’inquiétude chez quelqu’un.|B1|emotion|cod|fs:une candidate;ms:un personnage;fp:des comédiennes;mp:des joueurs
surmonter|Réussir à dépasser une difficulté.|B1|action-processus|cod|fs:une difficulté;ms:un obstacle;fp:des épreuves;mp:des problèmes
traduire|Exprimer dans une autre langue le contenu d’un texte.|A2|communication|cod|fs:une phrase;ms:un texte;fp:des consignes;mp:des messages
vieillir|Devenir plus âgé ou moins récent.|A2|transformation|none|
`.trim()

function complement(value, afterOnly) {
  const match = value.match(/^(m|f)(s|p):(.+)$/u)
  if (!match) throw new Error(`Genre et nombre manquants : ${value}`)
  const [, genderCode, numberCode, text] = match
  const gender = genderCode === 'f' ? 'feminin' : 'masculin'
  const number = numberCode === 'p' ? 'pluriel' : 'singulier'
  const noun = text.replace(/^(?:un|une|des|le|la|les) /u, '')
  const vowel = /^[aeiouyàâäéèêëîïôöùûüœ]/iu.test(noun) || /^(hypothèse)(?: |$)/iu.test(noun) // h muet des noms de ce lot
  const anteposed = number === 'pluriel' ? `les ${noun}` : vowel ? `l’${noun}` : `${gender === 'feminin' ? 'la' : 'le'} ${noun}`
  return { text, gender, number, anteposed: afterOnly ? null : anteposed }
}

export const pedagogicalVerbEditorialEntries = editorialRows.split('\n').map(line => {
  const [infinitive, definition, cefr, semanticDomain, construction, examples = ''] = line.split('|')
  const preposition = construction.startsWith('coi:') ? construction.slice(4) : null
  const functionObject = construction.startsWith('cod') ? 'cod' : preposition ? 'coi' : null
  const entry = {
    infinitive, definition, cefr, semanticDomain,
    transitivity: functionObject === 'cod' ? 'transitif_direct' : functionObject === 'coi' ? 'transitif_indirect' : 'intransitif',
    preposition, complementFunction: functionObject,
    complements: examples ? examples.split(';').map(value => complement(value, construction === 'cod-after')) : [],
    ...(infinitive === 'hériter' ? { hType: 'muet' } : {}),
  }
  if (infinitive === 'ressortir') {
    const objectSense = { definition, construction: 'ressortir quelque chose', transitivity: 'transitif_direct', preposition: null, auxiliary: 'avoir' }
    return { ...entry, definition: 'Sortir de nouveau après être entré.', transitivity: 'intransitif', objectSense, additionalSenses: [objectSense] }
  }
  return entry
})
