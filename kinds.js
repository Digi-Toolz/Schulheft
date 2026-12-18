/* Beitragsarten: Eingabefelder (Formulare), Standardinhalte und Beispielinhalte.
   Inhalte (article.c) sind strikt von Layouts getrennt: ein Layoutwechsel verändert sie nie. */
'use strict';
const K = {};
const R = (k,l,t,o)=>{ if(t&&typeof t==='object'){ o=t; t=undefined; } return Object.assign({k,l},t?{t}:{},o||{}); };

K.kinds = {
 text:{name:'Bericht / Geschichte',icon:'📝',fields:[
  R('headline','Überschrift','text',{ph:'Eine Überschrift, die neugierig macht',max:70}),
  R('sub','Unterüberschrift','text',{ph:'Ein Satz, der erklärt, worum es geht',max:110}),
  R('author','Reportername','text',{ph:'Dein Vorname'}),
  R('body','Dein Text','long',{ph:'Schreibe hier deinen Text …',sub:true}),
  R('quote','Zitat hervorheben','text',{ph:'Ein besonders schöner Satz aus deinem Text',max:140}),
  R('box','Infokasten','box'),
  R('facts','Faktenkästen','rows',{cols:[R('t','Titel',{ph:'Zum Beispiel: Rekord'}),R('x','Text',{long:1})],max:4,add:'Faktenkasten hinzufügen'}),
  R('images','Fotos und Zeichnungen','images',{max:6})]},
 news:{name:'Kurze Nachrichten',icon:'🗞️',fields:[
  R('headline','Titel der Seite','text',{ph:'Kurz gemeldet'}),R('author','Reportername','text'),
  R('items','Meldungen','rows',{cols:[R('t','Überschrift'),R('x','Text',{long:1})],max:5,add:'Meldung hinzufügen'}),R('images','Foto','images',{max:1})]},
 interview:{name:'Interview',icon:'🎤',fields:[
  R('headline','Überschrift','text',{ph:'Zum Beispiel: Ein Tag mit …',max:70}),R('author','Reportername','text'),
  R('partner','Interviewpartner','pair',{a:R('name','Name'),b:R('role','Wer ist das? (z. B. Hausmeister)')}),
  R('qa','Fragen und Antworten','rows',{cols:[R('q','Frage'),R('a','Antwort',{long:1})],max:8,add:'Frage hinzufügen'}),
  R('quote','Zitat hervorheben','text',{max:140}),R('images','Foto','images',{max:1})]},
 survey:{name:'Umfrage',icon:'📊',fields:[
  R('headline','Überschrift','text',{ph:'Zum Beispiel: Euer Lieblings-Pausenspiel'}),R('author','Reportername','text'),
  R('question','Deine Frage','text',{ph:'Was ist dein Lieblings…?',max:100}),
  R('options','Antworten und Stimmen','votes',{max:6}),R('chart','Diagramm','select',{opts:[['bar','Balken'],['pie','Kreis']]}),
  R('body','Was zeigt das Ergebnis?','long',{ph:'Beschreibe das Ergebnis in eigenen Worten …'}),R('images','Foto','images',{max:1})]},
 steckbrief:{name:'Steckbrief',icon:'🪪',fields:[
  R('stype','Steckbrief-Art','select',{opts:[['tier','Tier'],['beruf','Beruf'],['person','Person'],['land','Land'],['sport','Sportart'],['buch','Buch'],['fantasie','Fantasiefigur']],tpl:true}),
  R('headline','Name','text',{ph:'Wer oder was ist es?'}),R('author','Reportername','text'),
  R('facts','Angaben','rows',{cols:[R('t','Was?'),R('x','Antwort')],max:9,add:'Angabe hinzufügen'}),
  R('body','Das ist besonders','long',{ph:'Was ist das Besondere?'}),R('images','Bild','images',{max:1})]},
 test:{name:'Testbericht',icon:'⭐',fields:[
  R('headline','Überschrift','text',{ph:'Zum Beispiel: Welcher Radiergummi ist der beste?'}),R('author','Reportername','text'),
  R('criteria','Meine Kriterien (bis zu 4)','list',{max:4,ph:'Zum Beispiel: Radierkraft'}),
  R('cands','Testkandidaten (Sterne antippen)','stars',{max:5}),
  R('winner','Testsieger','text',{ph:'Wer hat gewonnen?'}),R('body','Begründung','long',{ph:'Warum ist das der Testsieger? Wie habt ihr getestet?'}),R('images','Foto','images',{max:1})]},
 proscon:{name:'Pro und Kontra',icon:'⚖️',fields:[
  R('headline','Überschrift','text',{ph:'Sollten …?'}),R('author','Reportername','text'),
  R('pro','Das spricht dafür (Pro)','list',{max:5,ph:'Ein Grund dafür'}),R('con','Das spricht dagegen (Kontra)','list',{max:5,ph:'Ein Grund dagegen'}),
  R('body','Meine Meinung (Fazit)','long',{ph:'Ich finde, dass … weil …'})]},
 top5:{name:'Top 5',icon:'🏆',fields:[
  R('headline','Überschrift','text',{ph:'Unsere Top 5 …'}),R('author','Reportername','text'),
  R('items','Platz 1 bis 5','rows',{cols:[R('t','Name'),R('x','Warum?',{long:1})],max:5,min:5,fixed:true}),R('images','Foto','images',{max:1})]},
 recipe:{name:'Rezept',icon:'🍪',fields:[
  R('headline','Name des Rezepts','text'),R('author','Reportername','text'),R('portions','Portionen','text',{ph:'z. B. 4'}),R('time','Dauer','text',{ph:'z. B. 20 Minuten'}),
  R('ingredients','Zutaten','list',{max:12,ph:'z. B. 2 Eier'}),R('steps','Zubereitung','list',{max:8,ph:'Schritt beschreiben',long:1}),
  R('hint','Tipp','text',{ph:'Dein bester Tipp'}),R('images','Foto','images',{max:1})]},
 puzzle:{name:'Rätsel',icon:'🧩',fields:[
  R('headline','Titel der Rätselseite','text',{ph:'Knobelspaß'}),R('author','Reportername','text'),
  R('items','Rätsel','puzzle',{max:6}),R('sol','Lösungen','select',{opts:[['page','Auf der Lösungsseite'],['here','Direkt unter den Rätseln']]}),R('images','Bilder für Bilderrätsel','images',{max:2})]},
 comic:{name:'Comic',icon:'💬',fields:[
  R('headline','Titel','text',{ph:'Wie heißt dein Comic?'}),R('author','Reportername','text'),
  R('n','Anzahl der Bildfelder','select',{opts:[[2,'2'],[3,'3'],[4,'4'],[6,'6']],num:true}),
  R('panels','Sprechblasen und Texte','rows',{cols:[R('t','Sprechblase')],max:6,fixed:true,count:'n'}),R('images','Bilder (Zeichnungen oder Fotos)','images',{max:6})]},
 collage:{name:'Fotocollage',icon:'🖼️',fields:[
  R('headline','Überschrift','text'),R('author','Reportername','text'),R('sub','Kurzer Text','text',{max:160}),R('images','Fotos und Zeichnungen','images',{max:6})]}
};
K.kinds.cover = {name:'Titelseite',icon:'📕',sys:1,fields:[R('headline','Zeitungsname','text'),R('sub','Untertitel','text'),R('teasers','Schlagzeilen (leer = automatisch)','list',{max:4}),R('images','Titelbild','images',{max:1})]};
K.kinds.toc = {name:'Inhaltsverzeichnis',icon:'📑',sys:1,fields:[R('headline','Überschrift','text'),R('body','Begrüßung','long')]};
K.kinds.team = {name:'Redaktionsteam',icon:'👥',sys:1,fields:[R('headline','Überschrift','text'),R('members','Mitglieder (leer = automatisch)','rows',{cols:[R('t','Name'),R('x','Aufgabe')],max:12,add:'Mitglied hinzufügen'}),R('body','Text','long'),R('images','Teamfoto (nur mit Einwilligung!)','images',{max:1})]};
K.kinds.impressum = {name:'Impressum',icon:'ℹ️',sys:1,fields:[R('headline','Überschrift','text'),R('body','Angaben','long')]};
K.kinds.back = {name:'Rückseite',icon:'📘',sys:1,fields:[R('headline','Spruch','text'),R('body','Nächste Ausgabe / Aufruf','long'),R('images','Bild','images',{max:1})]};
K.kinds.solutions = {name:'Lösungsseite',icon:'🔑',sys:1,fields:[R('headline','Überschrift','text')]};

