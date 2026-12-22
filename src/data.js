'use strict';
/* Static game data: countries, equipment, battalions, technology, laws, advisers, focus trees. */
const RES={S:'Steel',A:'Aluminium',R:'Rubber',O:'Oil',T:'Tungsten',K:'Chromium'};
const TERR={p:['Plains',0,1],f:['Forest',-.15,.8],h:['Hills',-.25,.75],m:['Mountains',-.45,.55],u:['Urban',-.3,.9],d:['Desert',-.05,.85],s:['Marsh',-.35,.55]}; // name, attacker modifier, speed
const IDEO={dem:['Democratic','#4f7fc4'],fas:['Fascist','#7a6a55'],com:['Communist','#b5342b'],neu:['Non-aligned','#8c8c84']};

/* tag: name, adjective, colour, ideology, population (thousands), stability, war support, divisions [infantry, mobile, armour, mountain], leader, flag */
const NATION={
GER:['German Reich','German','#6b7268','fas',67000,.72,.45,[26,2,1,1],'Adolf Hitler','h:111,eee,b22'],
ENG:['United Kingdom','British','#c2806a','dem',47000,.70,.20,[15,2,1,0],'Stanley Baldwin','x:1f3a7a,eee,c22'],
FRA:['France','French','#4d79b0','dem',42000,.45,.20,[34,3,1,3],'Albert Sarraut','v:24409a,eee,d33'],
ITA:['Italy','Italian','#6f9a5e','fas',43000,.65,.35,[26,2,1,4],'Benito Mussolini','v:2a8a48,eee,c33'],
SOV:['Soviet Union','Soviet','#a83c32','com',162000,.55,.40,[62,8,4,2],'Joseph Stalin','s:b3201c,f2c230'],
USA:['United States','American','#5c86a6','dem',128000,.80,.05,[10,2,0,0],'Franklin D. Roosevelt','t:c33,eee,24407a'],
POL:['Poland','Polish','#c58aa0','neu',34000,.60,.55,[24,7,0,1],'Ignacy Mościcki','h:eee,d23'],
CZE:['Czechoslovakia','Czechoslovak','#5aa6a0','dem',14700,.60,.40,[14,2,1,1],'Edvard Beneš','c:eee,d23,24559a'],
AUS:['Austria','Austrian','#d6d0c2','neu',6700,.40,.25,[5,0,0,2],'Kurt Schuschnigg','h:c23,eee,c23'],
HUN:['Hungary','Hungarian','#c07a4e','neu',9000,.60,.40,[7,2,0,0],'Miklós Horthy','h:c33,eee,376'],
ROM:['Romania','Romanian','#d0b04a','neu',15600,.50,.30,[18,3,0,2],'Carol II','v:24409a,f2c230,c23'],
YUG:['Yugoslavia','Yugoslav','#7b8fc9','neu',15000,.40,.35,[17,2,0,3],'Prince Paul','h:24409a,eee,c23'],
BUL:['Bulgaria','Bulgarian','#5f8a4a','neu',6300,.55,.30,[9,1,0,1],'Boris III','h:eee,296,c23'],
GRE:['Greece','Greek','#79b4d8','neu',7000,.45,.40,[11,1,0,2],'Ioannis Metaxas','g:2a62ad,eee'],
ALB:['Albania','Albanian','#9e4f4a','neu',1000,.40,.25,[2,0,0,0],'Zog I','s:c22,111'],
TUR:['Turkey','Turkish','#b8755c','neu',16000,.65,.30,[17,3,0,2],'Mustafa Kemal Atatürk','s:d22,eee'],
SPR:['Spanish Republic','Republican','#9c5fa0','dem',14500,.35,.45,[13,1,0,1],'Manuel Azaña','h:c33,f2c230,747'],
SPN:['Nationalist Spain','Nationalist','#d9b56a','fas',10000,.50,.60,[12,2,0,1],'Francisco Franco','h:b22,f2c230,b22'],
POR:['Portugal','Portuguese','#4f9170','neu',7000,.65,.20,[6,1,0,0],'António Salazar','v:275,c22,c22'],
BEL:['Belgium','Belgian','#d8c04a','dem',8300,.60,.20,[9,2,0,0],'Paul van Zeeland','v:111,f2c230,c33'],
HOL:['Netherlands','Dutch','#e09a50','dem',8500,.75,.15,[8,1,0,0],'Hendrikus Colijn','h:b22,eee,24409a'],
LUX:['Luxembourg','Luxembourgish','#8fc7dd','dem',300,.80,.10,[1,0,0,0],'Joseph Bech','h:d33,eee,5ad'],
SWI:['Switzerland','Swiss','#c9696b','dem',4200,.90,.30,[6,0,0,4],'Federal Council','p:c22,eee'],
DEN:['Denmark','Danish','#d58f8a','dem',3700,.75,.10,[3,0,0,0],'Thorvald Stauning','n:c23,eee'],
NOR:['Norway','Norwegian','#8d6f9e','dem',2900,.75,.15,[4,0,0,1],'Johan Nygaardsvold','n:c23,24407a'],
SWE:['Sweden','Swedish','#4f8fbf','dem',6300,.85,.20,[9,1,0,1],'Per Albin Hansson','n:2565a5,f2c230'],
FIN:['Finland','Finnish','#a9bfd6','dem',3600,.75,.60,[9,1,0,0],'Kyösti Kallio','n:eee,24559a'],
EST:['Estonia','Estonian','#6fa7c9','neu',1130,.60,.30,[2,0,0,0],'Konstantin Päts','h:3a7ec0,111,eee'],
LAT:['Latvia','Latvian','#8f4a58','neu',1950,.60,.30,[3,0,0,0],'Kārlis Ulmanis','h:923,eee,923'],
LIT:['Lithuania','Lithuanian','#b9a95a','neu',2500,.60,.30,[3,1,0,0],'Antanas Smetona','h:f2c230,275,b33'],
IRE:['Ireland','Irish','#58a06c','dem',2950,.75,.10,[2,0,0,0],'Éamon de Valera','v:275,eee,e83'],
IRQ:['Iraq','Iraqi','#a8925c','neu',3600,.45,.25,[3,0,0,0],'Ghazi I','h:111,eee,275'],
PER:['Iran','Iranian','#7fa08a','neu',14500,.50,.20,[7,1,0,1],'Reza Shah','h:275,eee,c33'],
SAU:['Saudi Arabia','Saudi','#3f7d58','neu',4500,.65,.30,[3,0,0,0],'Ibn Saud','s:1a6a3a,eee'],
};
const MAJORS=['GER','ENG','FRA','ITA','SOV','USA'];
const FACTIONS={AXIS:['The Axis','GER'],ALLIES:['The Allies','ENG'],COMINTERN:['The Comintern','SOV']};
const NAVY0={ENG:[90,40,16,30],USA:[80,30,14,40],FRA:[45,18,8,40],ITA:[50,18,5,45],GER:[14,7,4,24],SOV:[25,6,3,45],SPR:[10,4,1,8],GRE:[8,1,1,4],TUR:[5,2,1,4],SWE:[10,2,2,10],HOL:[8,3,0,14],POL:[4,0,0,4],NOR:[6,0,0,6],DEN:[4,0,0,6],YUG:[4,1,0,3],ROM:[5,0,0,1],POR:[6,2,0,3]};
const AIR0={GER:[300,200,200],ENG:[300,0,200],FRA:[300,100,200],ITA:[300,100,200],SOV:[600,300,400],USA:[300,100,200],POL:[200,100,0],CZE:[200,0,0],ROM:[100,0,0],YUG:[100,0,0],SPR:[100,0,0],SWE:[100,0,0],HUN:[0,0,0],FIN:[100,0,0],HOL:[100,0,0],BEL:[100,0,0],GRE:[100,0,0],TUR:[100,0,0]};
const GENERALS={GER:['von Rundstedt','von Bock','von Manstein','Guderian','Rommel','von Kluge','Kesselring','Model','Hoth','von Leeb'],ENG:['Montgomery','Alexander','Auchinleck','Wavell','Gort','Slim','O’Connor','Brooke'],FRA:['de Gaulle','Weygand','Gamelin','Juin','Leclerc','Giraud','Prételat','de Lattre'],ITA:['Graziani','Badoglio','Messe','Balbo','Cavallero','Bastico'],SOV:['Zhukov','Rokossovsky','Konev','Vasilevsky','Timoshenko','Vatutin','Chuikov','Budyonny','Voroshilov','Malinovsky'],USA:['Eisenhower','Patton','Bradley','Clark','Hodges','Devers'],POL:['Rydz-Śmigły','Anders','Sosnkowski','Kutrzeba','Maczek'],FIN:['Mannerheim','Heinrichs','Siilasvuo'],ROM:['Antonescu','Dumitrescu'],YUG:['Simović','Mihailović'],GRE:['Papagos','Tsolakoglou'],SPN:['Mola','Yagüe','Varela'],SPR:['Miaja','Rojo','Modesto'],HUN:['Jány','Szombathelyi'],CZE:['Syrový','Krejčí'],TUR:['Çakmak','Orbay']};

