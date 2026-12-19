/* Reporterwerkstatt – Grunddaten: Themenwelten, Aufträge, Missionen, Rollen, Rubriken, Checklisten */
'use strict';
const D = {};
const T = (s) => s.split('|').map(x => x.trim()).filter(Boolean);

D.themes = [
 {id:'schule',name:'Unsere Schule',color:'#3f9a4a',icon:'🏫',topics:T('Klassenfahrten|Ausflüge|Schulfeste|Projektwochen|Neues aus der OGS|Unsere Lieblings-AGs|Die beliebtesten Pausenspiele|Unser Schulhof|Lustige Erlebnisse aus dem Schulalltag|Unsere Schule früher und heute|Ein Tag in unserer Klasse|Besondere Schulaktionen|Was passiert in der Schule nach Unterrichtsschluss?')},
 {id:'entdecker',name:'Auf Entdeckertour',color:'#2f7fc4',icon:'🧭',topics:T('Interviews mit Lehrern und Erziehern|Ein Tag mit dem Hausmeister|Was passiert im Sekretariat?|Woher kommt unser Schulessen?|Wie entsteht eine Zeitung?|Wie funktioniert die Feuerwehr?|Berufe entdecken|Geheimnisse unserer Schule|Interessante Orte in unserer Umgebung|Interviews mit Eltern und Großeltern|Was machen Erwachsene eigentlich den ganzen Tag?|Fünf ungewöhnliche Fragen an die Schulleitung|Ein Blick hinter die Kulissen')},
 {id:'mitreden',name:'Kinder reden mit',color:'#ee8a1c',icon:'🗣️',topics:T('Was würden wir an unserer Schule verändern?|Sind unsere Pausen zu kurz?|Brauchen wir mehr Sportstunden?|Sollten Hausaufgaben abgeschafft werden?|Unser Wunschschulhof|Wenn ich einen Tag Schulleiter wäre|Was finden Kinder gerecht oder ungerecht?|Was wünschen sich Kinder von Erwachsenen?|Kinderrechte|Unsere Meinung zu aktuellen Themen|Umfragen auf dem Schulhof|Pro-und-Kontra-Beiträge|Verbesserungsvorschläge für unsere Schule')},
 {id:'schlau',name:'Schlau und neugierig',color:'#7e4fb8',icon:'🔬',topics:T('Verrücktes Wissen|Spannende Weltrekorde|Warum-Fragen|Kleine Experimente|Erfindungen|Weltraum|Technik|Der menschliche Körper|Können Tiere träumen?|Können Fische pupsen?|Warum bekommen wir Schluckauf?|Wie funktioniert das Internet?|Warum ist der Himmel blau?|Echt jetzt?! Wahr oder erfunden?|Unnützes Wissen, das jeder wissen möchte')},
 {id:'wasgeht',name:'Was geht ab?',color:'#d9383a',icon:'🎮',topics:T('Fußball|Sportarten|Gaming|Minecraft|Lieblingsspiele|Spielzeug|Sammelkarten|Freizeitaktivitäten|Hobbys|Bücher und Hörspiele|Aktuelle Kindertrends|Lieblingsfilme|Unsere Top-5-Spiele|Coole Ausflugstipps|Was spielen Kinder heute und was spielten Erwachsene früher?')},
 {id:'welt',name:'Unsere Welt',color:'#12a3a0',icon:'🌍',topics:T('Haustiere|Wilde Tiere|Tierrekorde|Tiersteckbriefe|Natur|Umwelt|Klimaschutz|Müllvermeidung|Andere Länder|Kinder in anderen Ländern|Andere Kulturen|Jahreszeiten|Pflanzen|Unsere Stadt|Ein Tag aus der Sicht eines Tieres|Wie können Kinder die Umwelt schützen?')},
 {id:'kreativ',name:'Kreativ ohne Ende',color:'#e0589a',icon:'🎨',topics:T('Eigene Geschichten|Comics|Zeichnungen|Gedichte|Fantasiegeschichten|Fotogeschichten|Selbst erfundene Figuren|Verrückte Erfindungen|Unsere Schule im Jahr 2050|Wenn mein Schulranzen sprechen könnte|Meine eigene Superkraft|Erfinde ein neues Schulfach|Wenn Erwachsene wieder Kinder wären|Eine Geschichte mit überraschendem Ende|Ein Bild, viele Geschichten')},
 {id:'spass',name:'Spaß muss sein',color:'#f2c21b',icon:'🎲',topics:T('Kinderwitze|Rätsel|Kreuzworträtsel|Labyrinthe|Suchbilder|Bilderrätsel|Emoji-Rätsel|Scherzfragen|Finde die fünf Fehler|Wer bin ich?|Quizfragen|Geheimschriften|Lustige Bildunterschriften|Das geheime Foto|Verrückte, ungefährliche Mitmach-Challenges')},
 {id:'testen',name:'Kinder testen',color:'#5b7d99',icon:'🧪',topics:T('Welcher Radiergummi radiert am besten?|Welcher Papierflieger fliegt am weitesten?|Welches Pausenspiel macht am meisten Spaß?|Gesellschaftsspiele im Test|Der große Obst-Geschmackstest|Bücher im Kindertest|Bastelmaterialien im Vergleich|Verschiedene Stifte ausprobieren|Spielplatz-Check|Einfache Experimente vergleichen|Kinderrezepte ausprobieren|Unsere Top-5-Empfehlungen')},
 {id:'euch',name:'Von uns für euch',color:'#a98355',icon:'💌',topics:T('Freundschaft|Tipps gegen Langeweile|Tipps für neue Erstklässler|Was macht einen guten Freund aus?|Wie verträgt man sich nach einem Streit?|Was macht uns glücklich?|Mutmachgeschichten|Gute Nachrichten|Leserbriefe|Basteltipps|Kinderrezepte|Unsere Lieblingsorte|Kleine Alltagstipps|Was Kinder anderen Kindern gerne sagen möchten')}
];

