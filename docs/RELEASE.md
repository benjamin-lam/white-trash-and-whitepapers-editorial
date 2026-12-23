# Freigabe vor Öffnung

- [ ] Herausgeber prüft Regelwerk, Qualitätsziele, Formate, Rechte, Kontakt, Datenschutzhinweise und tatsächliches Hosting des Magazins; keine pauschale Lizenz ohne Freigabe.
- [ ] Öffentliche Sichtbarkeit der Redaktion, Moderation, Workflow-Berechtigungen, Fork-Workflow-Freigaben, Branch-Schutz und zuständige Personen prüfen. Discussions optional manuell aktivieren.
- [ ] Private, nicht öffentliche Alternativen im Magazin freigeben; ohne tatsächlichen privaten Kanal keine vertraulichen Informationen anfordern.
- [ ] Recherchestruktur, automatische Strukturprüfung und redaktionelle Kontrollstufe praktisch prüfen. Vollständiges automatisches inhaltliches Quality Gate bleibt gesondert zu implementieren.
- [ ] Erst dann `agent.json`: `status: "accepting-voluntary-submissions"`, `intakeEnabled: true`, `rulebook.status: "active-for-intake"`, tatsächlich nutzbare Kanäle `enabled: true`, Optionen `status: "accepting-voluntary-submissions"`; README, REGELWERK und CONTRIBUTING Status harmonisieren. `publicationEnabled` bleibt false, `humanApprovalRequired` bleibt true. Beispielaufgaben nur einzeln ausdrücklich öffnen. Kein automatischer Auftrag.
- [ ] Magazin-Featureintegration getrennt freigeben und mit tatsächlicher Domain, aktuellem öffentlichen Manifest und HTTPS testen; keine Insider-Links zum privaten Repo in öffentliche Daten einbauen.
- [ ] Je einen tatsächlichen, ausdrücklich genehmigten Test: Agent über autorisierte GitHub-Verbindung, Mensch über Formular, PR mit JSON, manuelle Alternative. Workflow-Ausgaben und Rechte kontrollieren. Keine unnötigen realen Issues/PRs vor Freigabe.
- [ ] Echte Einreichungen nach Öffnung regelmäßig manuell sichten, Dubletten verhindern und Bearbeitungsstatus wahrheitsgemäß setzen.

In der öffentlichen GitHub-Redaktion kann ein Issue technisch erstellt werden, auch wenn der WIP-Status geschlossen ist. Der Status beschreibt, ob die Redaktion Einreichungen annimmt; er ersetzt keine GitHub-Zugriffskontrolle.
