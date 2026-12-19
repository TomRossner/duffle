import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const guide: Translation<Messages["guide"]> = {
  landing: {
    eyebrow: "Gruppenreisen entspannt planen",
    heading: "Gemeinsam planen. Jeden Tag genießen.",
    intro: "Ein gemeinsamer Ort für Plan, Karte, Wetter, Packliste und wer wem was schuldet – für alle, die mitkommen.",
    register: "Jetzt planen",
    signIn: "Anmelden",
    features: "Funktionen",
    featuresTitle: "Alles, was die Reise braucht – und nicht mehr",
    featuresIntro: "Jeder Teil von Duffle macht eine Sache gut, und alle auf der Reise sehen dasselbe.",
    map: {
      title: "Karte",
      body: "Jeder Stopp markiert, die Route nur einen Tipp entfernt.",
    },
    schedule: {
      title: "Ablauf",
      body: "Flüge, Unterkünfte und Pläne in einer Zeitleiste, Tag für Tag.",
    },
    weather: {
      title: "Wetter",
      body: "Die Vorhersage für jeden Ort, an den Tagen, an denen du dort bist.",
    },
    documents: {
      title: "Dokumente",
      body: "Pässe, Tickets und Versicherung – griffbereit, wenn du sie brauchst.",
    },
    packing: {
      title: "Packen",
      body: "Taschen aus deinem eigenen Kleiderschrank gepackt, plus eine gemeinsame Liste.",
    },
    expenses: {
      title: "Geld",
      body: "Kosten fair teilen und sehen, wer wem was schuldet – in jeder Währung.",
    },
    preview: {
      trip: "Langes Wochenende in Lissabon",
      dates: "9.–12. Okt.",
      day: "Heute",
      plan1: "Mit der Tram 28 nach Alfama",
      plan2: "Abendessen in der Taberna",
      weather: "Sonnig, 24°",
      split: "Maya hat das Abendessen bezahlt",
      splitAmount: "42 € · durch 3 geteilt",
      packed: "12 von 15 gepackt",
    },
    stepsTitle: "In drei Schritten startklar",
    step1: {
      title: "Reise erstellen",
      body: "Wähle Daten, Länder und Währung.",
    },
    step2: {
      title: "Leute einladen",
      body: "Teile einen Link oder QR-Code. Alle planen zusammen.",
    },
    step3: {
      title: "Los geht's",
      body: "Ablauf, Wetter und Taschen reisen mit dir.",
    },
    closingTitle: "Wohin geht es als Nächstes?",
    closingBody: "Deine nächste Reise ist nur ein paar Tipps entfernt.",
    footer: "Gemacht für Menschen, die zusammen reisen.",
  },
  how: {
    metaTitle: "So funktioniert's",
    metaDescription: "Was jeder Teil von Duffle macht und wie du ihn nutzt.",
    heading: "So funktioniert Duffle",
    intro: "Duffle hält die ganze Reise für alle Mitreisenden an einem Ort: Plan, Wetter, Geld, Dokumente und Gepäck. Das macht jeder Teil.",
    gettingStarted: "Erste Schritte",
    steps: {
      create: {
        title: "Reise erstellen",
        body: "Gib ihr einen Namen, Daten, die Länder, die ihr besucht, und die Währung, in der die Gruppe plant.",
      },
      group: {
        title: "Hol die Gruppe dazu",
        body: "Lade per E-Mail ein oder teile einen Beitrittslink oder QR-Code. Alle mit einem Duffle-Konto können beitreten.",
      },
      plan: {
        title: "Gemeinsam planen",
        body: "Füge Ziele, Flüge, Unterkünfte und Aktivitäten hinzu. Alle arbeiten mit demselben Plan.",
      },
      pack: {
        title: "Packen und los",
        body: "Prüfe die Vorhersage, hänge deine Dokumente an und packe aus deinem Kleiderschrank mit Vorschlägen fürs Wetter.",
      },
    },
    insideTrip: "In einer Reise",
    insideTripBody: "Jede Reise hat diese Tabs. Alle Mitreisenden können sie sehen und bearbeiten.",
    trip: {
      overview: {
        title: "Übersicht",
        body: "Das Dashboard der Reise: was als Nächstes ansteht, der Packfortschritt, dein Saldo, eine Woche Wetter, die Reisenden und die Route.",
        p1: "Bearbeite die Reise über ihr Banner und wähle die Jahreszeit des Banners oder lass sie den Daten und Orten der Reise folgen. Admins können die Reise dort auch löschen.",
        p2: "Verschiebst du das Startdatum, bietet Duffle an, Pläne, Unterkünfte und Ziele mitzuverschieben. Flüge behalten ihre Daten.",
        p3: "Offene Einladungen erscheinen auf deiner Reisen-Seite, bis du sie annimmst oder ablehnst.",
      },
      map: {
        title: "Karte",
        body: "Ziele mit Daten, Notizen und Aktivitäten auf einer gemeinsamen Karte.",
        p1: "Suche einen Ort nach Namen, um ihn zu markieren. Duffle schlägt ihn bei Google Maps nach.",
        p2: "Füge einem Ziel Aktivitäten hinzu und tagge sie, damit sie leicht zu überblicken sind.",
      },
      weather: {
        title: "Wetter",
        body: "Eine Tagesvorhersage für jedes Ziel: Temperatur, Regen, Wind und Wetterlage.",
        p1: "Kommende Tage nutzen die Vorhersage, vergangene das gemessene Wetter.",
        p2: "Halte, die die Vorhersage noch nicht erreicht, zeigen, wie ihre Tage üblicherweise sind, aus den letzten fünf Jahren.",
        p3: "Öffne einen Tag für den stündlichen Verlauf: Temperatur, Regen, Wind, Sonnenauf- und -untergang und UV.",
        p4: "Packvorschläge nutzen dieselbe Vorhersage.",
      },
      schedule: {
        title: "Zeitplan",
        body: "Jeder Reisetag als Liste oder Kalender, mit Flügen und Plänen in Reihenfolge.",
        p1: "Pläne können Zeiten, Orte, Notizen und Tags haben, ganztägig sein oder sich an gewählten Wochentagen wiederholen.",
        p2: "Gib Flugnummer und Datum ein, und „Suchen“ füllt Airline, Flughäfen, Terminals und Zeiten aus. Ein Flug mit Zwischenstopp fügt jede Teilstrecke hinzu.",
        p3: "Duffle prüft kommende Flüge laufend und benachrichtigt alle an Bord, wenn sich Zeiten oder Terminals ändern.",
        p4: "Trägst du einen Flug von Hand ein, berechnet Duffle die Flugzeit aus den Zeitzonen beider Flughäfen.",
      },
      stays: {
        title: "Unterkünfte",
        body: "Hotels und Ferienwohnungen mit An- und Abreise, Adresse und Bestätigungsnummer.",
        p1: "Verknüpfe jede Unterkunft mit einem Ziel, damit sie bei diesem Halt steht.",
        p2: "Speichere Links zu einer Unterkunft, etwa ihre Buchungsseite. Liegen ihre Daten außerhalb der Reise, wird sie markiert, damit du sie korrigieren kannst.",
      },
      money: {
        title: "Geld",
        body: "Geteilte Ausgaben und Salden unter Ausgaben, die vor der Reise geplanten Kosten unter Budgetplan.",
        p1: "Füge eine Ausgabe hinzu, wähle, wer bezahlt hat, und teile gleichmäßig, nach Beträgen oder Prozent.",
        p2: "Zahle in einer anderen Währung, und Duffle rechnet zum Wechselkurs um.",
        p3: "Erfasse eine Zahlung, wenn jemand ausgleicht, und die Salden aktualisieren sich.",
        p4: "Tabellen im Budgetplan erfassen Flüge, Unterkünfte, Autos und alles andere. Importiere sie aus Excel und mach aus einer Zeile eine echte Ausgabe, sobald sie bezahlt ist.",
        p5: "Teile eine Tabelle zwischen allen, ausgewählten Reisenden oder nach Prozent, gib Zeilen in jeder Währung ein und sieh den Anteil jedes Reisenden.",
      },
      documents: {
        title: "Dokumente",
        body: "Tickets, Buchungen und andere Dateien für die ganze Gruppe, dazu persönliche Dokumente der Reisenden.",
        p1: "Dein Pass und Ausweis werden nur geteilt, wenn du sie an diese Reise anhängst.",
      },
      insurance: {
        title: "Versicherung",
        body: "Die Police jeder Person: Versicherer, Daten, Nummer, Kosten und Datei.",
        p1: "Lade die Police hoch, und Duffle liest Versicherer, Daten, Nummer und Prämie aus.",
      },
      packing: {
        title: "Packen",
        body: "Deine Taschen und was hineinkommt, dazu eine gemeinsame Liste für die Gruppe.",
        p1: "Kleidungsvorschläge wählen Teile aus deinem Schrank passend zu Vorhersage und Tagesplänen und erklären, warum.",
        p2: "Zieh Teile zwischen Taschen und hake sie beim Packen ab.",
        p3: "Die gemeinsame Liste ist für Dinge, die alle mitbringen sollten. Alle wählen, in welche ihrer Taschen ein Gegenstand kommt, und haken ihre eigene Kopie ab.",
      },
      todos: {
        title: "To-dos",
        body: "Was vor der Reise erledigt werden muss, wie eSIM oder Versicherung, mit Erinnerungen.",
        p1: "Ein To-do gilt für alle, und jede Person hakt ihr eigenes ab, oder für eine bestimmte Person.",
        p2: "Lege fest, wie viele Tage vor der Reise es fällig ist. Ändern sich die Reisedaten, wandert das Datum mit.",
        p3: "Duffle erinnert alle, die es noch nicht erledigt haben, am Fälligkeitstag und mit zusätzlichen Erinnerungen auch früher, um 9:00 Uhr Ortszeit. Wer dann noch nicht fertig ist, bekommt am ersten Reisetag eine letzte Erinnerung.",
      },
    },
    yourAccount: "In deinem Konto",
    yourAccountBody: "Diese gehören dir und begleiten dich auf jede Reise.",
    account: {
      closet: {
        title: "Kleiderschrank",
        body: "Deine Kleidung und Ausrüstung, mit Temperaturen, Wetter und Aktivitäten für jedes Teil.",
        p1: "Lade ein Foto hoch, und Duffle füllt das Teil für dich aus.",
        p2: "Dein Kleiderschrank begleitet dich auf jede Reise und liefert die Packvorschläge.",
      },
      documents: {
        title: "Dokumente",
        body: "Pässe, Ausweise und Führerscheine bleiben privat in deinem Konto.",
        p1: "Lade ein Foto oder PDF hoch, und Duffle liest Art, Name, Nummer und Daten aus.",
        p2: "Hänge ein Dokument nur an eine Reise an, wenn sie es braucht.",
      },
      notifications: {
        title: "Benachrichtigungen",
        body: "Die Glocke zeigt Reiseänderungen, neue Ausgaben, Einladungen und Flugupdates.",
        p1: "Schalte Push-Benachrichtigungen einmal im Panel ein, um sie auch bei geschlossenem Duffle zu bekommen. Jedes Gerät merkt sich das, und du kannst sie dort jederzeit ausschalten.",
      },
      app: {
        title: "App installieren",
        body: "Füge Duffle zu deinem Startbildschirm oder Desktop hinzu – dann öffnet es sich wie jede andere App in einem eigenen Fenster.",
        p1: "Nutze App installieren auf deiner Profilseite. Auf dem iPhone tippst du in Safari auf Teilen und dann auf Zum Home-Bildschirm.",
        p2: "Ohne Verbindung zeigt Duffle eine Offline-Seite und lädt deine Reisen neu, sobald du wieder online bist.",
      },
      profile: {
        title: "Profil",
        body: "Dein Foto, deine Kontaktdaten, dein Heimatland und dein Design, dazu eine Liste deiner Reisen.",
        p1: "Dein Heimatland bestimmt die Zielflaggen deiner Reisen.",
        p2: "Wähle ein helles, dunkles oder System-Design. Jedes Gerät merkt sich seine eigene Wahl.",
      },
    },
    readingTitle: "Dateien werden für dich gelesen.",
    readingBody: "Wo immer du ein Dokument, eine Police, ein Kleidungsfoto oder eine Excel-Tabelle hochlädst, füllt Duffle das Formular für dich aus. Prüfe es vor dem Speichern.",
    goToTrips: "Zu meinen Reisen",
  },
};

export default guide;