/* Aufträge: je Themenwelt eine Vorlage ({T} = Thema). Einzelne Themen können überschrieben werden. */
D.orders = {
 schule:{task:'Berichte über „{T}“. Erzähle anderen Kindern, was du erlebt oder herausgefunden hast.',
  q:T('Worum geht es genau?|Wer war oder ist dabei?|Wann und wo passiert es?|Was war besonders lustig oder spannend?|Was hat dir am besten gefallen?|Was erzählen andere Kinder darüber?'),
  src:T('Frage deine Mitschüler.|Sprich mit einem Erwachsenen, der dabei war.|Schau dir vorhandene Fotos an.|Schreibe deine schönsten Erinnerungen auf.'),
  iv:T('Was hat dir am besten gefallen?|Was war das Lustigste?|Was würdest du beim nächsten Mal anders machen?'),
  foto:T('Ein Foto vom Ort des Geschehens|Ein Foto von den Dingen, die ihr benutzt habt|Eine Zeichnung deiner schönsten Erinnerung'),
  start:T('Am Montag ging es endlich los …|Besonders spannend war …|Das schönste Erlebnis war für mich …|Ich habe andere Kinder gefragt …'),
  lay:['classic','reportage','picturestory'],extra:'Interviewe drei Kinder und sammle ihre schönsten Erinnerungen.'},
 entdecker:{task:'Gehe auf Entdeckertour zum Thema „{T}“. Finde heraus, was die meisten Kinder noch nicht wissen.',
  q:T('Was möchtest du unbedingt herausfinden?|Wen kannst du dazu fragen?|Wie sieht es dort aus oder wie läuft es dort ab?|Was hat dich am meisten überrascht?|Was wissen die meisten Kinder noch nicht?|Was würdest du gerne selbst einmal ausprobieren?'),
  src:T('Frage eine Person, die sich auskennt.|Schau dir den Ort an – wenn ein Erwachsener einverstanden ist.|Lies in einem Kinderbuch oder auf einer Kinderseite nach.|Mache dir Notizen und Fotos (vorher fragen!).'),
  iv:T('Was machst du den ganzen Tag?|Was gefällt dir an deiner Arbeit am meisten?|Was ist manchmal schwierig?|Was war dein lustigstes Erlebnis?|Was wolltest du als Kind werden?'),
  foto:T('Ein Foto von der Person bei der Arbeit (mit Erlaubnis!)|Ein Foto von einem besonderen Gegenstand|Eine Zeichnung vom Ort'),
  start:T('Heute habe ich … besucht.|Ich wollte unbedingt wissen, …|Das Überraschendste war …|Mein Interviewpartner erzählte mir, dass …'),
  lay:['interview','reportage','classic'],extra:'Stelle der Person eine Frage, die ihr noch nie jemand gestellt hat.'},
 mitreden:{task:'Was denkst du zu „{T}“? Sammle Meinungen und schreibe deine eigene dazu.',
  q:T('Was ist deine Meinung – und warum?|Was sagen andere Kinder dazu?|Was sagen Erwachsene dazu?|Was spricht dafür?|Was spricht dagegen?|Was würdest du vorschlagen?'),
  src:T('Frage fünf Kinder auf dem Schulhof.|Mache eine kleine Umfrage in der Werkzeugkiste.|Sprich mit einem Erwachsenen.|Schreibe Pro und Kontra auf.'),
  iv:T('Was denkst du darüber?|Warum ist dir das wichtig?|Was würdest du ändern?'),
  foto:T('Ein Foto vom Ort, um den es geht|Eine Zeichnung: So sieht mein Wunsch aus|Ein Foto von der Umfrage (nur mit Erlaubnis!)'),
  start:T('Ich finde, dass …|Viele Kinder sagen …|Dafür spricht, …|Dagegen spricht, …|Mein Vorschlag: …'),
  lay:['proscon','survey','classic'],extra:'Sammle drei Meinungen von Erwachsenen und vergleiche sie mit denen der Kinder.'},
 schlau:{task:'Finde die Antwort auf „{T}“ und erkläre sie in deinen eigenen Worten.',
  q:T('Was weißt du schon dazu?|Was möchtest du genau wissen?|Was sagen zwei verschiedene Quellen?|Wie kannst du es mit eigenen Worten erklären?|Gibt es eine verblüffende Zahl dazu?|Wie kannst du prüfen, ob es stimmt?'),
  src:T('Kinderlexikon oder Kinderbuch.|Eine Kindersuchmaschine (z. B. fragFINN) mit einem Erwachsenen.|Frage jemanden, der sich auskennt.|Probiere es selbst aus, wenn es ungefährlich ist.'),
  iv:T('Wie funktioniert das?|Warum ist das so?|Was ist das Erstaunlichste daran?'),
  foto:T('Eine Zeichnung, die es erklärt|Ein Foto von deinem Experiment|Ein Bild zum Thema'),
  start:T('Wusstest du schon, dass …?|Die Antwort ist ganz erstaunlich: …|Das haben Forscher herausgefunden: …|Ich habe es selbst überprüft: …'),
  lay:['knowledge','classic','twocol'],extra:'Überprüfe die Antwort mit einer zweiten Quelle. Stimmen beide überein?'},
 wasgeht:{task:'Stelle „{T}“ vor – so, dass andere Kinder Lust bekommen mitzumachen. Bleib ehrlich und mache keine Werbung.',
  q:T('Was ist das genau?|Warum mögen Kinder das?|Was braucht man dafür?|Was ist toll – und was nervt?|Für wen ist das geeignet?|Welche Tipps hast du?'),
  src:T('Frage drei Kinder nach ihrer Meinung.|Probiere es selbst aus.|Frage Erwachsene: Was haben sie früher gespielt?|Lies die Altersangabe und frage einen Erwachsenen.'),
  iv:T('Was gefällt dir daran am besten?|Wie oft machst du das?|Was würdest du anderen Kindern raten?'),
  foto:T('Ein Foto von dir bei deinem Hobby (mit Erlaubnis)|Ein Foto von deinem Lieblingsgegenstand|Eine Zeichnung'),
  start:T('Mein Lieblingsspiel ist …|Das Besondere daran ist …|Mein Tipp für dich: …|Früher haben Erwachsene …'),
  lay:['top5','classic','picturestory'],extra:'Erstelle eine Top-5-Liste mit den Lieblingen von fünf Kindern.'},
 welt:{task:'Erforsche „{T}“ und erzähle anderen Kindern etwas Erstaunliches darüber.',
  q:T('Was ist besonders daran?|Wo kommt es vor oder wo gibt es das?|Was braucht es zum Leben oder Wachsen?|Was kann man dafür tun, dass es geschützt wird?|Was haben dir andere Kinder dazu erzählt?|Was möchtest du noch wissen?'),
  src:T('Kinderbuch oder Kinderlexikon.|Frage jemanden, der sich auskennt (Tierpflegerin, Gärtner …).|Beobachte selbst: Schau genau hin!|Kindgerechte Seiten im Internet – mit einem Erwachsenen.'),
  iv:T('Was gefällt dir an … am besten?|Was muss man beachten?|Was ist das Überraschendste?'),
  foto:T('Ein Foto aus der Natur (nichts stören, nichts abreißen!)|Eine Zeichnung vom Tier oder der Pflanze|Ein Foto von deinem Haustier (mit Erlaubnis)'),
  start:T('Wusstest du, dass …?|Besonders erstaunlich ist …|Man erkennt es an …|Wir können helfen, indem wir …'),
  lay:['knowledge','twocol','classic'],extra:'Male das Tier oder die Pflanze und beschrifte drei Besonderheiten.'},
 kreativ:{task:'Erfinde etwas zu „{T}“. Deine Fantasie darf alles!',
  q:T('Wer oder was kommt vor?|Wo spielt es?|Was passiert zuerst, dann, am Ende?|Was ist überraschend oder witzig?|Wie soll es aussehen?|Welcher Titel macht neugierig?'),
  src:T('Frage dich: Was wäre, wenn …?|Sammle drei verrückte Ideen.|Zeichne zuerst eine kleine Skizze.|Lies deine Geschichte jemandem vor.'),
  iv:T('Welche Geschichte magst du am liebsten?|Woher hast du deine Ideen?'),
  foto:T('Eine eigene Zeichnung|Ein Foto von einer selbstgebauten Figur|Ein Bild, zu dem eine Geschichte passt'),
  start:T('Es war einmal …|Plötzlich hörte ich …|Niemand wusste, dass …|Und dann geschah etwas Verrücktes: …'),
  lay:['creative','comic','picturestory'],extra:'Schreibe ein anderes Ende für deine Geschichte.'},
 spass:{task:'Erfinde „{T}“ für die Zeitung – so, dass andere Kinder knobeln und lachen können.',
  q:T('Was soll geraten oder gefunden werden?|Wie schwer soll es sein?|Wie lautet die Lösung?|Gibt es einen kleinen Tipp?|Hat jemand dein Rätsel schon ausprobiert?'),
  src:T('Probiere dein Rätsel an einem Kind aus.|Sammle Witze, die niemanden verletzen.|Prüfe zweimal, ob die Lösung stimmt.|Nutze die Rätselwerkstatt.'),
  iv:T('Welcher Witz bringt dich zum Lachen?|Welches Rätsel war dein schwerstes?'),
  foto:T('Ein Foto von einem Gegenstand aus nächster Nähe|Ein Bild mit versteckten Dingen|Eine Zeichnung als Rätselbild'),
  start:T('Kennst du den schon: …|Kannst du erraten, …|Finde heraus, was …|Tipp: …'),
  lay:['puzzle','creative','news'],extra:'Lass drei Kinder dein Rätsel lösen und zähle, wie viele es schaffen.'},
 testen:{task:'Teste „{T}“ fair und ehrlich. Überlege dir vorher, worauf es ankommt.',
  q:T('Was genau wird getestet?|Nach welchen Kriterien bewertest du (z. B. Spaß, Preis, Haltbarkeit)?|Wie sorgst du dafür, dass der Test fair ist?|Wie viele Sterne bekommt jeder Testkandidat?|Wer ist der Testsieger – und warum?|Was würden andere Kinder sagen?'),
  src:T('Teste jeden Kandidaten unter gleichen Bedingungen.|Lasse mehrere Kinder testen.|Notiere deine Ergebnisse sofort.|Frage nach: Hat jemand anders getestet als du?'),
  iv:T('Was hat dir gefallen?|Was würdest du nicht noch einmal kaufen oder spielen?'),
  foto:T('Ein Foto von allen Testkandidaten|Ein Foto vom Testaufbau|Eine Zeichnung vom Testsieger'),
  start:T('Wir haben getestet, …|Das war uns beim Test wichtig: …|Testsieger ist …, weil …|Nicht so gut war …'),
  lay:['test','top5','classic'],extra:'Lass die Kinder aus deiner Klasse ihren eigenen Testsieger bestimmen und vergleiche.'},
 euch:{task:'Schreibe zu „{T}“ etwas, das anderen Kindern guttut oder weiterhilft.',
  q:T('Wem möchtest du helfen oder eine Freude machen?|Was ist dein bester Tipp?|Wie hast du das selbst erlebt?|Was sagen andere Kinder dazu?|Wie kannst du es freundlich und verständlich sagen?'),
  src:T('Frage drei Kinder nach ihren Tipps.|Denke an eigene Erfahrungen.|Sprich mit einem Erwachsenen, dem du vertraust.|Lies deinen Text noch einmal: Ist er freundlich?'),
  iv:T('Was hilft dir, wenn du traurig bist?|Was macht dich glücklich?|Welchen Tipp würdest du Erstklässlern geben?'),
  foto:T('Ein Foto von deinem Lieblingsort|Eine Zeichnung als Geschenk für die Leser|Ein Foto von etwas Selbstgebasteltem'),
  start:T('Mein bester Tipp ist …|Das hilft mir, wenn …|Ich möchte dir sagen: …|Gemeinsam schaffen wir …'),
  lay:['classic','creative','top5'],extra:'Frage fünf Kinder, was sie heute glücklich gemacht hat.'}
};

