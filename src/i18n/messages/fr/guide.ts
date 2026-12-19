import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const guide: Translation<Messages["guide"]> = {
  landing: {
    eyebrow: "La façon sereine d'organiser un voyage à plusieurs",
    heading: "Préparez le voyage ensemble. Profitez de chaque jour.",
    intro: "Un seul espace partagé pour le programme, la carte, la météo, les bagages et qui doit quoi, pour tous ceux qui partent.",
    register: "Commencer",
    signIn: "Se connecter",
    features: "Fonctionnalités",
    featuresTitle: "Tout ce dont le voyage a besoin, rien de plus",
    featuresIntro: "Chaque partie de Duffle fait une seule chose, bien, et tous les voyageurs voient la même chose.",
    map: {
      title: "Carte",
      body: "Chaque étape épinglée, l'itinéraire à portée de doigt.",
    },
    schedule: {
      title: "Programme",
      body: "Vols, hébergements et activités sur une frise jour par jour.",
    },
    weather: {
      title: "Météo",
      body: "Les prévisions de chaque lieu, les jours où vous y êtes.",
    },
    documents: {
      title: "Documents",
      body: "Passeports, billets et assurance, prêts quand il le faut.",
    },
    packing: {
      title: "Bagages",
      body: "Des valises faites depuis votre propre garde-robe, avec une liste commune.",
    },
    expenses: {
      title: "Argent",
      body: "Partagez les frais équitablement et voyez qui doit quoi, dans toutes les devises.",
    },
    preview: {
      trip: "Long week-end à Lisbonne",
      dates: "9 – 12 oct.",
      day: "Aujourd'hui",
      plan1: "Tram 28 jusqu'à Alfama",
      plan2: "Dîner à la taberna",
      weather: "Ensoleillé, 24°",
      split: "Maya a payé le dîner",
      splitAmount: "42 € · partagé en 3",
      packed: "12 sur 15 prêts",
    },
    stepsTitle: "Prêt en trois étapes",
    step1: {
      title: "Créez un voyage",
      body: "Choisissez les dates, les pays et la devise.",
    },
    step2: {
      title: "Invitez vos proches",
      body: "Partagez un lien ou un QR code. Tout le monde prépare ensemble.",
    },
    step3: {
      title: "Partez",
      body: "Le programme, la météo et vos bagages voyagent avec vous.",
    },
    closingTitle: "Où allez-vous ensuite ?",
    closingBody: "Votre prochain voyage est à quelques clics.",
    footer: "Conçu pour ceux qui voyagent ensemble.",
  },
  how: {
    metaTitle: "Comment ça marche",
    metaDescription: "Ce que fait chaque partie de Duffle et comment l'utiliser.",
    heading: "Comment fonctionne Duffle",
    intro: "Duffle réunit tout le voyage au même endroit pour tous ceux qui partent : le programme, la météo, l'argent, les documents et les bagages. Voici ce que fait chaque partie.",
    gettingStarted: "Pour commencer",
    steps: {
      create: {
        title: "Créez un voyage",
        body: "Donnez-lui un nom, des dates, les pays visités et la devise du budget du groupe.",
      },
      group: {
        title: "Réunissez le groupe",
        body: "Invitez par e-mail, ou partagez un lien ou un QR code. Toute personne ayant un compte Duffle peut rejoindre.",
      },
      plan: {
        title: "Planifiez ensemble",
        body: "Ajoutez destinations, vols, hébergements et activités. Tout le monde suit le même programme.",
      },
      pack: {
        title: "Bouclez vos valises",
        body: "Consultez la météo, joignez vos documents et faites vos bagages depuis votre garde-robe avec des suggestions adaptées.",
      },
    },
    insideTrip: "Dans un voyage",
    insideTripBody: "Chaque voyage a ces onglets. Tous les participants peuvent les voir et les modifier.",
    trip: {
      overview: {
        title: "Accueil du voyage",
        body: "Le tableau de bord du voyage : ce qui arrive, l'avancée des bagages, votre solde, une semaine de météo, les voyageurs et l'itinéraire.",
        p1: "Modifiez le voyage depuis sa bannière, et choisissez la saison de la bannière ou laissez-la suivre les dates et lieux du voyage. Les administrateurs peuvent aussi y supprimer le voyage.",
        p2: "Si vous déplacez la date de début, Duffle propose de déplacer aussi les activités, hébergements et destinations. Les vols gardent leurs dates.",
        p3: "Les invitations en attente apparaissent sur votre page Voyages jusqu'à ce que vous les acceptiez ou refusiez.",
      },
      map: {
        title: "Carte",
        body: "Les destinations avec leurs dates, notes et activités, épinglées sur une carte partagée.",
        p1: "Cherchez un lieu par son nom pour l'épingler. Duffle le trouve sur Google Maps.",
        p2: "Ajoutez des activités à une destination et étiquetez-les pour les repérer facilement.",
      },
      weather: {
        title: "Météo",
        body: "Une prévision quotidienne pour chaque destination : température, pluie, vent et conditions.",
        p1: "Les dates à venir utilisent les prévisions, les dates passées la météo enregistrée.",
        p2: "Les étapes que les prévisions n'atteignent pas encore montrent le temps habituel à ces dates, d'après les cinq dernières années.",
        p3: "Ouvrez un jour pour le voir heure par heure : température, pluie, vent, lever et coucher du soleil, et UV.",
        p4: "Les suggestions de bagages utilisent les mêmes prévisions.",
      },
      schedule: {
        title: "Programme",
        body: "Chaque jour du voyage en liste ou en calendrier, avec vols et activités dans l'ordre.",
        p1: "Les activités peuvent avoir horaires, lieux, notes et étiquettes, durer toute la journée ou se répéter certains jours.",
        p2: "Saisissez un numéro de vol et une date, et « Rechercher » remplit la compagnie, les aéroports, les terminaux et les horaires. Un vol avec escale ajoute chaque segment.",
        p3: "Duffle surveille les vols à venir et prévient tous les passagers quand les horaires ou terminaux changent.",
        p4: "Saisissez un vol à la main et Duffle calcule la durée de vol à partir des fuseaux horaires des deux aéroports.",
      },
      stays: {
        title: "Hébergements",
        body: "Hôtels et locations avec dates d'arrivée et de départ, adresse et numéro de confirmation.",
        p1: "Liez chaque hébergement à une destination pour le regrouper avec cette étape.",
        p2: "Enregistrez des liens avec un hébergement, comme sa page de réservation. Un hébergement dont les dates sortent du voyage est signalé pour que vous le corrigiez.",
      },
      money: {
        title: "Argent",
        body: "Dépenses partagées et soldes dans Dépenses, et les coûts prévus avant le voyage dans Budget prévu.",
        p1: "Ajoutez une dépense, choisissez qui a payé et répartissez-la à parts égales, par montants exacts ou en pourcentage.",
        p2: "Payez dans une autre devise et Duffle convertit au taux de change.",
        p3: "Enregistrez un paiement quand quelqu'un règle, et les soldes se mettent à jour.",
        p4: "Les tableaux du Budget prévu couvrent vols, hébergement, voitures et le reste. Importez-les depuis Excel et transformez une ligne en vraie dépense une fois payée.",
        p5: "Répartissez un tableau entre tous, entre des voyageurs choisis ou en pourcentage, saisissez des lignes dans n'importe quelle devise et voyez la part de chacun.",
      },
      documents: {
        title: "Documents",
        body: "Billets, réservations et autres fichiers pour tout le groupe, plus les documents personnels joints par les voyageurs.",
        p1: "Votre passeport et votre pièce d'identité ne sont partagés avec le groupe que si vous les joignez à ce voyage.",
      },
      insurance: {
        title: "Assurance",
        body: "La police de chaque voyageur : assureur, dates, numéro, coût et fichier.",
        p1: "Importez la police et Duffle lit l'assureur, les dates, le numéro et la prime.",
      },
      packing: {
        title: "Bagages",
        body: "Vos sacs et ce qu'il y a dans chacun, plus une liste partagée pour le groupe.",
        p1: "La suggestion de vêtements choisit dans votre garde-robe selon la météo et le programme de chaque jour, et explique pourquoi.",
        p2: "Faites glisser les articles d'un sac à l'autre et cochez-les en les rangeant.",
        p3: "La liste partagée sert aux affaires que chacun doit apporter. Chacun choisit dans lequel de ses bagages va chaque objet et coche sa propre copie.",
      },
      todos: {
        title: "À faire",
        body: "Ce qu’il faut régler avant le voyage, comme l’eSIM ou l’assurance, avec des rappels.",
        p1: "Une tâche est pour tout le monde, chacun cochant la sienne, ou pour une seule personne.",
        p2: "Choisissez combien de jours avant le voyage elle est due. Si les dates du voyage changent, l’échéance suit.",
        p3: "Duffle rappelle la tâche à ceux qui ne l’ont pas faite le jour de l’échéance, et plus tôt si vous ajoutez des rappels, à 9 h heure locale. Ceux qui ne l’ont toujours pas faite reçoivent une dernière relance le premier jour du voyage.",
      },
    },
    yourAccount: "Sur votre compte",
    yourAccountBody: "Ces éléments vous appartiennent et vous suivent dans chaque voyage.",
    account: {
      closet: {
        title: "Garde-robe",
        body: "Vos vêtements et équipements, avec les températures, la météo et les activités de chaque pièce.",
        p1: "Importez une photo et Duffle remplit l'article pour vous.",
        p2: "Votre garde-robe vous suit dans chaque voyage et alimente les suggestions de bagages.",
      },
      documents: {
        title: "Documents",
        body: "Passeports, pièces d'identité et permis restent sur votre compte, privés.",
        p1: "Importez une photo ou un PDF et Duffle lit le type, le nom, le numéro et les dates.",
        p2: "Joignez un document à un voyage seulement quand il en a besoin.",
      },
      notifications: {
        title: "Notifications",
        body: "La cloche affiche les changements de voyage, nouvelles dépenses, invitations et mises à jour de vols.",
        p1: "Activez les alertes push une fois dans le panneau pour les recevoir même quand Duffle est fermée. Chaque appareil s'en souvient, et vous pouvez les désactiver au même endroit à tout moment.",
      },
      app: {
        title: "Installer l'app",
        body: "Ajoutez Duffle à votre écran d'accueil ou à votre bureau : elle s'ouvre dans sa propre fenêtre, comme toute autre app.",
        p1: "Utilisez Installer l'app sur votre page de profil. Sur iPhone, touchez Partager dans Safari, puis Sur l'écran d'accueil.",
        p2: "Sans connexion, Duffle affiche une page hors ligne et recharge vos voyages dès que la connexion revient.",
      },
      profile: {
        title: "Profil",
        body: "Votre photo, vos coordonnées, votre pays de résidence et votre thème, plus la liste de vos voyages.",
        p1: "Votre pays de résidence sert aux drapeaux des destinations de vos voyages.",
        p2: "Choisissez un thème clair, sombre ou système. Chaque appareil retient son propre choix.",
      },
    },
    readingTitle: "Vos fichiers lus pour vous.",
    readingBody: "Partout où vous importez un document, une police, une photo de vêtement ou une feuille Excel, Duffle remplit le formulaire pour vous. Vérifiez avant d'enregistrer.",
    goToTrips: "Voir mes voyages",
  },
};

export default guide;