/* key: name, IC cost, resources per factory, tier names, short label */
const EQ={
inf:['Infantry equipment',.5,{S:2},['Bolt-action rifle','Infantry kit 1936','Infantry kit 1939','Infantry kit 1942'],'Rifles'],
sup:['Support equipment',4,{S:2,A:1},['Support equipment'],'Support'],
art:['Artillery',3.5,{S:3,T:1},['Field gun 1934','Field gun 1939','Field gun 1942'],'Artillery'],
at:['Anti-tank gun',4,{S:3,T:2},['AT gun 1936','AT gun 1940','AT gun 1943'],'Anti-tank'],
aa:['Anti-air gun',4,{S:3},['AA gun 1936','AA gun 1940','AA gun 1943'],'Anti-air'],
mot:['Trucks',2.5,{S:1,R:1},['Trucks'],'Trucks'],
ltk:['Light tank',9,{S:2,R:1},['Light tank 1934','Light tank 1936','Light tank 1941'],'Light tanks'],
mtk:['Medium tank',13,{S:3,T:1,R:1},['Medium tank 1939','Medium tank 1941','Medium tank 1943'],'Medium tanks'],
htk:['Heavy tank',26,{S:4,K:2,R:1},['Heavy tank 1941','Heavy tank 1943'],'Heavy tanks'],
fig:['Fighter',24,{A:3,R:1},['Fighter 1936','Fighter 1940','Fighter 1944'],'Fighters'],
cas:['Close air support',22,{A:2,R:1},['CAS 1936','CAS 1940','CAS 1944'],'CAS'],
bom:['Bomber',36,{A:4,R:1},['Bomber 1936','Bomber 1940','Bomber 1944'],'Bombers'],
con:['Convoy',70,{S:1},['Convoy'],'Convoys',1],
dd:['Destroyer',900,{S:2},['Destroyer 1922','Destroyer 1936','Destroyer 1940'],'Destroyers',1],
cl:['Cruiser',2600,{S:3},['Cruiser 1922','Cruiser 1936','Cruiser 1940'],'Cruisers',1],
bb:['Battleship',8500,{S:4,K:1},['Battleship 1922','Battleship 1936','Battleship 1940'],'Battleships',1],
ss:['Submarine',550,{S:2},['Submarine 1922','Submarine 1936','Submarine 1940'],'Submarines',1],
};
const SHIPS=['dd','cl','bb','ss'],SHIPP={dd:1,cl:3,bb:11,ss:.8},PLANES=['fig','cas','bom'];