/* Überschreibungen für einzelne Themen (Beispielauftrag aus dem Konzept: Klassenfahrt) */
D.orderOverrides = {
 'Klassenfahrten':{task:'Schreibe einen spannenden Bericht über eure Klassenfahrt. Erzähle anderen Kindern, was ihr erlebt habt.',
  q:T('Wohin seid ihr gefahren?|Wer war dabei?|Was habt ihr unternommen?|Was war besonders lustig?|Was hat dir am besten gefallen?|Was erzählen andere Kinder darüber?'),
  start:T('Am Montag ging es endlich los …|Besonders spannend war …|Das schönste Erlebnis war für mich …|Ich habe andere Kinder gefragt …'),
  extra:'Interviewe drei Kinder und sammle ihre schönsten Erinnerungen.'},
 'Die beliebtesten Pausenspiele':{task:'Finde heraus, welche Pausenspiele an unserer Schule am beliebtesten sind – und wie sie gespielt werden.',
  q:T('Welche Spiele siehst du auf dem Schulhof?|Wer spielt was?|Wie geht das Spiel?|Welches Spiel ist am beliebtesten?|Was sagen die Kinder dazu?'),lay:['survey','classic','picturestory'],extra:'Mache eine Umfrage: Welches Pausenspiel ist euer Liebling?'},
 'Ein Tag mit dem Hausmeister':{task:'Begleite die Hausmeisterin oder den Hausmeister (nur nach Absprache!) und berichte über einen Tag.',
  q:T('Wann beginnt der Arbeitstag?|Welche Aufgaben gibt es?|Welche Werkzeuge werden benutzt?|Was ist das Schönste an der Arbeit?|Was weiß niemand über diese Arbeit?'),lay:['interview','reportage','picturestory']},
 'Woher kommt unser Schulessen?':{task:'Finde heraus, wie das Essen auf deinen Teller kommt – von der Bestellung bis zum Tisch.',
  q:T('Wer kocht oder liefert das Essen?|Wie wird es bestellt?|Was wird am liebsten gegessen?|Was bleibt oft übrig?|Wie schmeckt es den Kindern?'),lay:['interview','survey','classic']},
 'Wie entsteht eine Zeitung?':{task:'Finde heraus, wie aus einer Idee eine Zeitung wird – und erkläre es Kindern.',
  q:T('Wer arbeitet bei einer Zeitung?|Was macht eine Redaktion?|Wie wird entschieden, was in die Zeitung kommt?|Wie wird gedruckt?|Wie machen wir das bei uns?'),lay:['knowledge','interview','twocol']},
 'Sollten Hausaufgaben abgeschafft werden?':{task:'Sammle Meinungen zu Hausaufgaben und schreibe einen Pro-und-Kontra-Beitrag.',
  q:T('Was spricht für Hausaufgaben?|Was spricht dagegen?|Was sagen Kinder, Eltern und Lehrkräfte?|Was wäre ein guter Kompromiss?'),lay:['proscon','survey','classic']},
 'Warum ist der Himmel blau?':{task:'Finde heraus, warum der Himmel blau ist, und erkläre es so, dass es jedes Kind versteht.',
  q:T('Was ist Sonnenlicht eigentlich?|Was passiert mit dem Licht in der Luft?|Warum ist der Himmel abends rot?|Wie kannst du es zeigen (Zeichnung, Experiment)?'),lay:['knowledge','twocol']},
 'Kinderrezepte ausprobieren':{task:'Probiere ein einfaches Rezept gemeinsam mit einem Erwachsenen aus und schreibe es für andere Kinder auf.',
  q:T('Was braucht man alles?|Welche Schritte gibt es?|Wo braucht man Hilfe von Erwachsenen?|Wie hat es geschmeckt?'),lay:['recipe','test']},
 'Kinderrezepte':{task:'Schreibe dein Lieblingsrezept für andere Kinder auf – Koche immer mit einem Erwachsenen!',
  q:T('Was braucht man alles?|Welche Schritte gibt es?|Wo braucht man Hilfe von Erwachsenen?|Wie hat es geschmeckt?'),lay:['recipe']},
 'Tiersteckbriefe':{task:'Erstelle einen Steckbrief über dein Lieblingstier.',q:T('Wie sieht es aus?|Wo lebt es?|Was frisst es?|Wie alt wird es?|Was ist besonders?'),lay:['steckbrief']},
 'Comics':{task:'Erfinde einen Comic in zwei bis sechs Bildern.',q:T('Wer ist die Hauptfigur?|Was passiert?|Was sagen die Figuren?|Wie endet es?'),lay:['comic']},
 'Kinderwitze':{task:'Sammle Witze, über die alle lachen können – ohne jemanden zu ärgern.',q:T('Welcher Witz ist wirklich gut?|Wie lautet die Pointe?|Hat jemand gelacht?'),lay:['creative','news']},
 'Gute Nachrichten':{task:'Finde gute Nachrichten aus deiner Schule oder deiner Stadt und berichte darüber.',q:T('Was ist Schönes passiert?|Wer hat geholfen?|Warum freut es dich?'),lay:['news','classic']},
 'Unsere Top-5-Empfehlungen':{task:'Erstelle eine Top-5-Liste, die du gut begründen kannst.',q:T('Wofür machst du die Liste?|Welche fünf sind dabei?|Warum genau diese?'),lay:['top5']},
 'Kinderrechte':{task:'Finde ein Kinderrecht, das dir wichtig ist, und erkläre es anderen Kindern.',q:T('Welches Recht hast du ausgesucht?|Was bedeutet es im Alltag?|Wie sieht man es bei uns in der Schule?'),lay:['knowledge','classic']}
};

