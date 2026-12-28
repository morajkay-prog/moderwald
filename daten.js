'use strict';
/* ---------- Werte zum Drehen ---------- */
const PLATZ2=10,PLATZ3=25,MAXLV=60;
const STUFEN=['Keim','Trieb','Blüte','Riesenpflanze','Urpflanze','Weltenpflanze'],WACHS=[null,{d:6},{d:18,z:1,n:6},{d:45,z:2,n:9},{d:110,z:3,n:12},{d:160,z:4,n:15}],SM=[0,1,1.5,2.1,2.9,4,4.8];
const PF={
 chili:{n:'Chili',cd:60,p:'Dein Wurzelhieb steckt Gegner in Brand.',a:'Wirf eine Chili wie einen Molotow. Brennt auch Dornen weg.'},
 kaktus:{n:'Kugelkaktus',cd:14,p:'Wer dich schlägt, nimmt selbst Schaden.',a:'Stachelschild: 4 Sekunden kaum Schaden, doppelte Stacheln.'},
 falle:{n:'Venusfliegenfalle',cd:8,p:'Jeder Treffer heilt dich ein wenig.',a:'Schnappbiss: viel Schaden und Heilung.'},
 liane:{n:'Liane',cd:10,p:'Dein Wurzelhieb reicht viel weiter.',a:'Zieht den nächsten Gegner heran und würgt ihn.'},
 kanne:{n:'Kannenpflanze',cd:16,p:'Säure: Getroffene Gegner nehmen 15 % mehr Schaden.',a:'Spuckt eine Säurepfütze, die Gegner zersetzt.'},
 passion:{n:'Passionsblume',cd:20,p:'Du schlägst schneller zu.',a:'Rankennetz: fesselt alle Gegner in der Nähe.'},
 titan:{n:'Titanwurz',cd:24,p:'Dein Gestank tarnt dich: Gegner bemerken dich später.',a:'Stinkwolke: Gegner in der Nähe laufen vor dir weg.'},
 mimose:{n:'Mimose',cd:12,p:'Manchmal klappt sie zu und du nimmst keinen Schaden.',a:'Block: Der nächste Treffer wird zum starken Konter.'},
 loewe:{n:'Mondlöwenzahn',cd:18,p:'Du heilst langsam von selbst.',a:'Schirmchen-Sturm: Samen verfolgen die Gegner.'},
 sandb:{n:'Sandbüchsenbaum',cd:20,p:'Besiegte Gegner explodieren.',a:'Streubombe: Fünf Früchte explodieren vor dir.'},
 bambus:{n:'Bambus',cd:9,p:'Deine Rolle lädt schon nach 3 statt 5 Sekunden wieder auf.',a:'Speerstoß: trifft alle Gegner in einer Linie.'},
 sonne:{n:'Sonnenblume',cd:26,p:'Du bekommst 20 % mehr Erfahrung.',a:'Sonnenstrahl: brennt alles in Blickrichtung weg.'}};
