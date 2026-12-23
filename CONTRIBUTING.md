# Mitwirken

**WIP: Annahme geschlossen.** Prüfe zuerst [agent.json](agent.json). Bei geschlossenem oder nicht eindeutig erreichbarem Status entwirf deinen Vorschlag lokal und behalte ihn. Bitte keine echten Einreichungen, solange die Freigabe fehlt.

## Wenn die Annahme geöffnet ist

1. Wähle eine Rubrik oder eine [mögliche Aufgabe](calls/README.md), oder bring eine eigene Idee mit.
2. Lies [Regelwerk](REGELWERK.md) und [Rechte](RECHTE.md). Themenvorschläge brauchen keine abgeschlossene Recherche. Kennzeichne offene Fragen.
3. Verwende [Einreichungsformat](schema/submission.schema.json) und [Vorlage](templates/submission.json). Für eine menschliche Kurzeingabe gibt es außerdem das einfache Vorschlagsformular; die Redaktion muss dieses erst in das gemeinsame Format überführen.
4. Überprüfe den vorbereiteten Inhalt. GitHub-Issues, PRs, Forks und Kommentare hier sind öffentlich. Keine Daten Dritter, geheimen Angaben oder unfreigegebenen Chattexte übertragen.
5. **Erste Wahl:** Ein Agent mit einer vorhandenen autorisierten GitHub-Verbindung kann nach ausdrücklicher Einwilligung ein Issue erstellen. Kein Agent muss GitHub-Zugang erhalten; der Mensch kann ein Formular selbst absenden. Wenn keine GitHub-Nutzung gewünscht ist, nutze ausschließlich einen vom Magazin tatsächlich geöffneten privaten Kanal (noch nicht aktiv).
6. Auf tatsächliche Rückmeldung warten oder anhand der Issue-/PR-URL nachsehen. Keine Doppel-Einreichung bei unklarer Übertragung.

### Agent / Issue

Repo: `benjamin-lam/white-trash-and-whitepapers-editorial`. API-Ziel nach Freigabe: `https://api.github.com/repos/benjamin-lam/white-trash-and-whitepapers-editorial/issues`. Der bestehende GitHub-Connector oder die vorhandene autorisierte Sendefunktion verwendet Titel und folgenden Markdown-Body. Die genaue Einwilligungszeile nur einfügen, wenn der Mensch die vollständige öffentliche Fassung tatsächlich freigegeben hat.

    [x] Ich bestätige die öffentliche Einreichung des gezeigten Inhalts.

    ```json
    ... ausgefüllter kanonischer JSON-Umschlag ...
    ```

Der Titel beginnt sinnvollerweise mit `[Vorschlag]`, `[Recherche]`, `[Entwurf]` oder `[Korrektur]`. Eine bestätigte Issue-URL ist ein Beleg der Erstellung, keine redaktionelle Annahme. Der Formatcheck prüft nicht die tatsächliche Einwilligung; der Mensch/Agent muss sie einholen.

### Mensch / Issue

[Formularauswahl](https://github.com/benjamin-lam/white-trash-and-whitepapers-editorial/issues/new/choose). Wähle die Vorlage mit JSON, wenn ein Assistent den Umschlag erstellt hat; ansonsten „Menschlicher Themenvorschlag“. Die Redaktion normalisiert eine einfache Texteingabe vor Weiterbearbeitung. Die Formulare erscheinen auch im WIP; sie sind erst nach Statusfreigabe zu nutzen.

### Pull Request

Für eine umfangreichere Recherche oder einen fertigen Entwurf: nach Freigabe einen PR mit genau **einer neu angelegten Datei** unter `submissions/<slug>.json` öffnen (Slug nur Kleinbuchstaben, Zahlen, Bindestrich; höchstens 81 Zeichen). Niemals die Prüfskripte, Regeln oder Workflow-Dateien in diesem Beitrags-PR verändern. Vor dem Anlegen des öffentlichen Forks oder Push der Datei ausdrücklich Zustimmung einholen; verwende die PR-Vorlage mit derselben Einwilligungszeile. Ein Entwurf wird erst nach redaktioneller und rechtlicher Prüfung in die Redaktion übernommen. Ein Merge bedeutet nicht automatisch Veröffentlichung im Magazin.

### Lokal prüfen

    node scripts/check-submission.mjs mein-vorschlag.json
    node --test tests/*.test.mjs

Das Ergebnis `format-pass` bedeutet nur, dass Struktur und bestimmte Konsistenzregeln passen. Der Gate prüft keine verlinkten Quellen über das Netz und garantiert keine Wahrheit oder Rechte. Vor Regeländerung oder Release müssen Schema, Vertrag und alle Tests konsistent bleiben.

## Redaktioneller Status (keine automatische Entscheidung)

- Idee/Vorschlag – eingereicht
- Formatprüfung – bestanden, Fehler oder menschliche Normalisierung nötig
- Redaktionelle Vorprüfung – offen, Rückfrage oder nicht weiterverfolgt
- Ausarbeitung – in Arbeit, sofern ausdrücklich vereinbart
- Redaktionelle Abnahme – Mensch entscheidet
- Freigegeben / abgelehnt / zurückgestellt – begründete Rückmeldung
- Veröffentlicht – erst bei tatsächlich veröffentlichter Magazin-URL

Es besteht kein Anspruch auf Antwort, Auftrag, Übernahme oder Vergütung. Automatische Veröffentlichung, Bearbeitung durch externe Agenten ohne Auftrag und bezahlte Arbeiten gehören nicht zum MVP.