D.missions = [
 'Finde drei Dinge über unsere Schule heraus, die viele Kinder noch nicht wissen.','Frage drei Erwachsene nach ihren Lieblingsspielen aus der Kindheit.','Fotografiere fünf Gegenstände aus der Schule aus nächster Nähe. Erstelle daraus ein Bilderrätsel.',
 'Frage fünf Kinder, was sie heute glücklich gemacht hat.','Erfinde eine Maschine, die den Schulalltag einfacher macht.','Teste drei Pausenspiele.','Organisiere einen Papierflieger-Wettbewerb.',
 'Finde drei erstaunliche Fakten und überprüfe sie.','Erfinde einen Comic mit vier Bildern.','Entwirf die Schule der Zukunft.','Finde drei gute Nachrichten aus dieser Woche.',
 'Interviewe jemanden, den viele Kinder noch nicht richtig kennen.','Erstelle eine Top-5-Liste der besten Freizeitaktivitäten.','Male dein Lieblingstier und schreibe drei Besonderheiten dazu.',
 'Erfinde ein neues Schulfach und erkläre, was man darin lernt.','Finde heraus, welcher Beruf in deiner Klasse am häufigsten gewünscht wird.','Sammle drei Tipps für neue Erstklässler.',
 'Erfinde ein Emoji-Rätsel für deine Klasse.','Frage drei Kinder: Was wünschst du dir von Erwachsenen?','Schreibe einen Leserbrief an die Redaktion.','Beobachte fünf Minuten die Pause und schreibe auf, was du siehst.',
 'Finde heraus, wie alt unsere Schule ist und was früher anders war.','Erfinde einen Witz, den du ohne Probleme in der Zeitung veröffentlichen kannst.','Denke dir eine Geheimschrift aus und schreibe eine Nachricht damit.'
].map((t,i)=>({id:'m'+i,text:t}));