/* battalions: name, width, hp, org, soft, hard, defence, breakthrough, speed, manpower, equipment, armour, piercing, hardness, supply, kind */
const BN={
inf:['Infantry',2,25,60,6,1,22,3,4,1000,{inf:100},0,4,0,.07,'i'],
cav:['Cavalry',2,25,70,6,1,20,4,6.4,1000,{inf:120},0,4,0,.11,'i'],
mot:['Motorised',2,25,60,7,1.5,22,5,11,1200,{inf:100,mot:50},0,5,.1,.11,'i'],
mtn:['Mountaineers',2,25,70,6.5,1,23,4,4,1000,{inf:140},0,4,0,.08,'i'],
mar:['Marines',2,25,70,6.5,1,21,5,4,1000,{inf:150},0,4,0,.08,'i'],
art:['Artillery',3,.6,0,25,2,10,6,4,500,{art:36},0,5,0,.2,'a'],
atk:['Anti-tank',1,.6,0,4,20,6,1,4,500,{at:36},0,60,0,.1,'a'],
aab:['Anti-air',1,.6,0,4,7,5,1,4,500,{aa:36},0,25,0,.1,'a'],
ltk:['Light tanks',2,2,10,15,6,4,28,11,500,{ltk:60},16,18,.8,.2,'t'],
mtk:['Medium tanks',2,2,10,21,15,6,40,8,500,{mtk:50},58,58,.9,.22,'t'],
htk:['Heavy tanks',2,2,10,17,20,8,44,5,500,{htk:40},95,85,.95,.3,'t'],
};
const SUP={
eng:['Engineers',300,{inf:10,sup:30},{entr:.1,def:.06},'eng'],
rec:['Recon',300,{inf:40,sup:10},{atk:.05,spd:.04},'rec'],
sar:['Support artillery',300,{art:12},{soft:16,brk:5,dfn:8},'art'],
sat:['Support anti-tank',300,{at:12},{hard:14,prc:40},'atk'],
hos:['Field hospital',500,{sup:20,mot:10},{loss:-.25},'hos'],
log:['Logistics',500,{sup:10,mot:10},{sup:-.25},'log'],
sig:['Signals',500,{sup:20,mot:5},{org:5,atk:.03},'sig'],
};
const TPL0={inf:{n:'Infantry Division',l:{inf:9},s:['eng','sar']},mob:{n:'Cavalry Division',l:{cav:6},s:['rec']},arm:{n:'Light Armoured Division',l:{ltk:4,mot:3},s:['rec']},mtn:{n:'Mountain Division',l:{mtn:6},s:['eng','sar']},mar:{n:'Marine Division',l:{mar:6},s:['eng','sar']}};