const BOSSPFL=['falle','passion','loewe','sonne'];
const GT={
 skelett:{n:'Moosskelett',hp:46,dmg:9,spd:105,art:'nah',reich:66,wind:.5,rec:.8,xp:14,r:17,g:0},
 stumpf:{n:'Stumpfzombie',hp:80,dmg:15,spd:62,art:'nah',reich:72,wind:.7,rec:1,xp:20,r:19,g:0},
 moder:{n:'Moderblume',hp:42,dmg:8,spd:70,art:'spuck',reich:270,wind:.55,rec:1.5,xp:16,r:17,proj:'schleim',g:0},
 wolf:{n:'Wurzelwolf',hp:52,dmg:12,spd:150,art:'sprung',reich:180,wind:.45,rec:1.1,xp:20,r:20,g:0},
 moench:{n:'Moosmönch',hp:60,dmg:11,spd:95,art:'nah',reich:68,wind:.5,rec:.8,xp:18,r:17,g:0},
 kerze:{n:'Kerzenträger',hp:50,dmg:11,spd:70,art:'spuck',reich:290,wind:.6,rec:1.4,xp:20,r:17,proj:'glut',g:0},
 speier:{n:'Wasserspeier',hp:84,dmg:15,spd:120,art:'sprung',reich:210,wind:.6,rec:1.2,xp:26,r:20,flug:14,g:0},
 gloeckner:{n:'Glöckner',hp:76,dmg:13,spd:60,art:'wurzel',reich:290,wind:.85,rec:1.6,xp:26,r:18,g:0},
 kannen:{n:'Kannenzombie',hp:62,dmg:11,spd:70,art:'spuck',reich:280,wind:.5,rec:1.3,xp:19,r:19,proj:'schleim',g:1},
 spinne:{n:'Orchideenspinne',hp:48,dmg:12,spd:165,art:'sprung',reich:200,wind:.4,rec:1,xp:20,r:20,g:1},
 schlange:{n:'Rankenschlange',hp:58,dmg:13,spd:125,art:'nah',reich:80,wind:.4,rec:.7,xp:20,r:20,g:1},
 steinw:{n:'Steinwächter',hp:130,dmg:19,spd:52,art:'wurzel',reich:200,wind:.8,rec:1.4,xp:30,r:22,g:1},
 leiche:{n:'Wasserleiche',hp:110,dmg:17,spd:58,art:'nah',reich:78,wind:.7,rec:.9,xp:24,r:22,g:2},
 hexe:{n:'Reiherhexe',hp:60,dmg:13,spd:78,art:'wurzel',reich:310,wind:.75,rec:1.3,xp:24,r:17,g:2},
 egel:{n:'Riesenegel',hp:80,dmg:14,spd:110,art:'sprung',reich:170,wind:.55,rec:.9,xp:22,r:22,g:2},
 irrlicht:{n:'Irrlicht',hp:42,dmg:11,spd:115,art:'spuck',reich:260,wind:.4,rec:1.1,xp:20,r:14,flug:18,proj:'glut',g:2},
 mumie:{n:'Palmenmumie',hp:95,dmg:15,spd:72,art:'nah',reich:72,wind:.6,rec:.8,xp:23,r:18,g:3},
 skorpion:{n:'Kaktusskorpion',hp:70,dmg:15,spd:130,art:'sprung',reich:190,wind:.45,rec:1,xp:24,r:23,g:3},
 schakal:{n:'Schakalwache',hp:66,dmg:14,spd:105,art:'nah',reich:92,wind:.45,rec:.7,xp:23,r:17,g:3},
 golem:{n:'Sandgolem',hp:160,dmg:22,spd:50,art:'wurzel',reich:210,wind:.85,rec:1.3,xp:34,r:23,g:3},
 sporling:{n:'Sporling',hp:20,dmg:5,spd:62,xp:7,r:13,g:0,schwach:1},
 knochenratte:{n:'Knochenratte',hp:15,dmg:5,spd:118,xp:7,r:13,g:0,schwach:1},
 moderkaefer:{n:'Moderkäfer',hp:22,dmg:6,spd:78,xp:7,r:14,g:1,schwach:1},
 schlammling:{n:'Schlammling',hp:24,dmg:6,spd:58,xp:8,r:14,g:2,schwach:1},
 dornenball:{n:'Dornenball',hp:20,dmg:7,spd:90,xp:8,r:14,g:3,schwach:1},
 schattling:{n:'Schattling',hp:22,dmg:7,spd:105,xp:9,r:13,g:4,schwach:1},
 mimik:{n:'Mimik',hp:120,dmg:12,spd:120,xp:34,r:20,g:0},
 bischof:{n:'Der Dornenbischof',hp:1250,dmg:15,spd:62,art:'boss',xp:180,r:46,boss:1,akt:[0,1,1,2],akt2:[6,9],ruf:'moench',g:0},
 koenigin:{n:'Die Blutkönigin',hp:1300,dmg:15,spd:55,art:'boss',xp:180,r:48,boss:1,akt:[0,3,3,2],akt2:[10,9],ruf:'spinne',g:1},
 kroete:{n:'Der Krötenkönig',hp:1500,dmg:17,spd:60,art:'boss',xp:180,r:54,boss:1,akt:[4,4,2,1],akt2:[7,10],ruf:'egel',g:2},
 pharao:{n:'Der Kaktuspharao',hp:1450,dmg:17,spd:68,art:'boss',xp:180,r:46,boss:1,akt:[3,5,1,0],akt2:[8,7],ruf:'mumie',g:3},
 schatten:{n:'Der Schattenwächter',hp:2400,dmg:19,spd:82,art:'boss',xp:400,r:50,boss:1,akt:[0,1,2,3,4,5],akt2:[6,8,9,10],ruf:'irrlicht',g:4},
 waechter:{n:'Der Moorwächter',hp:1700,dmg:19,spd:52,art:'boss',xp:260,r:56,boss:1,akt:[0,1,4],ruf:'irrlicht',g:2}};