D.roles = [
 {id:'text',name:'Textreporter',icon:'✍️',d:'schreibt Artikel und Geschichten.',tool:'text'},
 {id:'foto',name:'Fotoreporter',icon:'📷',d:'fotografiert und erstellt Bildergeschichten.',tool:'picturestory'},
 {id:'interview',name:'Interviewreporter',icon:'🎤',d:'entwickelt Fragen und führt Interviews.',tool:'interview'},
 {id:'fakten',name:'Faktenchecker',icon:'🔍',d:'überprüft Informationen.',tool:'knowledge'},
 {id:'kreativ',name:'Kreativreporter',icon:'🖍️',d:'zeichnet Comics und entwickelt Rätsel.',tool:'comic'},
 {id:'test',name:'Testreporter',icon:'⭐',d:'testet und bewertet.',tool:'test'},
 {id:'forschung',name:'Forschungsreporter',icon:'🔭',d:'untersucht spannende Fragen.',tool:'knowledge'},
 {id:'umfrage',name:'Umfragereporter',icon:'📊',d:'sammelt Meinungen und erstellt Statistiken.',tool:'survey'},
 {id:'news',name:'Nachrichtenreporter',icon:'📰',d:'berichtet über aktuelle Ereignisse.',tool:'news'},
 {id:'helfer',name:'Redaktionshelfer',icon:'🧷',d:'unterstützt bei der Zusammenstellung der Zeitung.',tool:null}
];