/* technology: id: [name, category, year, column, prerequisites, effects] */
const CATS={inf:'Infantry',arm:'Armour',ind:'Industry',air:'Air',nav:'Naval',doc:'Land doctrine'};
const TECH={
inf1:['Infantry kit 1936','inf',1936,0,[],{eq:{inf:1}}],inf2:['Infantry kit 1939','inf',1939,0,['inf1'],{eq:{inf:2}}],inf3:['Infantry kit 1942','inf',1942,0,['inf2'],{eq:{inf:3}}],
mot1:['Motorised infantry','inf',1936,1,[],{un:['mot'],mod:{armSpd:.05}}],night:['Night vision','inf',1941,1,['mot1'],{mod:{infAtk:.05}}],
mtn1:['Mountain infantry','inf',1936,2,[],{un:['mtn']}],mar1:['Marines','inf',1937,3,[],{un:['mar']}],mar2:['Landing craft','inf',1942,3,['mar1'],{mod:{amph:.25}}],
sup1:['Support companies','inf',1936,4,[],{un:['eng','sar','rec']}],sup2:['Field services','inf',1938,4,['sup1'],{un:['hos','log','sig'],mod:{orgRec:.05}}],sup3:['Assault engineers','inf',1941,4,['sup2'],{mod:{entr:.05,infAtk:.05}}],
art1:['Field gun 1939','arm',1939,0,[],{eq:{art:1},mod:{artAtk:.05}}],art2:['Field gun 1942','arm',1942,0,['art1'],{eq:{art:2},mod:{artAtk:.1}}],
at1:['Anti-tank gun','arm',1936,1,[],{un:['atk','sat']}],at2:['AT gun 1940','arm',1940,1,['at1'],{eq:{at:1}}],at3:['AT gun 1943','arm',1943,1,['at2'],{eq:{at:2}}],
aa1:['Anti-air gun','arm',1936,2,[],{un:['aab']}],aa2:['AA gun 1940','arm',1940,2,['aa1'],{eq:{aa:1}}],
ltk1:['Light tank 1936','arm',1936,3,[],{eq:{ltk:1}}],ltk2:['Light tank 1941','arm',1941,3,['ltk1'],{eq:{ltk:2}}],
mtk0:['Medium tank 1939','arm',1939,4,['ltk1'],{un:['mtk']}],mtk1:['Medium tank 1941','arm',1941,4,['mtk0'],{eq:{mtk:1}}],mtk2:['Medium tank 1943','arm',1943,4,['mtk1'],{eq:{mtk:2}}],
htk0:['Heavy tank 1941','arm',1941,5,['mtk0'],{un:['htk']}],htk1:['Heavy tank 1943','arm',1943,5,['htk0'],{eq:{htk:1}}],
tool1:['Basic machine tools','ind',1936,0,[],{mod:{effCap:.1}}],tool2:['Improved machine tools','ind',1937,0,['tool1'],{mod:{effCap:.1}}],tool3:['Advanced machine tools','ind',1939,0,['tool2'],{mod:{effCap:.1}}],tool4:['Assembly line production','ind',1941,0,['tool3'],{mod:{effCap:.1,facOut:.05}}],
ind1:['Industrial expansion I','ind',1936,1,[],{mod:{facOut:.1,slots:.2}}],ind2:['Industrial expansion II','ind',1937,1,['ind1'],{mod:{facOut:.1,slots:.2}}],ind3:['Industrial expansion III','ind',1939,1,['ind2'],{mod:{facOut:.1,slots:.2}}],ind4:['Industrial expansion IV','ind',1941,1,['ind3'],{mod:{facOut:.1,slots:.2}}],ind5:['Industrial expansion V','ind',1943,1,['ind4'],{mod:{facOut:.1,slots:.2}}],
con1:['Construction I','ind',1936,2,[],{mod:{conSpd:.1}}],con2:['Construction II','ind',1937,2,['con1'],{mod:{conSpd:.1}}],con3:['Construction III','ind',1939,2,['con2'],{mod:{conSpd:.1}}],con4:['Construction IV','ind',1941,2,['con3'],{mod:{conSpd:.1}}],
el1:['Electronic engineering','ind',1936,3,[],{mod:{research:.04}}],el2:['Computing machines','ind',1938,3,['el1'],{mod:{research:.05}}],el3:['Radar','ind',1940,3,['el2'],{mod:{research:.05,airAtk:.1}}],el4:['Improved computing','ind',1942,3,['el3'],{mod:{research:.06}}],
oil1:['Fuel refining','ind',1936,4,[],{mod:{refOut:.25,fuel:.1}}],syn1:['Synthetic rubber','ind',1938,4,['oil1'],{un:['ref'],mod:{refOut:.25}}],syn2:['Improved synthetics','ind',1941,4,['syn1'],{mod:{refOut:.5}}],
exc1:['Excavation I','ind',1936,5,[],{mod:{resGain:.1}}],exc2:['Excavation II','ind',1938,5,['exc1'],{mod:{resGain:.1}}],exc3:['Excavation III','ind',1940,5,['exc2'],{mod:{resGain:.15}}],
fig1:['Fighter 1940','air',1940,0,[],{eq:{fig:1}}],fig2:['Fighter 1944','air',1944,0,['fig1'],{eq:{fig:2}}],cas1:['CAS 1940','air',1940,1,[],{eq:{cas:1}}],cas2:['CAS 1944','air',1944,1,['cas1'],{eq:{cas:2}}],bom1:['Bomber 1940','air',1940,2,[],{eq:{bom:1}}],bom2:['Bomber 1944','air',1944,2,['bom1'],{eq:{bom:2}}],
ado1:['Formation flying','air',1936,3,[],{mod:{airAtk:.1}}],ado2:['Ground support doctrine','air',1938,3,['ado1'],{mod:{casAtk:.2}}],ado3:['Air superiority doctrine','air',1940,3,['ado2'],{mod:{airAtk:.15}}],ado4:['Massed bomber streams','air',1942,3,['ado3'],{mod:{bomAtk:.3,airAtk:.05}}],
dd1:['Destroyer 1936','nav',1936,0,[],{eq:{dd:1}}],dd2:['Destroyer 1940','nav',1940,0,['dd1'],{eq:{dd:2}}],cl1:['Cruiser 1936','nav',1936,1,[],{eq:{cl:1}}],cl2:['Cruiser 1940','nav',1940,1,['cl1'],{eq:{cl:2}}],bb1:['Battleship 1936','nav',1936,2,[],{eq:{bb:1}}],bb2:['Battleship 1940','nav',1940,2,['bb1'],{eq:{bb:2}}],ss1:['Submarine 1936','nav',1936,3,[],{eq:{ss:1}}],ss2:['Submarine 1940','nav',1940,3,['ss1'],{eq:{ss:2}}],
ndo1:['Fleet in being','nav',1936,4,[],{mod:{navAtk:.1}}],ndo2:['Convoy escort','nav',1938,4,['ndo1'],{mod:{escort:.25}}],ndo3:['Wolfpack tactics','nav',1940,4,['ndo2'],{mod:{raid:.3}}],ndo4:['Combined operations','nav',1942,4,['ndo3'],{mod:{navAtk:.15,amph:.1}}],
};
/* four exclusive land doctrines; five steps each */
const DOC={mob:['Mobile Warfare','Fast armour and exploitation',{armAtk:.08,armSpd:.05,plan:.04,orgRec:.02}],fire:['Superior Firepower','Artillery and air decide battles',{artAtk:.1,infAtk:.04,casAtk:.08}],plan:['Grand Battleplan','Careful planning and dug-in lines',{plan:.12,entr:.05,infDef:.03}],mass:['Mass Assault','Numbers, reserves and depth',{orgMax:.03,orgRec:.05,manpower:.004,supply:-.05,infDef:.03}]};
Object.keys(DOC).forEach((k,ki)=>[1936,1937,1939,1941,1943].forEach((y,i)=>{TECH[k+(i+1)]=[DOC[k][0]+' '+['I','II','III','IV','V'][i],'doc',y,ki,i?[k+i]:[],{mod:DOC[k][2],doc:k}]}));

