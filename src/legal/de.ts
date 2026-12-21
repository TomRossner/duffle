import type { LegalText } from "./types";

const de: LegalText = {
  updated: "Zuletzt aktualisiert am {date}",
  draft: "Entwurf zur Prüfung. Die markierten Stellen müssen noch ausgefüllt werden.",
  missing: { operator: "dein Name oder deine Firma", email: "Kontakt-E-Mail", country: "dein Land" },
  translationNote: "Dies ist eine Übersetzung. Bei Abweichungen gilt die englische Fassung, soweit das Gesetz es zulässt.",
  privacy: {
    title: "Datenschutzerklärung",
    description: "Was Packstork über dich speichert, wer sonst damit zu tun hat und wie du es löschen lässt.",
    intro:
      "Packstork speichert, was du und deine Gruppe eingeben, um eure Reise zu planen. Es gibt keine Werbung und keine Analyse- oder Tracking-Tools, und wir verkaufen deine Daten nicht.",
    sections: [
      {
        title: "Wer verantwortlich ist",
        body: [
          "Verantwortlich für Packstork und dafür, wie deine Daten verwendet werden, ist {operator} („Verantwortlicher“ im Sinne des europäischen Rechts). Bei Fragen oder Anliegen zu deinen Daten schreib an {email}.",
        ],
      },
      {
        title: "Was wir speichern",
        body: [
          [
            "<b>Dein Konto:</b> Name, E-Mail-Adresse und, falls du eines nutzt, dein Passwort in unkenntlicher (gehashter) Form. Bei der Registrierung fragen wir nach deinem Geburtsdatum, um zu prüfen, ob du alt genug bist. Bei der Registrierung per E-Mail fragen wir außerdem nach Geschlecht, Telefonnummer, Land, Stadt und Adresse.",
            "<b>Freiwillige Angaben:</b> ein Profilfoto, die Länder deiner Reisepässe und deine Angaben zu PayPal, Bit oder PayBox, damit andere dir Geld zurückzahlen können.",
            "<b>Deine Reisen:</b> Orte, Daten, Flüge, Unterkünfte, Transport, Aktivitäten, Kosten und wer wem etwas schuldet, To-dos, Packlisten und die E-Mail-Adressen, die du einlädst.",
            "<b>Dateien, die du hochlädst:</b> Reisepässe, Ausweise, Visa und andere Dokumente, Versicherungspolicen, Belege und Fotos aus dem Kleiderschrank, dazu Angaben wie Dokumentnummern und Ablaufdaten.",
            "<b>Was du den Reiseplaner und den Assistenten fragst</b> und was sie antworten.",
            "<b>Technische Daten:</b> deine Sprache und Zeitzone, die Adresse, die uns dein Browser für Benachrichtigungen gibt, wenn du sie einschaltest, und Serverprotokolle mit deiner IP-Adresse, deinem Browser und den aufgerufenen Seiten.",
          ],
          "Einiges davon kann sensibel sein. Eine Police oder ein Beleg kann zum Beispiel etwas über deine Gesundheit verraten. Lade nur hoch, was hier gespeichert werden soll.",
        ],
      },
      {
        title: "Anmeldung mit Google",
        body: [
          "Wenn du dich mit Google anmeldest, erhalten wir deinen Namen und deine E-Mail-Adresse und nutzen sie nur, um dein Konto anzulegen und dich anzumelden. Wir erhalten weder dein Google-Passwort noch Zugriff auf Gmail, Kalender, Drive oder deine Kontakte.",
        ],
      },
      {
        title: "Wofür wir sie nutzen",
        body: [
          [
            "<b>Um dir die App bereitzustellen, für die du dich registriert hast:</b> dein Konto, deine Reisen, Erinnerungen und das Teilen mit deiner Gruppe.",
            "<b>Damit alles sicher ist und funktioniert:</b> Protokolle, Backups und Grenzen für wiederholte Anmeldeversuche. Das ist unser berechtigtes Interesse.",
            "<b>Weil du dich dafür entschieden hast:</b> Benachrichtigungen und die freiwilligen Angaben oben. Du kannst Benachrichtigungen jederzeit ausschalten und diese Angaben jederzeit löschen.",
          ],
        ],
      },
      {
        title: "Wer sie sehen kann",
        body: [
          [
            "<b>Alle auf deiner Reise</b> sehen deinen Namen, dein Foto, deine Passländer, die Zahlungsangaben, die du nicht ausgeblendet hast, und alles, was zur Reise hinzugefügt wurde, auch Dokumente, Belege und Kosten. Deine Telefonnummer, deine Privatadresse und dein Geburtsdatum sehen sie nicht.",
            "<b>Deine eigenen Dokumente und dein Kleiderschrank</b> sind privat. Ein Dokument, das du zu einer Reise hinzufügst, können alle auf dieser Reise öffnen.",
            "<b>Alle mit dem Familienlink einer Reise</b> sehen eine Seite nur zum Lesen, mit Vornamen, Orten, gebuchten Flügen und Unterkünften und den Tagesplänen. Kosten, Dokumente, Notizen und Buchungsnummern fehlen dort. Admins der Reise können den Link abschalten.",
            "<b>Alle mit deinem Kalenderlink</b> sehen die Termine darin. Behalte ihn also für dich.",
            "<b>Wer den Server betreibt,</b> hat technisch Zugriff auf gespeicherte Daten und nutzt ihn nur, um Probleme zu beheben, deine Anliegen zu bearbeiten oder gesetzliche Pflichten zu erfüllen.",
          ],
        ],
      },
      {
        title: "Dienste, mit denen Packstork arbeitet",
        body: [
          "Jeder Dienst erhält nur, was er braucht:",
          [
            "<b>Hostinger</b> betreibt den Server mit Datenbank, hochgeladenen Dateien und Backups in Frankreich.",
            "<b>Resend</b> verschickt E-Mails zu deinem Konto, etwa den Link zur Bestätigung deiner Adresse.",
            "<b>Neon</b> verbindet uns mit KI-Modellen von Google und Anthropic. Mehr dazu im nächsten Abschnitt.",
            "<b>Google</b> liefert Anmeldung, Karten, Ortssuche und Airline-Logos. Karten und Logos lädt dein Browser direkt, deshalb erhält Google deine IP-Adresse. Dafür gilt die <googlePrivacy>Datenschutzerklärung von Google</googlePrivacy>.",
            "<b>Tavily</b> erhält die Websuchen, die Reiseplaner und Assistent ausführen.",
            "<b>AeroDataBox (über RapidAPI)</b> erhält Flugnummern, Flughäfen und Daten. <b>Open-Meteo</b> erhält die Koordinaten eines Ortes und Daten. <b>Frankfurter</b> erhält Währungscodes. <b>DuckDuckGo</b> erhält den Namen einer Website, die du verlinkst, um ihr Symbol zu finden. Keiner dieser Dienste erfährt, wer du bist.",
            "<b>Der Hersteller deines Browsers,</b> etwa Google, Apple oder Mozilla, stellt Benachrichtigungen zu, wenn du sie einschaltest.",
          ],
          "Wenn du ein Kleidungsfoto über eine Webadresse hinzufügst, lädt dein Browser es von dieser Website. Einige dieser Unternehmen sitzen außerhalb deines Landes, auch in den USA, wo andere Datenschutzgesetze gelten können als bei dir.",
        ],
      },
      {
        title: "Wie KI eingesetzt wird",
        body: [
          [
            "<b>Dateien lesen:</b> Wenn du ein Ausweisdokument, eine Versicherungspolice, einen Beleg oder ein Kleidungsfoto hinzufügst, kann die ganze Datei an ein KI-Modell gehen, das das Formular für dich ausfüllt. Das gilt auch für Scans von Reisepässen und für Budget-Tabellen, die du importierst.",
            "<b>Planen:</b> Der Reiseplaner erhält die Reise, die du beschreibst. Der Assistent erhält deine Frage und die Pläne der Reise, dazu die Zahl der Reisenden, aber weder Namen noch E-Mail-Adressen.",
            "<b>Packen:</b> Kleidungsvorschläge nutzen die Liste deines Kleiderschranks, das Wetter und deine Pläne.",
          ],
          "Die KI füllt nur Formulare aus und macht Vorschläge. Du entscheidest, was gespeichert wird, und sie trifft keine Entscheidungen über dich.",
        ],
      },
      {
        title: "Cookies und Speicher auf deinem Gerät",
        body: [
          "Wir nutzen Cookies, damit du angemeldet bleibst und um uns Sprache, Design und ein paar Anzeigeoptionen zu merken. Keines dient der Werbung. Auch dein Browser merkt sich einige Einstellungen und hält eine Offline-Kopie laufender oder bald beginnender Reisen samt ihren Dokumenten bereit. Diese Kopie wird beim Abmelden gelöscht. Melde dich auf gemeinsam genutzten Geräten also ab.",
        ],
      },
      {
        title: "Wie lange wir Daten aufbewahren",
        body: [
          [
            "<b>Dein Konto und deine Reisen:</b> bis du sie löschst. Was du löschst, verschwindet sofort aus der App.",
            "<b>Hochgeladene Dateien:</b> bis du sie löschst oder ersetzt oder die Reise oder das Konto löschst, zu dem sie gehören.",
            "<b>Backups:</b> etwa zwei Wochen. So lange bleiben gelöschte Daten und Dateien dort noch erhalten.",
            "<b>Protokolle des Webservers:</b> etwa zwei Wochen.",
          ],
        ],
      },
      {
        title: "Dein Konto löschen",
        body: [
          "Du kannst dein Konto über das Menü in deinem Profil löschen. Reisen, die dir gehören, gehen an eine andere Person auf der Reise über, zusammen mit den Dokumenten und Policen, die du dort hinzugefügt hast. Ist sonst niemand auf einer Reise, wird sie gelöscht.",
          "Dein Profil, deine Dokumente, dein Kleiderschrank, deine Packlisten, gespeicherte Reisepläne und Fragen an den Assistenten werden samt ihren Dateien gelöscht. Hast du Kosten mit anderen geteilt, bleiben diese Kosten erhalten, damit die Salden stimmen, unter dem Namen „Deleted traveler“ (gelöschte Person) und ohne deine Profilangaben.",
        ],
      },
      {
        title: "Deine Rechte",
        body: [
          "Die meisten deiner Daten kannst du in der App ansehen und ändern. Je nach Wohnort hast du vielleicht auch das Recht, eine Kopie zu erhalten, sie berichtigen oder löschen zu lassen, ihre Nutzung einzuschränken oder ihr zu widersprechen oder sie zu einem anderen Dienst mitzunehmen. Schreib an {email}, wir antworten innerhalb eines Monats. Du kannst dich auch bei der Datenschutzbehörde deines Landes beschweren.",
        ],
      },
      {
        title: "Sicherheit",
        body: [
          "Verbindungen sind verschlüsselt, Passwörter werden gehasht, und Dateien lassen sich nur von Personen öffnen, die sie sehen dürfen. Kein Dienst ist vollkommen sicher. Gefährdet ein Vorfall deine Daten, informieren wir dich und die Behörden, wie es das Gesetz verlangt.",
        ],
      },
      {
        title: "Kinder",
        body: [
          "Konten sind für Personen ab 16 Jahren. Das prüfen wir anhand des Geburtsdatums, das du bei der Registrierung angibst. Wenn du Angaben oder Dokumente eines Kindes hinzufügst, das mitreist, dann nur als Elternteil oder sorgeberechtigte Person oder mit deren Erlaubnis.",
        ],
      },
      {
        title: "Änderungen",
        body: [
          "Wenn sich diese Erklärung ändert, aktualisieren wir das Datum oben und informieren dich bei wichtigen Änderungen in der App oder per E-Mail. Siehe auch die <terms>Nutzungsbedingungen</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Nutzungsbedingungen",
    description: "Die Regeln für die Nutzung von Packstork und was du davon erwarten kannst.",
    intro:
      "Diese Bedingungen sind eine Vereinbarung zwischen dir und {operator} über die Nutzung von Packstork. Wenn du ein Konto anlegst oder die App nutzt, stimmst du ihnen zu.",
    sections: [
      {
        title: "Was Packstork ist",
        body: [
          "Packstork hilft Gruppen, gemeinsam Reisen zu planen: Orte, Buchungen, Kosten, Dokumente und Packen. Die Nutzung ist kostenlos. Packstork ist weder Reisebüro noch Versicherung oder Bank. Es bucht keine Reisen, verkauft keine Versicherungen und überweist kein Geld.",
        ],
      },
      {
        title: "Dein Konto",
        body: [
          [
            "Du musst mindestens 16 Jahre alt sein.",
            "Mach richtige Angaben und nutze eine E-Mail-Adresse, die dir gehört.",
            "Behalte dein Passwort für dich. Sag uns Bescheid, wenn du glaubst, dass jemand anderes dein Konto benutzt hat.",
            "Du kannst dein Konto jederzeit in deinem Profil löschen.",
          ],
        ],
      },
      {
        title: "Gemeinsam planen",
        body: [
          "Was du zu einer Reise hinzufügst, teilst du mit allen auf dieser Reise. Sie können vieles davon nutzen, ändern oder entfernen. Admins der Reise können Leute einladen und entfernen, den Familienlink teilen und die Reise löschen. Lade Leute ein, denen du vertraust, und überlege kurz, bevor du ein Dokument zu einer Reise hinzufügst.",
        ],
      },
      {
        title: "Was du hinzufügst",
        body: [
          "Deine Inhalte gehören dir. Du erlaubst uns, sie zu speichern, zu kopieren, zu verarbeiten und anzuzeigen, aber nur soweit es nötig ist, um Packstork für dich und deine Gruppe zu betreiben, wie in der <privacy>Datenschutzerklärung</privacy> beschrieben.",
          "Füge nur hinzu, was du teilen darfst. Hol dir die Erlaubnis, bevor du Dokumente oder persönliche Angaben einer anderen Person hinzufügst.",
        ],
      },
      {
        title: "Fairer Umgang",
        body: [
          "Bitte unterlasse Folgendes:",
          [
            "gegen Gesetze verstoßen oder etwas hochladen, das illegal oder schädlich ist oder anderen gehört und ohne deren Erlaubnis geteilt wird",
            "versuchen, auf Konten, Reisen oder Dateien zuzugreifen, die nicht mit dir geteilt sind",
            "den Dienst stören, seine Grenzen umgehen oder automatisiert Daten daraus sammeln",
            "damit Spam verschicken oder andere belästigen",
          ],
        ],
      },
      {
        title: "Vor der Reise prüfen",
        body: [
          "Flugzeiten, Wetter, Wechselkurse, Preise, Karten, Hinweise zu Visum und Einreise und KI-Vorschläge stammen aus anderen Quellen oder von automatischen Werkzeugen. Sie können falsch, unvollständig oder veraltet sein. Kläre alles Wichtige mit der Airline, deiner Unterkunft, deiner Versicherung oder der Botschaft des Landes, bevor du buchst oder losreist.",
          "Das gilt auch für Erinnerungen und für Angaben, die aus deinen Dateien gelesen wurden. Prüfe sie, und verlass dich nicht auf Packstork als einzige Kopie eines Dokuments oder einzige Erinnerung an eine Frist.",
        ],
      },
      {
        title: "Geld zwischen Reisenden",
        body: [
          "Salden zeigen, was deine Gruppe eingetragen hat. Zahlungen untereinander laufen außerhalb von Packstork, über Dienste wie PayPal, Bit oder PayBox und zu deren Bedingungen. Prüfe Person und Betrag, bevor du zahlst. Uneinigkeiten über Kosten klärt deine Gruppe unter sich.",
        ],
      },
      {
        title: "Dienste anderer Unternehmen",
        body: [
          "Packstork verlinkt und nutzt Dienste, auf die wir keinen Einfluss haben, etwa Buchungsseiten. Wenn du sie nutzt, gelten deren Bedingungen. Karten und Ortssuche kommen von Google. Wenn du sie nutzt, akzeptierst du also auch die <mapsTerms>Nutzungsbedingungen von Google Maps</mapsTerms> und die <googlePrivacy>Datenschutzerklärung von Google</googlePrivacy>.",
        ],
      },
      {
        title: "Verfügbarkeit und Änderungen der App",
        body: [
          "Wir bemühen uns, dass Packstork gut läuft, können aber nicht versprechen, dass es immer verfügbar und fehlerfrei ist oder jede Funktion behält. Falls wir es einstellen, versuchen wir, dir rechtzeitig Bescheid zu geben, damit du sichern kannst, was du brauchst.",
        ],
      },
      {
        title: "Ende des Zugangs",
        body: [
          "Wir können ein Konto sperren oder schließen, das gegen diese Bedingungen verstößt oder andere gefährdet. Wenn möglich, nennen wir dir den Grund, und du kannst uns schreiben, wenn du das für einen Fehler hältst.",
        ],
      },
      {
        title: "Unsere Verantwortung",
        body: [
          "Packstork wird so bereitgestellt, wie es ist. Soweit das Gesetz es zulässt, haften wir nicht für indirekte Schäden oder für Schäden wie verpasste Flüge, verweigerte Einreise, Buchungskosten oder Zahlungen zwischen Reisenden, die daraus entstehen, dass du dich auf die App verlässt.",
          "Nichts davon beschränkt eine Haftung, die gesetzlich nicht beschränkt werden darf, etwa für Betrug oder für Schäden durch grobe Fahrlässigkeit, oder nimmt dir Rechte, die du als Verbraucher hast.",
        ],
      },
      {
        title: "Recht und Streitfälle",
        body: [
          "Für diese Bedingungen gilt das Recht des folgenden Landes: {country}. Als Verbraucher behältst du außerdem den Schutz des Landes, in dem du lebst. Bitte schreib zuerst uns, damit wir versuchen können, die Sache zu klären.",
        ],
      },
      {
        title: "Änderungen und Kontakt",
        body: [
          "Wir können diese Bedingungen aktualisieren. Dann ändern wir das Datum oben und informieren dich in der App oder per E-Mail, bevor eine wichtige Änderung in Kraft tritt. Bist du nicht einverstanden, kannst du die Nutzung beenden und dein Konto löschen. Fragen? Schreib an {email}.",
        ],
      },
    ],
  },
};

export default de;