D.levels = [
 {id:'nach',name:'Nachwuchsreporter',icon:'🌱',d:'Kurze Aufgaben, einfache Sprache, viele Beispiele. Fotos, Zeichnungen und Erzählen sind besonders willkommen.',nq:3,ns:2,ni:2},
 {id:'rep',name:'Reporter',icon:'🌿',d:'Eigene Recherche, selbstständige Texte, Interviews und kleine Umfragen. Hilfen sind freiwillig.',nq:5,ns:4,ni:3},
 {id:'profi',name:'Reporterprofi',icon:'🌳',d:'Größere Artikel, mehrere Quellen, Vergleiche, Statistiken und eigene Projekte.',nq:99,ns:99,ni:99}
];

/* Rubriken: Name → vorgeschlagene Art und Layout */
D.rubrics = {
 'Frage des Monats':{kind:'survey',lay:'survey',half:1},'Witz des Monats':{kind:'text',lay:'creative',half:1},'Unnützes Wissen':{kind:'text',lay:'knowledge',half:1},
 'Echt jetzt?!':{kind:'text',lay:'knowledge',half:1},'Das geheime Foto':{kind:'puzzle',lay:'puzzle',half:1},'Lehrer undercover':{kind:'steckbrief',lay:'steckbrief'},
 'Kinder testen':{kind:'test',lay:'test'},'Du entscheidest!':{kind:'proscon',lay:'proscon'},'Der kleine Erfinder':{kind:'text',lay:'creative',half:1},
 'Die gute Nachricht':{kind:'text',lay:'classic',half:1},'Früher gegen heute':{kind:'proscon',lay:'proscon'},'Schon gewusst?':{kind:'text',lay:'knowledge',half:1},
 'Die Welt in Zahlen':{kind:'top5',lay:'top5'},'Eure Post':{kind:'news',lay:'news',half:1},'Der Reporter unterwegs':{kind:'text',lay:'reportage'},
 'Unsere Top 5':{kind:'top5',lay:'top5'},'Rekordverdächtig':{kind:'top5',lay:'top5',half:1},'Das Kinderrezept':{kind:'recipe',lay:'recipe'},
 'Die Kreativ-Challenge':{kind:'text',lay:'creative'},'Das würde ich ändern!':{kind:'text',lay:'classic',half:1},'Was uns glücklich macht':{kind:'top5',lay:'top5',half:1},
 'Die Seite der Leser':{kind:'news',lay:'news'}
};