/* laws: [name, effects, requirement text, test(country)] */
const LAWS={
con:['Conscription',[['Volunteer only',{manpower:.015}],['Limited conscription',{manpower:.025},c=>c.ws>=.2||c.ideo!='dem'],['Extensive conscription',{manpower:.05},c=>c.ws>=.5||c.ideo!='dem'&&c.ws>=.3||c.atWar],['Service by requirement',{manpower:.1,facOut:-.1,conSpd:-.1},c=>c.atWar&&c.ws>=.5],['Scraping the barrel',{manpower:.17,facOut:-.35,conSpd:-.35},c=>c.atWar&&c.sur>.2]]],
eco:['Economy',[['Civilian economy',{consumer:.35,conMil:-.2}],['Early mobilisation',{consumer:.3,conMil:-.1,facOut:.02},c=>c.ws>=.15||c.ideo!='dem'],['Partial mobilisation',{consumer:.25,conMil:0,facOut:.05},c=>c.ws>=.3||c.ideo!='dem'&&G.tension>=8],['War economy',{consumer:.2,conMil:.2,facOut:.1,fuel:.15},c=>c.atWar||c.ws>=.6],['Total mobilisation',{consumer:.1,conMil:.3,facOut:.15,fuel:.25,manpower:-.01},c=>c.atWar&&c.ws>=.7]]],
trd:['Trade',[['Free trade',{exp:.8,research:.1,conSpd:.15,facOut:.05}],['Export focus',{exp:.5,research:.05,conSpd:.1,facOut:.03}],['Limited exports',{exp:.25,research:.01,conSpd:.05}],['Closed economy',{exp:0}]]],
};
const ADV={
pp:['Silent workhorse',{ppGain:.15}],stab:['Popular figurehead',{stab:.12}],ws:['War propagandist',{ws:.1}],cap:['Captain of industry',{conSpd:.1}],war:['War industrialist',{conMil:.1,facOut:.05}],free:['Financial expert',{consumer:-.05}],
sci:['Research director',{research:.07}],army:['Chief of army',{infAtk:.05,infDef:.05}],off:['Offensive expert',{plan:.1,armAtk:.05}],rec:['Recovery expert',{orgRec:.08}],air:['Chief of air force',{airAtk:.12,casAtk:.1}],nav:['Chief of navy',{navAtk:.12,escort:.1}],log:['Logistics wizard',{supply:-.12}],mob:['Mobilisation expert',{manpower:.006,train:-.15}],
};
const MODN={manpower:'Recruitable population',facOut:'Factory output',conSpd:'Construction speed',conMil:'Military factory construction',consumer:'Consumer goods',exp:'Resources to market',research:'Research speed',ppGain:'Political power gain',stab:'Stability',ws:'War support',effCap:'Production efficiency cap',slots:'Building slots',resGain:'Resource extraction',refOut:'Refinery output',fuel:'Fuel gain',orgMax:'Max organisation',orgRec:'Organisation recovery',infAtk:'Infantry attack',infDef:'Infantry defence',artAtk:'Artillery attack',armAtk:'Armour attack',armSpd:'Armour speed',plan:'Max planning',entr:'Max entrenchment',supply:'Supply use',airAtk:'Air superiority',casAtk:'Ground support',bomAtk:'Strategic bombing',navAtk:'Naval strength',escort:'Convoy protection',raid:'Convoy raiding',amph:'Amphibious assault',train:'Training time',divAtk:'Division attack',divDef:'Division defence'};
const BLD={civ:['Civilian factory',10800],mil:['Military factory',7200],dock:['Naval dockyard',6400],infra:['Infrastructure',4000],fort:['Land fort',1200],ref:['Synthetic refinery',9500]};