K.sample = {
 text:{headline:'Drei Tage voller Abenteuer',sub:'Unsere Klassenfahrt zur Jugendherberge war einfach spitze',author:'Mia',
  body:'Am Montag ging es endlich los! Schon im Bus haben wir gesungen und Süßigkeiten getauscht. Als wir ankamen, haben wir sofort unsere Zimmer ausgesucht.\n\n## Die Nachtwanderung\nAm zweiten Abend gab es eine Nachtwanderung mit Taschenlampen. Im Wald hat es geknackt und alle sind ganz dicht zusammengerückt. Plötzlich leuchtete ein Augenpaar – es war nur ein neugieriger Fuchs!\n\nAm besten gefallen hat mir das Lagerfeuer mit Stockbrot. Ich habe sieben andere Kinder gefragt: Fast alle fanden die Nachtwanderung am spannendsten. Am Mittwoch sind wir müde, aber glücklich nach Hause gefahren.',
  quote:'Plötzlich leuchtete ein Augenpaar – es war nur ein neugieriger Fuchs!',box:{t:'Gut zu wissen',x:'Die Jugendherberge liegt mitten im Wald. 42 Kinder und 6 Erwachsene waren dabei.'},
  facts:[{t:'Dauer',x:'3 Tage'},{t:'Kinder',x:'42'},{t:'Lieblings-Abend',x:'Lagerfeuer'}],images:[{id:'svg:bus',cap:'Der Bus brachte uns in den Wald.'},{id:'svg:forest',cap:'Hier fand die Nachtwanderung statt.'},{id:'svg:fire',cap:'Stockbrot am Lagerfeuer'}]},
 news:{headline:'Kurz gemeldet',author:'Redaktion',items:[{t:'Neuer Kicker im Flur',x:'Seit Montag steht ein Tischkicker in der OGS. Gespielt wird in der Mittagspause.'},{t:'Büchertausch',x:'Am Freitag könnt ihr Bücher mitbringen und tauschen. Jedes Kind darf bis zu drei Bücher mitnehmen.'},{t:'Schulgarten blüht',x:'Die Klasse 3b hat 40 Tulpenzwiebeln gepflanzt. Im Frühling blüht der Garten bunt.'}],images:[]},
 interview:{headline:'Ein Tag mit Herrn Berger',author:'Jonas',partner:{name:'Herr Berger',role:'Hausmeister'},
  qa:[{q:'Wann beginnt dein Arbeitstag?',a:'Schon um halb sieben. Dann schließe ich die Schule auf und prüfe, ob alles in Ordnung ist.'},{q:'Was machst du am liebsten?',a:'Ich repariere gern kaputte Dinge. Wenn ein Stuhl wieder steht, freue ich mich.'},{q:'Was weiß kaum jemand über deine Arbeit?',a:'Ich habe über 200 Schlüssel an meinem Bund!'}],
  quote:'Ich habe über 200 Schlüssel an meinem Bund!',images:[{id:'svg:keys',cap:'Herr Berger mit seinem Schlüsselbund'}]},
 survey:{headline:'Euer Lieblings-Pausenspiel',author:'Lena',question:'Welches Pausenspiel magst du am liebsten?',options:[{t:'Fangen',v:14},{t:'Fußball',v:11},{t:'Seilspringen',v:7},{t:'Verstecken',v:5}],chart:'bar',
  body:'Wir haben 37 Kinder aus allen Klassen gefragt. Fangen hat gewonnen – dicht gefolgt von Fußball. Viele Kinder sagten, dass sie bei Fangen am meisten rennen können.',images:[{id:'svg:yard',cap:'Auf dem Schulhof ist immer etwas los.'}]},
 steckbrief:{stype:'tier',headline:'Der Rotfuchs',author:'Emil',facts:[{t:'Lebensraum',x:'Wald, Wiesen und Städte'},{t:'Größe',x:'ca. 70 cm lang'},{t:'Nahrung',x:'Mäuse, Beeren, Insekten'},{t:'Alter',x:'bis zu 10 Jahre'},{t:'Besonderheit',x:'Er hört eine Maus unter dem Schnee'}],body:'Füchse sind sehr schlau. Sie leben meist allein und sind vor allem in der Dämmerung unterwegs.',images:[{id:'svg:fox',cap:'Ein junger Fuchs'}]},
 test:{headline:'Welcher Radiergummi ist der beste?',author:'Ida',criteria:['Radierkraft','Sauberkeit','Haltbarkeit'],cands:[{n:'Weißer Radierer',s:[5,4,3]},{n:'Knetradierer',s:[3,5,4]},{n:'Blauer Radierer',s:[4,3,5]}],winner:'Weißer Radierer',
  body:'Wir haben jeden Radierer mit dem gleichen Bleistift auf dem gleichen Papier getestet. Der Weiße radiert am saubersten und schnellsten. Der blaue hält am längsten.',images:[{id:'svg:eraser',cap:'Alle drei Testkandidaten'}]},
 proscon:{headline:'Sollten Hausaufgaben abgeschafft werden?',author:'Paul',pro:['Nach der Schule bleibt mehr Zeit zum Spielen.','Manche Aufgaben sind zu schwer ohne Hilfe.','Man kann sich besser erholen.'],con:['Man übt zu Hause, was man gelernt hat.','Man lernt, selbstständig zu arbeiten.','Eltern sehen, was ihr könnt.'],body:'Ich finde: Hausaufgaben sollten kürzer sein, aber nicht ganz verschwinden. Dann bleibt Zeit zum Üben und zum Spielen.'},
 top5:{headline:'Unsere Top 5 Pausenspiele',author:'Redaktion',items:[{t:'Fangen',x:'Ohne Material und für alle.'},{t:'Fußball',x:'Zusammen ein Tor schießen.'},{t:'Seilspringen',x:'Jeder kann besser werden.'},{t:'Verstecken',x:'Spannend und leise.'},{t:'Gummitwist',x:'Ein echter Klassiker.'}],images:[{id:'svg:soccer',cap:'Fußball ist ein Dauerbrenner.'}]},
 recipe:{headline:'Fruchtige Bananenmuffins',author:'Sofie',portions:'8',time:'30 Minuten',ingredients:['2 reife Bananen','150 g Mehl','80 g Zucker','1 Ei','1 Päckchen Backpulver','80 ml Öl'],steps:['Backofen auf 180 Grad vorheizen (macht ein Erwachsener).','Bananen mit der Gabel zerdrücken.','Alle Zutaten verrühren.','Teig in die Förmchen füllen.','20 Minuten backen – Erwachsene holen die Muffins heraus.'],hint:'Mit Schokostückchen schmecken sie noch besser!',images:[{id:'svg:muffin',cap:'Fertig zum Probieren'}]},
 puzzle:{headline:'Knobelspaß',author:'Redaktion',sol:'page',items:[{t:'quiz',q:'Welches Tier hat den längsten Hals?',a:'Giraffe',hint:'Es lebt in Afrika.'},{t:'scherz',q:'Was ist grün und klopft an die Tür?',a:'Ein Klopfsalat'},{t:'emoji',q:'🏫🍎📚',a:'Schule'},{t:'geheim',q:'Zeitung',a:'Zeitung',shift:3}],images:[]},
 comic:{headline:'Der Schulranzen-Held',author:'Noah',n:4,panels:[{t:'Heute ist Montag!'},{t:'Was? Mein Ranzen kann sprechen?'},{t:'Ich trage dich gern, aber lass das Pausenbrot drin!'},{t:'Abgemacht!'}],images:[{id:'svg:c1'},{id:'svg:c2'},{id:'svg:c3'},{id:'svg:c4'}]},
 collage:{headline:'Unser Schulfest in Bildern',author:'Fotoredaktion',sub:'Ein Tag voller Musik, Spiele und Kuchen.',images:[{id:'svg:yard',cap:'Aufbau am Morgen'},{id:'svg:soccer',cap:'Fußballturnier'},{id:'svg:muffin',cap:'Kuchenbuffet'},{id:'svg:fire',cap:'Abendstimmung'}]}
};
K.sample.cover={headline:'Die Reporterwerkstatt',sub:'Die Schülerzeitung für Kinder von Kindern',teasers:[],images:[{id:'svg:yard'}]};
K.sample.toc={headline:'Das steht drin',body:'Liebe Leserinnen und Leser, viel Spaß beim Lesen, Rätseln und Entdecken!'};
K.sample.team={headline:'Unser Redaktionsteam',members:[{t:'Mia',x:'Textreporterin'},{t:'Jonas',x:'Interviewreporter'},{t:'Lena',x:'Umfragereporterin'},{t:'Emil',x:'Forschungsreporter'}],body:'Wir treffen uns jeden Mittwoch in der Schülerzeitungs-AG.'};
K.sample.impressum={headline:'Impressum',body:'Herausgeber: Schülerzeitungs-AG\nSchule: Beispiel-Grundschule\nRedaktionsleitung: Frau Muster\nAuflage: 100 Exemplare\nBilder: Alle Bilder wurden von Kindern gezeichnet oder mit Einwilligung fotografiert.\nDie Inhalte stammen von Kindern. Veröffentlicht wurde erst nach Freigabe durch die Redaktionsleitung.'};
K.sample.back={headline:'Von Kindern. Für Kinder. Durch Kinderaugen.',body:'Nächste Ausgabe im Frühling. Habt ihr Ideen? Schreibt uns: Eure Post kommt in die Zeitung!',images:[]};
K.sample.solutions={headline:'Lösungen'};