/* Art des Beitrags aus dem Thema ableiten */
D.guessKind = function(title, themeId){
  const t = (title||'').toLowerCase();
  const rules = [
   [/interview/,'interview','interview'],[/umfrage|frage des monats/,'survey','survey'],[/pro-und-kontra|pro und kontra|hausaufgaben abgeschafft|du entscheidest|sind unsere pausen|brauchen wir/,'proscon','proscon'],
   [/top-5|top 5|empfehlungen|rekordverdächtig/,'top5','top5'],[/rezept/,'recipe','recipe'],[/steckbrief|lehrer undercover/,'steckbrief','steckbrief'],
   [/comic/,'comic','comic'],[/rätsel|quiz|suchbild|labyrinth|geheimschrift|wer bin ich|fünf fehler|geheime foto|emoji|scherzfrage/,'puzzle','puzzle'],
   [/radiergummi|papierflieger|im test|geschmackstest|spielplatz-check|testen|ausprobieren|vergleich/,'test','test'],[/fotocollage|collage/,'collage','collage'],
   [/witz|gute nachricht|leserbrief|nachrichten/,'news','news']
  ];
  for (const [re,kind,lay] of rules) if (re.test(t)) return {kind,lay};
  const o = D.orders[themeId]; const lay = o ? o.lay[0] : 'classic';
  const k = ['classic','reportage','twocol','picturestory','creative','knowledge','free'].includes(lay)?'text':lay;
  return {kind:k==='news'?'news':k,lay};
};