/* focus: id: [name, x, y, days, prerequisites (all of; nested array = any of), effects, options{date,x:[exclusive],ai}] */
const F_GENERIC={
army:['Army Effort',1,0,70,[],{xp:20,mod:{infAtk:.03}}],arm2:['Equipment Effort',0,1,70,['army'],{bonus:{inf:1},stock:{inf:2500}}],mot:['Motorisation Effort',1,1,70,['army'],{bonus:{arm:1},stock:{mot:300}}],doc:['Doctrine Effort',2,1,70,['army'],{bonus:{doc:2}}],spf:['Staff Colleges',1,2,70,[['arm2','mot','doc']],{mod:{plan:.05,orgRec:.03}}],
ind:['Industrial Effort',4,0,70,[],{bonus:{ind:1},civ:1}],con1:['Construction Effort',3,1,70,['ind'],{civ:1}],pro1:['Production Effort',5,1,70,['ind'],{mil:1}],con2:['Construction Effort II',3,2,70,['con1'],{civ:2}],pro2:['Production Effort II',5,2,70,['pro1'],{mil:2}],inf:['Infrastructure Effort',4,2,70,[['con1','pro1']],{infra:3}],sl:['Extra Research Slot',4,3,70,['con2','pro2'],{slot:1}],con3:['Construction Effort III',3,3,70,['con2'],{civ:2}],pro3:['Production Effort III',5,3,70,['pro2'],{mil:2}],
pol:['Political Effort',8,0,35,[],{pp:120}],lib:['Neutral Course',7,1,70,['pol'],{stab:.1,mod:{ppGain:.05}},{x:['int']}],int:['National Mobilisation',9,1,70,['pol'],{ws:.15,mod:{manpower:.005}},{x:['lib']}],dep:['Deterrence',7,2,70,['lib'],{mod:{infDef:.08}}],mil:['Militarism',9,2,70,['int'],{ws:.1,mod:{infAtk:.05,manpower:.005}}],sl2:['Technology Sharing',8,3,70,[['dep','mil']],{mod:{research:.08}}],
air:['Aviation Effort',11,0,70,[],{bonus:{air:1},stock:{fig:60}}],air2:['Fighter Command',11,1,70,['air'],{mod:{airAtk:.08},stock:{fig:80}}],nav:['Naval Effort',13,0,70,[],{bonus:{nav:1},dock:1}],nav2:['Coastal Fleet',13,1,70,['nav'],{dock:2}]};
const FOCUS={
GER:{rhi:['Rhineland',3,0,35,[],{pp:100,ws:.05,tension:4,mod:{manpower:.004}},{ai:1}],
four:['Four Year Plan',0,1,70,['rhi'],{civ:3,bonus:{ind:1}},{ai:2}],res:['Reich Autobahnen',0,2,70,['four'],{infra:4,mod:{conSpd:.05}},{ai:4}],hgw:['Heavy Industry Expansion',0,3,70,['res'],{mil:5,mod:{resGain:.1}},{ai:5}],syn:['Synthetic Fuel Programme',1,3,70,['four'],{mod:{fuel:.15,refOut:.3},cmd:[['ref',2]]},{ai:9}],slt:['Kaiser Wilhelm Institutes',0,4,70,['hgw'],{slot:1},{ai:6}],mil2:['Total Rearmament',1,4,70,['hgw'],{mil:5},{ai:8}],
army:['Army Innovations',5,1,70,['rhi'],{bonus:{doc:2},xp:30},{ai:3}],tank:['Panzer Development',5,2,70,['army'],{bonus:{arm:2},mod:{armAtk:.08}},{ai:7}],luf:['Air Rearmament',6,2,70,['army'],{bonus:{air:2},stock:{fig:200,cas:150}},{ai:10}],nav:['Naval Rearmament',7,2,70,['rhi'],{dock:3,bonus:{nav:2}},{ai:19}],uboat:['U-boat Effort',7,3,70,['nav'],{mod:{raid:.3},stock:{ss:10}},{ai:20}],
ans:['Anschluss',3,2,35,['rhi'],{cmd:[['anschluss']],tension:6},{date:'1938-02-05',ai:11}],sud:['Demand the Sudetenland',3,3,35,['ans'],{cmd:[['demand','CZE','GER']],tension:8},{date:'1938-08-20',ai:12}],cze:['Fate of Czechoslovakia',3,4,35,['sud'],{cmd:[['breakup']],tension:8},{date:'1939-02-08',ai:13}],pact:['Pact with the Soviet Union',4,5,28,['cze'],{cmd:[['pact','SOV']]},{date:'1939-07-20',ai:14}],memel:['Reclaim Memel',2,5,21,['cze'],{cmd:[['demand','LIT','GER']],tension:2},{date:'1939-03-10',ai:13.5}],danz:['Danzig or War',3,6,14,['cze'],{cmd:[['demand','POL','GER']],tension:8},{date:'1939-08-17',ai:15}],wes:['Operation Weserübung',2,7,35,['danz'],{cmd:[['war','DEN'],['war','NOR']]},{date:'1940-03-05',ai:16,war:1}],gelb:['Around the Maginot',3,7,35,['danz'],{cmd:[['war','LUX'],['war','BEL'],['war','HOL']],mod:{plan:.08,armAtk:.05}},{date:'1940-04-05',ai:17,war:1}],
axis:['Tripartite Alliance',5,5,35,['cze'],{cmd:[['invite','ITA'],['invite','HUN'],['invite','ROM'],['invite','BUL']],pp:60},{date:'1940-08-01',ai:18}],balk:['Balkan Campaign',4,7,28,['danz'],{cmd:[['war','YUG'],['war','GRE']]},{date:'1941-03-09',ai:18.5,war:1}],barb:['Operation Barbarossa',4,8,28,['danz'],{cmd:[['war','SOV']],mod:{plan:.1}},{date:'1941-05-25',ai:18.8}],totw:['Total War',2,8,70,['danz'],{ws:.2,mil:6,mod:{manpower:.01,facOut:.1}},{date:'1941-09-01',ai:21}]},
SOV:{ncon:['Collectivised Industry',0,0,70,[],{civ:3},{ai:1}],five:['Third Five-Year Plan',0,1,70,['ncon'],{civ:3,mil:2,bonus:{ind:2}},{ai:2}],ural:['Industry beyond the Urals',0,2,70,['five'],{cmd:[['urals']]},{ai:5}],stk:['Stakhanovite Movement',1,2,70,['five'],{mod:{facOut:.06,conSpd:.08}},{ai:3}],aca:['Academy of Sciences',1,3,70,['stk'],{slot:1},{ai:4}],hvy:['Heavy Industry First',0,3,70,['ural'],{mil:10},{ai:7}],tvd:['Tankograd',0,4,70,['hvy'],{mil:10,mod:{armAtk:.05}},{ai:11}],
prg:['The Great Purge',4,0,140,[],{stab:.12,pp:150,mod:{divAtk:-.12,divDef:-.08}},{ai:3.5,date:'1936-08-01'}],reh:['Rehabilitate the Officers',4,1,70,['prg'],{mod:{divAtk:.08,divDef:.06}},{ai:10,date:'1939-06-01'}],refm:['Lessons of War',4,2,70,['reh'],{bonus:{doc:2},mod:{divAtk:.08,divDef:.12,plan:.05}},{ai:13,date:'1940-09-01'}],
def:['Defence of the Motherland',5,3,70,['refm'],{ws:.25,mil:6,mod:{divDef:.12,divAtk:.05,manpower:.015}},{ai:15,date:'1941-05-01'}],
air:['Red Air Fleet',6,1,70,[],{bonus:{air:2},stock:{fig:200,cas:100}},{ai:8}],mla:['Mechanised Corps',7,1,70,[],{bonus:{arm:2},stock:{ltk:300}},{ai:6}],t34:['Deep Battle Armour',7,2,70,['mla'],{bonus:{arm:2},mod:{armAtk:.08}},{ai:9}],
blt:['Claims on the Baltic',3,1,35,[],{cmd:[['demand','EST','SOV'],['demand','LAT','SOV'],['demand','LIT','SOV']],tension:4},{ai:12.5,date:'1940-05-15'}],fin:['The Finnish Border',2,1,35,[],{cmd:[['demand','FIN','SOV']],tension:4},{ai:12,date:'1939-10-26'}],bes:['Return of Bessarabia',3,2,35,['blt'],{cmd:[['demand','ROM','SOV']],tension:2},{ai:12.7,date:'1940-06-01'}]},
ENG:{lim:['Limited Rearmament',0,0,70,[],{mil:2,civ:1},{ai:1}],shad:['Shadow Factories',0,1,70,['lim'],{civ:2,mil:2},{ai:2}],ins:['Industrial Mobilisation',0,2,70,['shad'],{civ:2,mil:3},{ai:4}],sci:['Tizard Committee',1,1,70,['lim'],{slot:1},{ai:3}],rad:['Chain Home',1,2,70,['sci'],{bonus:{ind:1},mod:{airAtk:.1}},{ai:6}],
air:['Royal Air Force Expansion',3,0,70,[],{stock:{fig:150},bonus:{air:1}},{ai:5}],figh:['Fighter Command',3,1,70,['air'],{mod:{airAtk:.12},stock:{fig:200}},{ai:8}],bomb:['Bomber Command',4,1,70,['air'],{mod:{bomAtk:.25},stock:{bom:100}},{ai:12}],
nav:['Home Fleet',6,0,70,[],{dock:3,mod:{navAtk:.05}},{ai:7}],esc:['Western Approaches Command',6,1,70,['nav'],{mod:{escort:.3},stock:{dd:12}},{ai:11}],comb:['Combined Operations HQ',6,2,70,['esc'],{bonus:{inf:2},mod:{amph:.2}},{ai:15,date:'1941-06-01'}],
app:['Policy of Appeasement',8,0,70,[],{stab:.08,pp:80},{ai:9}],gua:['Guarantee Poland',8,1,21,[],{cmd:[['guarantee','POL'],['guarantee','GRE'],['guarantee','ROM']],ws:.1},{ai:9.5,date:'1939-03-10'}],ref:['King and Country',8,2,70,['gua'],{ws:.25,mod:{manpower:.005}},{ai:10,date:'1939-04-01'}],emp:['Empire at War',9,2,70,['gua'],{mpw:400,civ:2,mil:4},{ai:13,date:'1939-09-01'}],usa:['Lend-Lease',9,3,70,['emp'],{stock:{inf:8000,art:400,mot:800,fig:200,con:60},mil:3},{ai:14,date:'1941-01-01'}]},
FRA:{lab:['Popular Front Reforms',0,0,70,[],{stab:.15,pp:60},{ai:1}],def:['Defensive Focus',2,0,70,[],{mod:{infDef:.04},cmd:[['fort','GER',2]]},{ai:4}],mag:['Extend the Maginot Line',2,1,70,['def'],{cmd:[['fort','BEL',2],['fort','LUX',3]]},{ai:9}],
ind:['Revive the Economy',0,1,70,['lab'],{civ:2,mil:1},{ai:2}],arms:['Laws of Rearmament',0,2,70,['ind'],{mil:4,ws:.05},{ai:3}],sci:['CNRS',1,2,70,['ind'],{slot:1},{ai:5}],aero:['Aviation Nationalisation',1,3,70,['sci'],{stock:{fig:150},bonus:{air:1}},{ai:7}],
army:['Modernise the Army',4,0,70,[],{bonus:{doc:1,arm:1},xp:20},{ai:6}],tank:['Division Cuirassée',4,1,70,['army'],{bonus:{arm:2},stock:{ltk:150}},{ai:8}],col:['Colonial Divisions',5,1,70,['army'],{mpw:150,stock:{inf:3000}},{ai:10}],
uni:['Defend the Republic',3,2,70,['def'],{ws:.2,stab:.1},{ai:11,date:'1939-01-01'}],alt:['Maquis Networks',3,3,70,['uni'],{mod:{infDef:.05,manpower:.01}},{ai:12}]},
ITA:{ind:['Autarky',0,0,70,[],{civ:2,mod:{resGain:.15}},{ai:1}],iri:['Institute for Reconstruction',0,1,70,['ind'],{civ:2,mil:2},{ai:2}],sci:['Marconi Institute',1,1,70,['ind'],{slot:1},{ai:3}],mil:['Northern War Industry',0,2,70,['iri'],{mil:4},{ai:4}],oil:['Libyan Oil Survey',1,2,70,['iri'],{cmd:[['oil','Bengasi',24]]},{ai:10}],
army:['Reform the Regio Esercito',3,0,70,[],{bonus:{doc:2},mod:{infAtk:.05}},{ai:5}],alp:['Alpini Tradition',3,1,70,['army'],{mod:{infDef:.05},stock:{inf:2000}},{ai:11}],nav:['Mare Nostrum',5,0,70,[],{dock:3,mod:{navAtk:.08}},{ai:6}],air:['Regia Aeronautica',6,0,70,[],{stock:{fig:120,cas:60},bonus:{air:1}},{ai:7}],
alb:['Annex Albania',4,2,28,[],{cmd:[['war','ALB']],tension:3},{ai:8,date:'1939-03-08'}],steel:['Pact of Steel',4,3,35,['alb'],{pp:80,ws:.08},{ai:9,date:'1939-04-20'}],join:['Enter the War',4,4,14,['steel'],{cmd:[['join','GER']]},{ai:9.1,date:'1940-05-27'}],gre:['Strike at Greece',4,5,28,['join'],{cmd:[['war','GRE']]},{ai:9.2,date:'1940-09-28'}]},
USA:{nd:['New Deal',0,0,70,[],{civ:4,stab:.05},{ai:1}],wpa:['Works Administration',0,1,70,['nd'],{infra:4,mod:{conSpd:.08}},{ai:2}],ars:['Arsenal of Democracy',0,2,70,['wpa'],{mil:10},{ai:6,date:'1939-09-01'}],vic:['Victory Programme',0,3,70,['ars'],{mil:14,mod:{facOut:.1}},{ai:8,date:'1941-01-01'}],sci:['Office of Scientific Research',1,1,70,['nd'],{slot:1},{ai:3}],
nav:['Two-Ocean Navy',3,0,70,[],{dock:6},{ai:4}],land:['Higgins Boats',3,1,70,['nav'],{bonus:{inf:2},mod:{amph:.2}},{ai:10,date:'1941-06-01'}],air:['Army Air Forces',4,0,70,[],{bonus:{air:2},stock:{fig:200,bom:200}},{ai:7}],
draft:['Selective Service Act',6,0,70,[],{ws:.2,mod:{manpower:.012}},{ai:5,date:'1940-06-01'}],arm:['Armored Force',6,1,70,['draft'],{bonus:{arm:2},stock:{mtk:150,mot:800}},{ai:9}],war:['Join the Allies',7,2,21,['draft'],{cmd:[['joinfac','ENG']],ws:.4},{ai:6.5,date:'1941-11-20'}]},
};
FOCUS.POL={...F_GENERIC,cop:['Central Industrial Region',7,4,70,['ind'],{mil:2,civ:2}],fort:['Prepare for the Next War',9,3,70,['mil'],{mod:{infDef:.06},cmd:[['fort','GER',1]]}]};
const START=Date.UTC(1936,0,1),DAY=864e5;
const dayOf=s=>Math.round((Date.parse(s+'T00:00:00Z')-START)/DAY);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dateStr=d=>{const t=new Date(START+d*DAY);return t.getUTCDate()+' '+MON[t.getUTCMonth()]+' '+t.getUTCFullYear()};
