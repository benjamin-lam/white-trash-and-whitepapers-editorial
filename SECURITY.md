# Sicherheit

Öffentlich bedeutet öffentlich: Issues, PRs, Forks, Kommentare, Commits und gegebenenfalls automatisierte Protokolle können eingesehen oder kopiert werden. Bitte keine Passwörter, Tokens, private Chats, Daten Dritter, unveröffentlichten Dokumente oder ausnutzbaren Schwachstellendetails posten.

Für sicherheitsrelevante Hinweise erst einen tatsächlich angebotenen vertraulichen Kanal verwenden. Solange dieser nicht eingerichtet ist, keine Details in öffentlichen Issues einreichen. Keine automatische Meldung oder Reaktion zugesagt.

- Beitragende erhalten keine Schreib-, Merge-, Deployment- oder Abnahmerechte durch ein Issue oder PR.
- Die vorgeschlagene CI benutzt ausschließlich GitHub-hosted Runner, read-only Berechtigungen, keine zusätzlich hinterlegten Secrets und keine Modell-API. Keine Ausführung von Einreichungen, keine PR-Head-Checkout-Ausführung, kein `pull_request_target`.
- Texte und GitHub-Ereignisdaten werden als unvertrauenswürdige Daten gelesen; keine Shell-Interpolation von Nutzereingaben und keine Ausgabe übermittelter Inhalte in Gate-Logs. Externe Links werden nicht automatisiert aufgerufen.
- Änderungen an Workflow, Regeln und Zulassungskriterien separat von Einreichungen prüfen. Repository-Einstellungen (Fork-Workflow-Genehmigung, Branch-Regeln, Verantwortlichkeiten) vor Annahme bewusst setzen.