D.checklists = {
 base:['Ich habe ein Thema gefunden.','Ich habe Informationen gesammelt.','Ich habe eine passende Überschrift geschrieben.','Ich habe meinen eigenen Beitrag erstellt.','Ich habe überprüft, ob meine Informationen stimmen.','Ich habe passende Bilder ausgesucht.','Ich habe meinen Beitrag noch einmal gelesen.','Ich habe die Bildrechte überprüft.','Ich habe mir die Vorschau angesehen.','Ich bin mit meinem Beitrag zufrieden.','Ich habe meinen Beitrag gespeichert.'],
 comic:['Ich habe eine Hauptfigur erfunden.','Meine Bilder erzählen eine Geschichte von vorn bis hinten.','Die Sprechblasen sind kurz und gut lesbar.','Ich habe meinen Comic jemandem gezeigt.','Alle Bilder sind von mir selbst gemacht.','Ich habe mir die Vorschau angesehen.','Ich bin mit meinem Beitrag zufrieden.','Ich habe meinen Beitrag gespeichert.'],
 interview:['Ich habe meine Interviewpartnerin oder meinen Interviewpartner vorher gefragt, ob ich das veröffentlichen darf.','Ich habe meine Fragen vorbereitet.','Ich habe die Antworten richtig aufgeschrieben.','Ich habe einen besonderen Satz als Zitat ausgewählt.','Meine Interviewpartnerin oder mein Interviewpartner hat den Text gelesen.','Ich habe ein Foto – und dafür eine Erlaubnis.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 survey:['Ich habe meine Frage klar und fair gestellt.','Ich habe die Stimmen genau gezählt.','Niemand wurde mit Namen genannt.','Ich habe die Gesamtzahl der befragten Kinder angegeben.','Ich habe das Ergebnis in eigenen Worten aufgeschrieben.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 puzzle:['Ich habe jedes Rätsel selbst gelöst.','Die Lösungen stimmen.','Ich habe ein Rätsel einem anderen Kind gegeben und ausprobiert.','Das Rätsel ist weder zu leicht noch zu schwer.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 test:['Der Test war für alle Kandidaten gleich fair.','Ich habe meine Kriterien aufgeschrieben.','Ich habe die Sterne ehrlich vergeben.','Ich habe den Testsieger begründet.','Ich habe nichts schlechtgemacht, was ich nicht begründen kann.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 recipe:['Ich habe das Rezept selbst ausprobiert.','Alle Zutaten und Mengen stehen da.','Ich habe die Schritte nummeriert.','Ich habe aufgeschrieben, wo Erwachsene helfen müssen.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 steckbrief:['Alle Angaben im Steckbrief stimmen.','Ich habe mindestens zwei Quellen benutzt.','Mein Bild gehört mir oder darf benutzt werden.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.'],
 proscon:['Ich habe Pro und Kontra gleich fair behandelt.','Ich habe meine eigene Meinung im Fazit klar gemacht.','Niemand wird schlechtgemacht.','Ich habe mir die Vorschau angesehen.','Ich habe meinen Beitrag gespeichert.']
};
D.photoRule = 'Ich habe die Menschen auf den Fotos gefragt, ob das Foto in die Zeitung darf.';

D.kidHints = [
 {q:'Darf ich dieses Foto verwenden?',a:'Ja, wenn du es selbst gemacht hast – und alle, die darauf zu sehen sind, einverstanden sind. Bei Kindern fragen auch die Eltern. Fotos aus dem Internet darfst du nicht einfach nehmen.'},
 {q:'Stimmt diese Information?',a:'Prüfe sie in einer zweiten Quelle, zum Beispiel in einem Kinderbuch oder bei einem Menschen, der sich auskennt. Schreibe nur, was du auch erklären kannst.'},
 {q:'Ist mein Beitrag fair?',a:'Würde ich mich wohlfühlen, wenn jemand so über mich schreibt? Schreibe nichts, was jemanden bloßstellt oder auslacht.'},
 {q:'Habe ich die Person gefragt?',a:'Wenn du jemanden zitierst oder fotografierst, frage vorher: „Darf ich das in der Schülerzeitung veröffentlichen?“'},
 {q:'Darf ich diesen Text übernehmen?',a:'Nein. Schreibe in eigenen Worten auf, was du verstanden hast. Wenn du einen Satz genau übernimmst, setze ihn in Anführungszeichen und schreibe dazu, woher er ist.'}
];