// Schwache Gegner je Gebiet, sie leben draußen und bilden die kleinen Camps
const SCHWACH=[['sporling','knochenratte'],['moderkaefer'],['schlammling'],['dornenball'],['schattling']];
// Draußen sind alle Gegner schwächer als in den Dungeons
const DRAUSSEN={hp:.95,dmg:.65,xp:1.9};
// Camps sind härter als Streuner: 1 das erste Camp am Dorf, 2 kleine, 3 große Camps. zug = wie viele zugleich angreifen
const CAMP=[null,{hp:1.1,dmg:.75,zug:2},{hp:1.6,dmg:.9,zug:2},{hp:2.7,dmg:1.35,zug:3}];
// Im Dungeon je Gebiet [Leben, Schaden]: erst Welt (nichts), dann Bosse, dann alle anderen
const DGK=[[1,1],[[1.2,1.15],[1.65,1.6],[1.9,1.75],[1.85,1.55],[1,1.15]],[[1.3,1.2],[1.8,1.7],[2,1.7],[1.7,1.75],[1.8,1.75]]];
// Stärke je Gebiet
const GF=[{hp:1,d:1,x:1},{hp:2.4,d:3,x:2.2},{hp:4.4,d:5.5,x:4},{hp:7.4,d:9.6,x:6.5},{hp:12,d:16,x:10}];
const DU=[{k:'kapelle',ein:'kapelle',mob:['moench','kerze','speier','gloeckner'],boss:'bischof',falle:'stachel',amb:[112,110,146],li:'warm'},{k:'tempel',ein:'tempel',mob:['kannen','spinne','schlange','steinw'],boss:'koenigin',falle:'schuss',amb:[108,140,116],li:'gruen'},{k:'festung',ein:'festung',mob:['leiche','hexe','egel','irrlicht'],boss:'kroete',falle:'stachel',amb:[96,130,134],li:'tuerkis'},{k:'grab',ein:'wuestengrab',mob:['mumie','skorpion','schakal','golem'],boss:'pharao',falle:'schuss',amb:[156,128,112],li:'warm'},{k:'urbaum',ein:'urbaum',mob:['irrlicht','hexe','schakal','steinw'],boss:'schatten',falle:'beide',amb:[112,92,150],li:'lila'}];
const MINI=[['Knochenhans','skelett'],['Alter Borkenbeißer','wolf'],['Mama Achtbein','spinne'],['Der Tempelbrecher','steinw'],['Schlammgrete','leiche'],['Der Langschnabel','hexe'],['Giftschere','skorpion'],['Der Dünenkoloss','golem']];
const RETTE=[['Moosmarie','kennt sich mit Heilkräutern aus: +15 Leben.'],['Tannenzapf','baut Truhen: 10 % mehr Bernstein.'],['Opa Wurzel','erzählt Geschichten: 5 % mehr Erfahrung.'],['Lianenlotte','bindet Seile: Du läufst etwas schneller.'],['Schilfpeter','fischt Mondwasser: Du trägst 2 Flaschen mehr.'],['Nebelnora','kennt das Moor: +25 Leben.'],['Dattelino','handelt gut: Der Laden wird 15 % billiger.'],['Steinfried','hilft dem Schmied: Ausrüstung kostet 15 % weniger.']];
const STEINE=['Am Anfang war der Urbaum. Aus seinen Blättern fiel jeden Morgen Licht, und alles wuchs.','Er hatte einen Wächter aus Holz und Laub. Der sah dir sehr ähnlich.','Eines Tages fand der Wächter einen Setzling, so klein wie ein Finger. Er nannte ihn Bruder.','Da kroch der Moder aus der Tiefe und griff nach dem Setzling.','Der Wächter stellte sich dazwischen und nahm den Moder in sich auf. Zuerst wurden nur seine Finger schwarz.','Er verschloss den Urbaum, damit niemand sah, wie er sich veränderte.','Die Toten hörten den Moder und standen auf. Der Nebel kam in einer einzigen Nacht.','Viermal wurde das letzte Licht gestohlen: vom Bischof, von der Königin, vom Krötenkönig und von den Wachen des schlafenden Pharaos.','Jeder Dieb sperrte einen Lichtsamen weg. Ohne sie bleibt der Urbaum blind.','Doch einen Setzling trug er fort, weit nach Westen, vor eine Mauer.','Die Dorfbewohner gossen ihn, ohne zu wissen, was er war.','Der Setzling bist du.','Hier endet die Spur. Am Fuß des Urbaums steht mit zittriger Hand: „Kleiner Bruder, mach, dass es aufhört.“'];
const KAPITEL=[
 {t:'Der letzte Setzling',s:'Der Urbaum hielt die Welt am Leben. Dann wurde sein Wächter vom Moder verdorben. Er legte Nebel über das Land und weckte die Toten. Du bist der letzte Setzling des Urbaums. Finde die vier Lichtsamen und bring das Licht zurück.'},
 {t:'Der erste Lichtsamen',s:'Der Samen des Bischofs glüht in deiner Brust. Im Norden reißt der Nebel auf: Dort beginnt der Dschungel, und irgendwo singt die Blutkönigin.'},
 {t:'Der zweite Lichtsamen',s:'Die Königin verwelkt, und ihr Lied verstummt. Im Osten hebt sich der Nebel vom Moor. Unter dem Schlamm bläht sich der Krötenkönig.'},
 {t:'Der dritte Lichtsamen',s:'Mit dem dritten Samen spürst du die Wurzeln des Urbaums. Der Weg in die Wüste im Süden ist frei. Im Grab des Pharaos liegt das letzte Licht.'},
 {t:'Der vierte Lichtsamen',s:'Alle vier Samen leuchten. In der Mitte der Welt öffnet sich der Nebel, und der Urbaum steht vor dir. Sein Tor hängt in Ketten. In seinem Herzen wartet der Schattenwächter, dein großer Bruder.'},
 {t:'Das Licht kehrt zurück',s:'Der Moder hat deinen Bruder losgelassen. Ihr habt ihn zu zweit besiegt, und das ganze Dorf stand dabei. Der Urbaum treibt wieder aus. In den Dungeons regt sich noch Moder: Dort warten höhere Stufen mit besserer Beute. Und unter dem Eis steht ein Tor einen Spalt weit offen.'}];