/* Vorlagen für Steckbriefe */
K.steckTpl = {
 tier:['Lebensraum','Größe','Nahrung','Alter','Besonderheit'],beruf:['Was macht man?','Ausbildung','Werkzeug','Arbeitszeit','Das Beste daran'],
 person:['Alter','Wohnort','Lieblingsessen','Hobby','Das mag ich'],land:['Hauptstadt','Sprache','Flagge','Essen','Besonderheit'],
 sport:['Wie spielt man?','Wie viele Spieler?','Material','Regel','Bekannt für'],buch:['Autor/in','Worum geht es?','Für wen?','Seiten','Meine Wertung'],
 fantasie:['Superkraft','Alter','Wohnort','Lieblingsessen','Schwäche']
};

K.get = (o,p)=>{ if(p==='')return o; return p.split('.').reduce((a,k)=>a==null?a:a[k],o); };
K.set = (o,p,v)=>{ const ks=p.split('.'); let a=o; for(let i=0;i<ks.length-1;i++){ if(a[ks[i]]==null) a[ks[i]]=/^\d+$/.test(ks[i+1])?[]:{}; a=a[ks[i]]; } a[ks[ks.length-1]]=v; };
K.empty = (kind)=>{
 const c={images:[]}; const f=K.kinds[kind].fields;
 f.forEach(x=>{ if(x.k==='images')return;
  c[x.k] = x.t==='rows'?[]:x.t==='list'?[]:x.t==='votes'?[{t:'',v:0},{t:'',v:0}]:x.t==='pair'?{name:'',role:''}:x.t==='box'?{t:'',x:''}:x.t==='stars'?[{n:'',s:[0,0,0]}]:x.t==='puzzle'?[{t:'quiz',q:'',a:'',hint:''}]:x.t==='select'?(x.opts[0][0]):''; });
 if(kind==='top5') c.items=[1,2,3,4,5].map(()=>({t:'',x:''}));
 if(kind==='comic'){ c.n=4; c.panels=[1,2,3,4,5,6].map(()=>({t:''})); }
 if(kind==='steckbrief'){ c.stype='tier'; c.facts=K.steckTpl.tier.map(t=>({t,x:''})); }
 if(kind==='test'){ c.criteria=['','','']; c.cands=[{n:'',s:[0,0,0]},{n:'',s:[0,0,0]},{n:'',s:[0,0,0]}]; }
 if(kind==='interview') c.qa=[{q:'',a:''},{q:'',a:''},{q:'',a:''}];
 if(kind==='news') c.items=[{t:'',x:''},{t:'',x:''},{t:'',x:''}];
 if(kind==='recipe'){ c.ingredients=['','','']; c.steps=['','','']; }
 if(kind==='proscon'){ c.pro=['','','']; c.con=['','','']; }
 if(kind==='puzzle') c.sol='page';
 if(kind==='survey') c.chart='bar';
 return c;
};
