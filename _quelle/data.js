/* Beispieldaten für den Prototyp. Alles erfunden. */
var TODAY = new Date(2026, 11, 12);
function D(y, m, d) { return new Date(y, m - 1, d); }

var ME = { name: 'Dejan', role: 'Pilot E-Jet E1/E2', group: 'Cockpit', base: 'Basis ZRH', staff: 'P-10482' };

var COURSES = [
  { id: 'sec', t: 'Aviation Security', sub: 'Bedrohungen erkennen, Zugang zum Cockpit, Meldewege', type: 'Recurrent', every: '12 Monate', groups: ['Alle'], due: D(2027, 1, 9), dur: 30, fmt: ['video', 'test'], motif: 'shield', c: ['#C8022B', '#E4032E'], mine: true, prog: 0 },
  { id: 'winter', t: 'Winter Operations 2026/27', sub: 'Enteisung, Holdover-Zeit und Anti-Icing-Code', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit', 'Ground'], due: D(2026, 12, 20), dur: 50, fmt: ['video', 'slides', 'exercise', 'manual', 'test'], motif: 'snow', c: ['#2A3138', '#4A545C'], mine: true, prog: 0, playable: true },
  { id: 'omarev', t: 'OM-A Revision 14: Was ist neu', sub: 'Die drei Änderungen in zehn Minuten', type: 'Einmalig', groups: ['Cockpit', 'Kabine'], due: D(2027, 1, 31), dur: 10, fmt: ['video', 'manual'], motif: 'doc', c: ['#1E2327', '#40494F'], mine: true, prog: 0 },
  { id: 'dg', t: 'Dangerous Goods', sub: 'Gefahrgutklassen, versteckte Gefahrgüter, Lithiumbatterien', type: 'Recurrent', every: '24 Monate', groups: ['Alle'], due: D(2027, 2, 15), dur: 45, fmt: ['video', 'slides', 'test'], motif: 'hazard', c: ['#5E676D', '#848687'], mine: true, prog: 0 },
  { id: 'crm', t: 'CRM Refresher 2027', sub: 'Threat and Error Management, Kommunikation, Entscheiden', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit', 'Kabine'], due: D(2027, 2, 28), dur: 60, fmt: ['video', 'slides', 'test'], motif: 'people', c: ['#C8022B', '#E4032E'], mine: true, prog: 0 },
  { id: 'septh', t: 'SEP-Theorie 2027', sub: 'Vorbereitung auf den SEP-Präsenztag: Notausrüstung, Abläufe, Test', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit', 'Kabine'], due: D(2027, 1, 11), dur: 40, fmt: ['video', 'slides', 'test'], motif: 'exit', c: ['#2A3138', '#4A545C'], mine: true, prog: 0 },

  { id: 'sep', t: 'Safety & Emergency Procedures', sub: 'Notausrüstung, Evakuierung, Feuerbekämpfung', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit', 'Kabine'], done: D(2026, 3, 18), until: D(2027, 3, 31), dur: 90, fmt: ['video', 'slides', 'test'], motif: 'exit', c: ['#2A3138', '#4A545C'], mine: true },
  { id: 'fat', t: 'Fatigue Management', sub: 'Ermüdung erkennen und melden', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit', 'Kabine'], done: D(2026, 6, 2), until: D(2027, 6, 30), dur: 40, fmt: ['video', 'test'], motif: 'moon', c: ['#1E2327', '#40494F'], mine: true },
  { id: 'upset', t: 'Upset Prevention & Recovery', sub: 'Theorieteil zum Simulator-Training', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit'], done: D(2026, 9, 10), until: D(2027, 9, 30), dur: 55, fmt: ['video', 'slides', 'test'], motif: 'horizon', c: ['#C8022B', '#E4032E'], mine: true },
  { id: 'gdpr', t: 'Datenschutz und Informationssicherheit', sub: 'Umgang mit Passagier- und Crewdaten', type: 'Recurrent', every: '12 Monate', groups: ['Alle'], done: D(2026, 11, 20), until: D(2027, 11, 30), dur: 20, fmt: ['video', 'test'], motif: 'lock', c: ['#5E676D', '#848687'], mine: true },

  { id: 'tech', t: 'Technical Refresher E-Jet', sub: 'Systeme E1 und E2, Erkenntnisse aus dem Flottenbetrieb', type: 'Recurrent', every: '12 Monate', groups: ['Cockpit'], done: D(2026, 10, 14), until: D(2027, 10, 31), dur: 75, fmt: ['video', 'slides', 'test'], motif: 'wrench', c: ['#1E2327', '#40494F'], mine: true },

  { id: 'diff', t: 'Differences Training E1 zu E2', sub: 'E190 zu E190-E2 und E195-E2: Cockpit, Systeme, Verfahren', type: 'Einmalig', groups: ['Cockpit'], dur: 120, fmt: ['video', 'slides', 'exercise', 'test'], motif: 'e2', c: ['#C8022B', '#E4032E'], isNew: true },
  { id: 'pbn', t: 'PBN: RNP-Anflüge in 3D', sub: 'RNAV, RNP, RF-Legs und LPV im Alpental, mit 17 Lektionen und Übungsfragen', type: 'Freiwillig', groups: ['Cockpit'], dur: 45, fmt: ['3d', 'test'], motif: 'cube', c: ['#2A3138', '#4A545C'], isNew: true, model: 'pbn/index.html' },
  { id: 'lith', t: 'Lithium-Batterie-Brand an Bord', sub: 'Kurzmodul mit Praxisvideo aus dem Brandcontainer', type: 'Freiwillig', groups: ['Cockpit', 'Kabine'], dur: 15, fmt: ['video'], motif: 'battery', c: ['#2A3138', '#4A545C'], isNew: true },
  { id: 'cyber', t: 'Cyber Security Awareness', sub: 'Phishing, Passwörter, mobile Geräte', type: 'Recurrent', every: '12 Monate', groups: ['Alle'], dur: 20, fmt: ['video', 'test'], motif: 'wifi', c: ['#1E2327', '#40494F'], isNew: true },
  { id: 'aid', t: 'Erste Hilfe an Bord', sub: 'Medizinische Notfälle, AED, Kommunikation mit dem Cockpit', type: 'Recurrent', every: '12 Monate', groups: ['Kabine'], dur: 40, fmt: ['video', 'slides', 'test'], motif: 'cross', c: ['#C8022B', '#E4032E'] },
  { id: 'svc', t: 'Service-Standards 2027', sub: 'Neues Bordkonzept Europa', type: 'Einmalig', groups: ['Kabine'], dur: 25, fmt: ['video', 'slides'], motif: 'cup', c: ['#5E676D', '#848687'], isNew: true },
  { id: 'push', t: 'Pushback und Towing Safety', sub: 'Kommunikation Cockpit und Ground, Gefahrenzonen', type: 'Recurrent', every: '24 Monate', groups: ['Ground'], dur: 35, fmt: ['video', 'test'], motif: 'tug', c: ['#2A3138', '#4A545C'] },
  { id: 'hf', t: 'Human Factors (Part-66)', sub: 'Fehlerquellen in der Instandhaltung', type: 'Recurrent', every: '24 Monate', groups: ['Technik'], dur: 60, fmt: ['video', 'slides', 'test'], motif: 'wrench', c: ['#1E2327', '#40494F'] },
  { id: 'ewis', t: 'EWIS: Elektrische Leitungssysteme', sub: 'Inspektion, Schäden erkennen, Dokumentation', type: 'Einmalig', groups: ['Technik'], dur: 45, fmt: ['video', 'slides', 'exercise', 'test'], motif: 'cable', c: ['#C8022B', '#E4032E'], isNew: true }
];

var EXTERNAL = [
  { t: 'Medical Class 1', until: D(2027, 4, 30), src: 'Lizenzdaten' },
  { t: 'LPC/OPC Simulator', until: D(2027, 5, 31), src: 'Crew-Planung' },
  { t: 'Line Check', until: D(2027, 8, 31), src: 'Crew-Planung' }
];

/* Präsenzkurse und Simulator aus der Crew-Planung (Beispiel). prep = E-Learning, das vorher fertig sein muss; row = Zeile in der Zeitleiste */
var SESSIONS = [
  { id: 'sepday', t: 'SEP-Präsenztag', k: 'Präsenzkurs', d: D(2027, 1, 14), time: '08:00 bis 16:30', loc: 'Trainingszentrum Zürich-Flughafen, Raum 2', who: 'SEP-Instruktor', prep: 'septh', row: 'Safety & Emergency Procedures', what: 'Feuer löschen, Notrutsche, Evakuierung, Erste Hilfe', bring: 'Ausweis, Uniform, Turnschuhe' },
  { id: 'crmws', t: 'CRM-Workshop mit der Kabine', k: 'Präsenzkurs', d: D(2027, 3, 10), time: '13:00 bis 17:00', loc: 'Trainingszentrum Zürich-Flughafen, Raum 1', who: 'CRM-Instruktorin', prep: 'crm', row: 'CRM Refresher 2027', what: 'Fallbeispiele zu Threat and Error Management', bring: 'Ausweis' },
  { id: 'lpc', t: 'LPC/OPC im Simulator E2', k: 'Simulator', d: D(2027, 5, 18), time: '06:00 bis 10:00', loc: 'Full Flight Simulator E-Jet E2', who: 'TRE', prep: 'tech', row: 'LPC/OPC Simulator', what: 'Briefing eine Stunde vorher, danach vier Stunden Simulator', bring: 'Lizenz, Medical, Ausweis' }
];

/* Training Winter Operations: Schritte */
var STEPS = [
  { k: 'video', t: 'Video: Enteisung in vier Schritten', d: '0:40' },
  { k: 'slides', t: 'Folien: Fluids und Holdover-Zeit', d: '6 Folien' },
  { k: 'exercise', t: 'Übung: Kritische Flächen', d: 'interaktiv' },
  { k: 'manual', t: 'Manual: OM-A 8.2.4 lesen', d: '2 Min.' },
  { k: 'test', t: 'Abschlusstest', d: '4 Fragen' }
];

var VIDEO = {
  dur: 40,
  chapters: [
    { at: 0, t: 'Ausgangslage' },
    { at: 8, t: 'Enteisung mit Type I' },
    { at: 18, t: 'Anti-Icing mit Type IV' },
    { at: 28, t: 'Anti-Icing-Code' }
  ],
  subs: [
    [0, 4, 'Nacht, minus 2 Grad, leichter Schneefall.'],
    [4, 8, 'Schnee auf Flügeln und Rumpf: Das Flugzeug muss enteist werden.'],
    [8, 13, 'Schritt 1: Erhitzte Type-I-Flüssigkeit, orange eingefärbt, entfernt Schnee und Eis.'],
    [13, 18, 'Die Flüssigkeit wird von vorne nach hinten und von oben nach unten aufgebracht.'],
    [18, 23, 'Schritt 2: Type IV, grün eingefärbt, schützt vor neuer Vereisung.'],
    [23, 28, 'Die Holdover-Zeit beginnt mit dem Beginn dieser letzten Anwendung.'],
    [28, 34, 'Die Enteisungscrew meldet per Funk den Anti-Icing-Code.'],
    [34, 40, 'Der Start muss innerhalb der Holdover-Zeit erfolgen, sonst erneut prüfen.']
  ]
};

var SLIDES = [
  { notes: 'Begrüssung. Ziel des Moduls: sicher entscheiden, wann enteist werden muss, und den Anti-Icing-Code richtig lesen.' },
  { notes: 'Alle drei Bedingungen kurz erklären. Wichtig: Auch Frost unter den Flügeln kann relevant sein, Details in OM-A 8.2.4.' },
  { notes: 'Die Farben sind ein Hilfsmittel, nicht verbindlich. Massgebend ist die Angabe im Anti-Icing-Code.' },
  { notes: 'Häufigster Fehler im letzten Jahr: Holdover-Zeit ab Ende der Anwendung gerechnet. Seit Rev. 14 klar geregelt.' },
  { notes: 'Code einmal laut vorlesen lassen. Jede der vier Angaben muss im Cockpit bestätigt werden.' },
  { notes: 'Überleitung zur Übung mit den kritischen Flächen.' }
];

var ZONES = [
  { id: 'wing', t: 'Flügel inkl. Klappen und Vorflügel' },
  { id: 'hstab', t: 'Höhenleitwerk' },
  { id: 'vstab', t: 'Seitenleitwerk' },
  { id: 'fus', t: 'Rumpfoberseite' },
  { id: 'eng', t: 'Triebwerkseinläufe' }
];

var QUIZ = [
  { q: 'Ab wann läuft die Holdover-Zeit?', o: ['Ab Ende der Anti-Icing-Anwendung', 'Ab Beginn der letzten Anwendung (Anti-Icing)', 'Ab Pushback'], a: 1, why: 'OM-A 8.2.4, seit Rev. 14: ab Beginn der letzten Anwendung.' },
  { q: 'Welches Fluid wird typischerweise für das Anti-Icing mit langer Holdover-Zeit verwendet?', o: ['Type I', 'Type IV', 'Wasser, erhitzt'], a: 1, why: 'Type IV hat die längste Holdover-Zeit und ist meist grün eingefärbt.' },
  { q: 'Was bedeutet „100“ im Code TYPE IV / 100 / 07:45?', o: ['Konzentration: 100 % Fluid', 'Temperatur des Fluids in Grad', 'Holdover-Zeit in Minuten'], a: 0, why: 'Die zweite Angabe ist das Mischverhältnis Fluid zu Wasser.' },
  { q: 'Die geplante Startzeit liegt nach dem Ende der Holdover-Zeit. Was tust du?', o: ['Trotzdem starten, die Tabelle ist konservativ', 'Erneut prüfen bzw. erneut enteisen lassen', 'Nur die Flügel prüfen'], a: 1, why: 'Bei Überschreitung ist eine erneute Prüfung oder Enteisung nötig.' }
];

var MANUALS = [
  {
    id: 'oma', n: 'OM-A', full: 'Operations Manual Part A', what: 'Allgemeines', rev: 14, date: '01.12.2026', ackBy: '31.12.2026', ack: false, offline: true,
    toc: [
      { ch: '1', t: 'Organisation und Verantwortlichkeiten', secs: [
        { no: '1.1', h: 'Organisationsstruktur', p: ['Der Flugbetrieb ist in die Bereiche Flight Operations, Crew Training und Ground Operations gegliedert. Die Nominated Persons sind gegenüber der Behörde für ihren Bereich verantwortlich.'] },
        { no: '1.4', h: 'Verantwortlichkeiten des Kommandanten', p: ['Der Kommandant ist für die Sicherheit des Flugzeugs, der Besatzung, der Passagiere und der Fracht vom Beginn bis zum Ende der Flugdienstzeit verantwortlich.', 'Er entscheidet abschliessend über Annahme des Flugzeugs, Treibstoffmenge und Durchführung des Fluges.'] }
      ]},
      { ch: '7', t: 'Flugdienst- und Ruhezeiten', secs: [
        { no: '7.1', h: 'Grundsätze', p: ['Die Planung der Flugdienstzeiten erfolgt nach dem genehmigten Flight Time Limitation Scheme. Ermüdung ist jederzeit über das Fatigue Report Formular zu melden.'] },
        { no: '7.3', h: 'Ruhezeiten', p: ['Vor einem Flugdienst ab der Heimatbasis beträgt die Mindestruhezeit 12 Stunden oder die Dauer des vorangehenden Dienstes, je nachdem, was länger ist.'] }
      ]},
      { ch: '8', t: 'Betriebsverfahren', secs: [
        { no: '8.2.4', h: 'Enteisung und Vereisungsschutz am Boden', changed: true, p: [
          'Bei Aussentemperaturen von +3 °C oder tiefer und sichtbarer Feuchtigkeit oder bei festgestellter Kontamination ist vor dem Abflug eine Kontaminationsprüfung durchzuführen.',
          { chg: true, old: 'Die Holdover-Zeit beginnt mit dem Ende der Anti-Icing-Anwendung.', now: 'Die Holdover-Zeit beginnt mit dem Beginn der letzten Anwendung der Enteisungs- bzw. Anti-Icing-Flüssigkeit.' },
          { chg: true, old: '', now: 'Die Enteisungscrew übermittelt den Anti-Icing-Code per Funk. Der Kommandant bestätigt den Empfang aller vier Angaben.' },
          'Überschreitet die geplante Startzeit die Holdover-Zeit, ist eine erneute Kontaminationsprüfung oder Enteisung erforderlich.'
        ]},
        { no: '8.3.1', h: 'Treibstoffpolitik', p: ['Die Mindestmenge setzt sich zusammen aus Taxi Fuel, Trip Fuel, Contingency Fuel, Alternate Fuel, Final Reserve Fuel und gegebenenfalls Additional und Extra Fuel.', { chg: true, old: 'Contingency Fuel beträgt 5 % des Trip Fuel.', now: 'Contingency Fuel beträgt 5 % des Trip Fuel, mindestens jedoch die Menge für 5 Minuten Warteschleife auf 1500 ft über dem Zielflughafen.' }], changed: true },
        { no: '8.6.2', h: 'Sterile Cockpit', p: ['Unterhalb von 10’000 ft sowie während Rollen, Start und Landung sind nur betriebsrelevante Gespräche und Tätigkeiten zulässig.'] }
      ]},
      { ch: '10', t: 'Security', secs: [
        { no: '10.2', h: 'Zugang zum Cockpit', p: ['Die Cockpittür bleibt während des Fluges verschlossen. Der Zugang erfolgt nur nach Identifikation über das Kamerasystem und gemäss dem festgelegten Verfahren.'] }
      ]}
    ]
  },
  {
    id: 'omb', n: 'OM-B', full: 'Operations Manual Part B', what: 'Embraer E-Jet E1/E2', rev: 9, date: '15.08.2026', ack: true, ackAt: '18.08.2026 07:12', offline: true,
    toc: [
      { ch: '2', t: 'Normal Procedures', secs: [
        { no: '2.1', h: 'Philosophie', p: ['Die Normal Procedures folgen dem Prinzip „Flows gefolgt von Checklisten“. Abweichungen vom FCOM sind in diesem Kapitel aufgeführt.'] },
        { no: '2.6', h: 'Cold Weather Operations E1/E2', p: ['Vor der Enteisung: Packs und APU Bleed gemäss Checkliste aus, Triebwerke im Leerlauf oder abgestellt nach Absprache mit der Enteisungscrew. Nach der Enteisung die vorgeschriebene Wartezeit einhalten, bevor Bleed und Packs wieder eingeschaltet werden.', 'Unterschiede zwischen E1 und E2 sind in den jeweiligen Checklisten markiert.'] }
      ]},
      { ch: '3', t: 'Abnormal Procedures', secs: [
        { no: '3.4', h: 'Druckverlust in der Kabine', p: ['Sauerstoffmasken aufsetzen, Kommunikation herstellen, Notabstieg einleiten. Die Kabinenbesatzung wird über das Interphone informiert.'] }
      ]}
    ]
  },
  {
    id: 'omc', n: 'OM-C', full: 'Operations Manual Part C', what: 'Strecken und Flughäfen', rev: 22, date: '01.11.2026', ack: true, ackAt: '03.11.2026 19:40', offline: false,
    toc: [{ ch: '4', t: 'Flughäfen', secs: [{ no: '4.12', h: 'Flughafenkategorien', p: ['Flughäfen werden in die Kategorien A, B und C eingeteilt. Für Kategorie C ist vor dem ersten Anflug ein Briefing bzw. ein Simulator-Training erforderlich.'] }] }]
  },
  {
    id: 'omd', n: 'OM-D', full: 'Operations Manual Part D', what: 'Training', rev: 7, date: '01.06.2026', ack: true, ackAt: '05.06.2026 12:03', offline: false,
    toc: [{ ch: '2', t: 'Recurrent Training', secs: [{ no: '2.3', h: 'Gültigkeit und Erneuerung', p: ['Wiederkehrende Trainings sind innerhalb der Gültigkeit zu absolvieren. In den letzten drei Monaten vor Ablauf kann erneuert werden, ohne dass sich das Ablaufdatum verschiebt.'] }] }]
  },
  {
    id: 'gom', n: 'GOM', full: 'Ground Operations Manual', what: 'Bodenabfertigung', rev: 5, date: '01.10.2026', ack: true, ackAt: '02.10.2026 08:15', offline: false,
    toc: [{ ch: '6', t: 'Enteisung', secs: [{ no: '6.1', h: 'Kommunikation mit dem Cockpit', p: ['Vor Beginn der Enteisung bestätigt das Cockpit die Konfiguration. Nach Abschluss übermittelt die Enteisungscrew den Anti-Icing-Code und meldet „Personal und Gerät frei“.'] }] }]
  }
];

/* Prozess Enteisung */
var FLOW = [
  { id: 'a', t: 'Wetter und Temperatur prüfen', d: 'Temperatur, Taupunkt, Niederschlag und Vorhersage bis zur geplanten Startzeit beurteilen.', ref: ['oma', '8.2.4'] },
  { id: 'b', t: 'Vereisungsbedingungen am Boden?', dec: true, d: '+3 °C oder tiefer mit sichtbarer Feuchtigkeit, oder Kontamination auf kritischen Flächen.', ref: ['oma', '8.2.4'] },
  { split: [
    { id: 'c1', lab: 'Ja', t: 'Enteisung anfordern', d: 'Fluid-Typ und Mischverhältnis festlegen. Flugzeug gemäss OM-B konfigurieren: APU Bleed aus, Packs aus.', ref: ['omb', '2.6'], ch: 1 },
    { id: 'c2', lab: 'Nein', t: 'Normal rollen', d: 'Keine Enteisung nötig. Bedingungen bis zum Start weiter beobachten.', ref: null }
  ]},
  { id: 'd', t: 'Type I und Type IV aufbringen', d: 'Zuerst Enteisung mit erhitztem Type I, danach Anti-Icing mit Type IV. Die Holdover-Zeit beginnt mit Beginn der letzten Anwendung.', ref: ['oma', '8.2.4'], ch: 2, isNew: true },
  { id: 'e', t: 'Anti-Icing-Code empfangen', d: 'Fluid-Typ, Konzentration, Startzeit und „Post de-icing check completed“. Alle vier Angaben bestätigen.', ref: ['gom', '6.1'], ch: 3, isNew: true },
  { id: 'f', t: 'Start innerhalb der Holdover-Zeit?', dec: true, d: 'Bei Überschreitung: erneute Kontaminationsprüfung oder erneute Enteisung.', ref: ['oma', '8.2.4'] },
  { id: 'g', t: 'Start', d: 'Take-off gemäss Normal Procedures.', ref: ['omb', '2.1'] }
];

/* Walkaround E195-E2 */
var WALK = [
  { id: 1, x: 180, y: 26, t: 'Radom und Sonden', d: 'Radom unbeschädigt, Pitot-, Statik- und AOA-Sonden frei, Abdeckungen entfernt.', w: 'Winter: Sonden und Statikanschlüsse frei von Eis und Schnee.' },
  { id: 2, x: 180, y: 66, t: 'Bugfahrwerk', d: 'Reifen, Federbein, Lenkung, keine Leckagen. Towing-Pin entfernt.', w: 'Winter: Fahrwerksschacht frei von Schneematsch.' },
  { id: 3, x: 137.5, y: 158, t: 'Triebwerk links', d: 'Einlauf frei, Fan-Schaufeln unbeschädigt, Verkleidungen geschlossen und verriegelt.', w: 'Winter: Einlauf und Fan frei von Eis, Fan dreht frei.' },
  { id: 4, x: 33, y: 232, t: 'Flügelspitze links', d: 'Navigations- und Strobe-Lichter intakt, Flügelspitze unbeschädigt.', w: 'Winter: Vorderkante und Oberseite frei von Kontamination.' },
  { id: 5, x: 180, y: 206, t: 'Hauptfahrwerk', d: 'Reifen, Bremsen, Verschleissanzeiger, Hydraulikleitungen.', w: 'Winter: Bremsen frei von Eis.' },
  { id: 6, x: 222.5, y: 158, t: 'Triebwerk rechts', d: 'Wie links. Ölstand gemäss Anzeige im Cockpit prüfen.', w: 'Winter: Einlauf und Fan frei von Eis.' },
  { id: 7, x: 327, y: 232, t: 'Flügelspitze rechts', d: 'Lichter intakt, Vorderkante unbeschädigt.', w: 'Winter: Oberseite frei von Kontamination.' },
  { id: 8, x: 180, y: 338, t: 'Heck und Leitwerk', d: 'Höhen- und Seitenleitwerk, APU-Bereich, Hecksporn.', w: 'Winter: Höhen- und Seitenleitwerk frei von Kontamination.' }
];

/* Verwaltung */
var GROUPS = [
  { n: 'Cockpit', p: 148 }, { n: 'Kabine', p: 262 }, { n: 'Ground', p: 94 }, { n: 'Technik', p: 71 }, { n: 'Verwaltung', p: 25 }
];
var HEAT_COLS = ['Security', 'Dangerous Goods', 'CRM', 'SEP', 'Winter Ops', 'Datenschutz'];
var HEAT = {
  Cockpit:   [97, 95, 98, 99, 71, 100],
  Kabine:    [91, 93, 94, 96, null, 98],
  Ground:    [84, 89, null, null, 66, 95],
  Technik:   [96, 92, null, null, null, 97],
  Verwaltung:[100, null, null, null, null, 100]
};
var TREND = [89, 90, 91, 90, 92, 93, 92, 94, 95, 94, 93, 93];
var TREND_M = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
var DUE_WEEKS = [14, 22, 9, 31, 12, 8, 17, 25, 6, 11, 19, 7];
var OVERDUE = [
  { n: 'M. Keller', g: 'Kabine', t: 'Aviation Security', d: 3 },
  { n: 'S. Brunner', g: 'Ground', t: 'Winter Operations', d: 6 },
  { n: 'L. Frei', g: 'Kabine', t: 'SEP Recurrent', d: 11 },
  { n: 'R. Meier', g: 'Ground', t: 'Aviation Security', d: 2 },
  { n: 'A. Huber', g: 'Cockpit', t: 'Aviation Security', d: 3 },
  { n: 'J. Gerber', g: 'Technik', t: 'Dangerous Goods', d: 19 },
  { n: 'N. Schmid', g: 'Kabine', t: 'Dangerous Goods', d: 1 }
];
var RULES = [
  { t: 'Aviation Security', every: '12 Monate', g: 'Alle', win: '3 Monate', rem: '60, 30, 7 Tage' },
  { t: 'Dangerous Goods', every: '24 Monate', g: 'Alle mit Gepäck- oder Frachtkontakt', win: '3 Monate', rem: '60, 30, 7 Tage' },
  { t: 'CRM Refresher', every: '12 Monate', g: 'Cockpit, Kabine', win: '3 Monate', rem: '30, 7 Tage' },
  { t: 'Safety & Emergency Procedures', every: '12 Monate', g: 'Cockpit, Kabine', win: '3 Monate', rem: '60, 30, 7 Tage' },
  { t: 'Winter Operations', every: '12 Monate, fällig vor 20.12.', g: 'Cockpit, Ground', win: 'ab 1.10.', rem: '30, 7 Tage' }
];

/* Feedback und Fragen der Teilnehmenden (Beispiel) */
var FEEDBACK = {
  winter: { avg: 4.6, n: 212, dist: [148, 46, 12, 4, 2], com: [
    { s: 5, t: 'Das Video mit den vier Schritten ist super: kurz und klar.', d: '10.12.2026' },
    { s: 4, t: 'Folie 4 ist auf dem iPad im Hochformat etwas klein.', d: '09.12.2026' },
    { s: 3, t: 'Die Übung war einfach, gerne mehr Fälle mit Grenzwerten.', d: '07.12.2026' }] },
  sec: { avg: 4.2, n: 388, dist: [190, 120, 52, 18, 8], com: [
    { s: 4, t: 'Gute Beispiele aus dem Alltag.', d: '08.12.2026' },
    { s: 3, t: 'Einige Testfragen sind zweideutig formuliert.', d: '02.12.2026' }] },
  dg: { avg: 3.8, n: 301, dist: [98, 102, 61, 27, 13], com: [
    { s: 2, t: 'Zu viel Text auf den Folien, lieber Bilder von echten Fällen.', d: '06.12.2026' },
    { s: 5, t: 'Endlich klar, was mit Powerbanks gilt.', d: '01.12.2026' }] },
  crm: { avg: 4.4, n: 144, dist: [80, 44, 14, 4, 2], com: [
    { s: 5, t: 'Die Fallbeispiele aus dem eigenen Betrieb sind Gold wert.', d: '05.12.2026' }] }
};
var QA = {
  winter: [
    { q: 'Ab wann läuft die Holdover-Zeit nach der neuen Revision?', a: 'Ab Beginn der letzten Anwendung, also ab Start des Anti-Icing. So steht es in OM-A 8.2.4, Revision 14.', d: '05.12.2026' },
    { q: 'Muss ich das Training jedes Jahr machen?', a: 'Ja. Winter Operations ist jährlich fällig, jeweils vor Beginn der Wintersaison.', d: '28.11.2026' }],
  dg: [
    { q: 'Wo finde ich die aktuelle Liste der verbotenen Gegenstände?', a: 'Im Training Dangerous Goods, Kapitel 3, und im OM-A im Kapitel Gefahrgut.', d: '30.11.2026' }]
};
var QOPEN = [
  { c: 'winter', q: 'Gilt der Anti-Icing-Code auch, wenn nur mit Type I enteist wurde?', who: 'Cockpit', d: '11.12.2026' },
  { c: 'winter', q: 'Kann ich die Holdover-Tabelle auch offline auf dem iPad öffnen?', who: 'Cockpit', d: '10.12.2026' },
  { c: 'dg', q: 'Dürfen Powerbanks im Crew-Gepäck in den Frachtraum?', who: 'Kabine', d: '09.12.2026' },
  { c: 'sec', q: 'Wem melde ich einen verdächtigen Gegenstand im Crew-Bereich zuerst?', who: 'Kabine', d: '08.12.2026' }
];

/* Rollen für die Präsentation: erfundene Personen und Beispieldaten. Pilot = Daten oben. */
var ROLE_DEF = {
  kabine: {
    me: { name: 'Lea', role: 'Flight Attendant E-Jet', group: 'Kabine', base: 'Basis ZRH', staff: 'C-20317' },
    courses: {
      aid: { mine: true, due: D(2026, 12, 18), prog: 40 },
      sec: { mine: true, due: D(2027, 1, 9), prog: 0 },
      septh: { mine: true, due: D(2027, 1, 18), prog: 0 },
      omarev: { mine: true, due: D(2027, 1, 31), prog: 0 },
      svc: { mine: true, due: D(2027, 1, 31), prog: 0 },
      dg: { mine: true, due: D(2027, 2, 15), prog: 0 },
      crm: { mine: true, due: D(2027, 2, 28), prog: 0 },
      sep: { mine: true, done: D(2026, 1, 22), until: D(2027, 1, 31) },
      fat: { mine: true, done: D(2026, 5, 12), until: D(2027, 5, 31) },
      gdpr: { mine: true, done: D(2026, 11, 3), until: D(2027, 11, 30) }
    },
    ext: [
      { t: 'Line Check Kabine', until: D(2027, 6, 30), src: 'Crew-Planung' },
      { t: 'Medizinische Tauglichkeit', until: D(2028, 3, 31), src: 'Personaldaten' }
    ],
    ses: [
      { id: 'sepday', t: 'SEP-Präsenztag Kabine', k: 'Präsenzkurs', d: D(2027, 1, 21), time: '08:00 bis 17:00', loc: 'Trainingszentrum Zürich-Flughafen, Kabinen-Mockup', who: 'SEP-Instruktorin', prep: 'septh', row: 'Safety & Emergency Procedures', what: 'Evakuierung über die Notrutsche, Feuer löschen, Erste Hilfe mit AED', bring: 'Ausweis, Uniform, Turnschuhe' },
      { id: 'crmws', t: 'CRM-Workshop mit dem Cockpit', k: 'Präsenzkurs', d: D(2027, 3, 10), time: '13:00 bis 17:00', loc: 'Trainingszentrum Zürich-Flughafen, Raum 1', who: 'CRM-Instruktorin', prep: 'crm', row: 'CRM Refresher 2027', what: 'Fallbeispiele zu Threat and Error Management', bring: 'Ausweis' }
    ],
    notif: [
      { i: 'clock', c: 'c-red', t: 'Erste Hilfe an Bord ist in 6 Tagen fällig', s: 'Heute, 07:00', a: 'data-course="aid"' },
      { i: 'cal', c: 'c-amb', t: 'SEP-Präsenztag Kabine am 21.01.: Vorbereitung bis 18.01. abschliessen', s: 'Gestern, 18:00', a: 'data-go="trainings" data-sx="sepday"' },
      { i: 'spark', c: 'c-sky', t: 'Neu zugewiesen: Service-Standards 2027', s: 'Vor 3 Tagen', a: 'data-course="svc"' }
    ],
    log: [
      { tm: '03.11.2026 20:14', t: 'Datenschutz und Informationssicherheit abgeschlossen', s: 'Test 9 von 10 · gültig bis 30.11.2027', i: 'award' },
      { tm: '12.05.2026 19:02', t: 'Fatigue Management abgeschlossen', s: 'Test 8 von 8 · gültig bis 31.05.2027', i: 'award' },
      { tm: '22.01.2026 16:45', t: 'SEP-Präsenztag Kabine bestanden', s: 'Von der Instruktorin bestätigt · gültig bis 31.01.2027', i: 'award' }
    ]
  },
  leitung: {
    me: { name: 'Andrea', role: 'Leitung Crew Training', group: 'Verwaltung', base: 'Basis ZRH', staff: 'T-00412' },
    courses: {
      sec: { mine: true, due: D(2027, 1, 9), prog: 0 },
      cyber: { mine: true, due: D(2027, 3, 31), prog: 0 },
      gdpr: { mine: true, done: D(2026, 10, 8), until: D(2027, 10, 31) }
    },
    ext: [],
    ses: [],
    notif: [
      { i: 'alert', c: 'c-red', t: '7 Personen sind überfällig, 2 davon seit mehr als 7 Tagen', s: 'Heute, 07:00', a: 'data-go="compliance"' },
      { i: 'mail', c: 'c-amb', t: 'Neue Fragen zu Trainings warten auf eine Antwort', s: 'Heute, 06:30', a: 'data-go="content"' },
      { i: 'star', c: 'c-amb', t: 'Dangerous Goods: 3,8 von 5 Sternen, mehrere Kommentare zu den Folien', s: 'Gestern, 17:10', a: 'data-go="content" data-ed="dg"' },
      { i: 'users', c: 'c-sky', t: 'Abgleich mit Entra ID: 4 neue Mitarbeitende, Pflichttrainings zugewiesen', s: 'Heute, 06:00', a: 'data-go="content"' }
    ],
    log: [
      { tm: '08.10.2026 10:12', t: 'Datenschutz und Informationssicherheit abgeschlossen', s: 'Test 10 von 10 · gültig bis 31.10.2027', i: 'award' }
    ]
  }
};
/* Belegung der Präsenzkurse (Sicht Training-Leitung) */
var SEATS = [
  { t: 'SEP-Präsenztag Cockpit', d: D(2027, 1, 14), b: 16, n: 18 },
  { t: 'SEP-Präsenztag Kabine', d: D(2027, 1, 21), b: 22, n: 24 },
  { t: 'CRM-Workshop Cockpit und Kabine', d: D(2027, 3, 10), b: 9, n: 20 }
];
/* Winter Operations: Stand pro Gruppe (passt zur Compliance-Tabelle: Cockpit 71 %, Ground 66 %) */
var WINTER_ST = [{ g: 'Cockpit', d: 105, n: 148 }, { g: 'Ground', d: 62, n: 94 }];
