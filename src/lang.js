'use strict';
/* Languages. The game and its saves are written in English; text is translated just before it is shown:
   tr(text) for one piece of text, trHTML(html) for everything between the tags.

   To add or change a translation, edit the lines below: English|Türkçe
     #        a number, percentage or date, kept in order (#2 picks the second one)
     {0}      a name or phrase, itself translated; {0:e} adds a Turkish case ending:
              e -> ’ya/’ye   i -> ’yı/’yi   in -> ’nın/’nin   de -> ’da/’de   den -> ’dan/’den
   Lower-case versions of single words are found automatically. */
let LANG='tr';
const LANGS={tr:'Türkçe',en:'English'};
const TR_TEXT=`
Steel|Çelik
Aluminium|Alüminyum
Rubber|Kauçuk
Oil|Petrol
Tungsten|Tungsten
Chromium|Krom
Plains|Ova
Forest|Orman
Hills|Tepelik
Mountains|Dağlık
Urban|Şehir
Desert|Çöl
Marsh|Bataklık
Democratic|Demokratik
Fascist|Faşist
Communist|Komünist
Non-aligned|Bağlantısız
German Reich|Almanya
German|Alman
United Kingdom|Birleşik Krallık
British|İngiliz
France|Fransa
French|Fransız
Italy|İtalya
Italian|İtalyan
Soviet Union|Sovyetler Birliği
Soviet|Sovyet
United States|Birleşik Devletler
American|Amerikan
Poland|Polonya
Polish|Leh
Czechoslovakia|Çekoslovakya
Czechoslovak|Çekoslovak
Austria|Avusturya
Austrian|Avusturya
Hungary|Macaristan
Hungarian|Macar
Romania|Romanya
Romanian|Rumen
Yugoslavia|Yugoslavya
Yugoslav|Yugoslav
Bulgaria|Bulgaristan
Bulgarian|Bulgar
Greece|Yunanistan
Greek|Yunan
Albania|Arnavutluk
Albanian|Arnavut
Turkey|Türkiye
Turkish|Türk
Spanish Republic|İspanya Cumhuriyeti
Republican|Cumhuriyetçi
Nationalist Spain|Milliyetçi İspanya
Nationalist|Milliyetçi
Portugal|Portekiz
Portuguese|Portekiz
Belgium|Belçika
Belgian|Belçika
Netherlands|Hollanda
Dutch|Hollanda
Luxembourg|Lüksemburg
Luxembourgish|Lüksemburg
Switzerland|İsviçre
Swiss|İsviçre
Denmark|Danimarka
Danish|Danimarka
Norway|Norveç
Norwegian|Norveç
Sweden|İsveç
Swedish|İsveç
Finland|Finlandiya
Finnish|Fin
Estonia|Estonya
Estonian|Eston
Latvia|Letonya
Latvian|Leton
Lithuania|Litvanya
Lithuanian|Litvan
Ireland|İrlanda
Irish|İrlanda
Iraq|Irak
Iraqi|Irak
Iran|İran
Iranian|İran
Saudi Arabia|Suudi Arabistan
Saudi|Suudi
Prince Paul|Prens Pavle
Federal Council|Federal Konsey
Joseph Stalin|Josef Stalin
Reza Shah|Rıza Şah
Ibn Saud|İbn Suud
Ghazi I|I. Gazi
The Axis|Mihver
The Allies|Müttefikler
The Comintern|Komintern
General #|General #
Infantry equipment|Piyade teçhizatı
Bolt-action rifle|Sürgülü tüfek
Infantry kit #|Piyade teçhizatı #
Rifles|Tüfek
Support equipment|Destek teçhizatı
Support|Destek
Artillery|Topçu
Field gun #|Sahra topu #
Anti-tank gun|Tanksavar topu
AT gun #|Tanksavar topu #
Anti-tank|Tanksavar
Anti-air gun|Uçaksavar topu
AA gun #|Uçaksavar topu #
Anti-air|Uçaksavar
Trucks|Kamyon
Light tank|Hafif tank
Light tank #|Hafif tank #
Light tanks|Hafif tank
Medium tank|Orta tank
Medium tank #|Orta tank #
Medium tanks|Orta tank
Heavy tank|Ağır tank
Heavy tank #|Ağır tank #
Heavy tanks|Ağır tank
Fighter|Avcı uçağı
Fighter #|Avcı uçağı #
Fighters|Avcı uçağı
Close air support|Yakın destek uçağı
CAS #|Yakın destek uçağı #
CAS|Yakın destek
Bomber|Bombardıman uçağı
Bomber #|Bombardıman uçağı #
Bombers|Bombardıman uçağı
Convoy|Konvoy
Convoys|Konvoy
Destroyer|Muhrip
Destroyer #|Muhrip #
Destroyers|Muhrip
Cruiser|Kruvazör
Cruiser #|Kruvazör #
Cruisers|Kruvazör
Battleship|Muharebe gemisi
Battleship #|Muharebe gemisi #
Battleships|Muharebe gemisi
Submarine|Denizaltı
Submarine #|Denizaltı #
Submarines|Denizaltı
Infantry|Piyade
Cavalry|Süvari
Motorised|Motorize piyade
Mountaineers|Dağ piyadesi
Marines|Deniz piyadesi
Engineers|İstihkâm
Recon|Keşif
Support artillery|Destek topçusu
Support anti-tank|Destek tanksavarı
Field hospital|Sahra hastanesi
Logistics|Lojistik
Signals|Muhabere
Infantry Division|Piyade Tümeni
Cavalry Division|Süvari Tümeni
Light Armoured Division|Hafif Zırhlı Tümen
Armoured Division|Zırhlı Tümen
Mountain Division|Dağ Tümeni
Marine Division|Deniz Piyade Tümeni
New Division|Yeni Tümen
Army|Ordu
Reserve|Yedek
Battle Fleet|Muharebe Filosu
Escort Force|Refakat Filosu
Submarine Arm|Denizaltı Filosu
Armour|Zırh
Industry|Sanayi
Air|Hava
Naval|Deniz
Land doctrine|Kara doktrini
Motorised infantry|Motorize piyade
Night vision|Gece görüşü
Mountain infantry|Dağ piyadesi
Landing craft|Çıkarma araçları
Support companies|Destek bölükleri
Field services|Sahra hizmetleri
Assault engineers|Hücum istihkâmı
Basic machine tools|Temel takım tezgâhları
Improved machine tools|Geliştirilmiş takım tezgâhları
Advanced machine tools|İleri takım tezgâhları
Assembly line production|Seri üretim hattı
Industrial expansion I|Sanayi genişlemesi I
Industrial expansion II|Sanayi genişlemesi II
Industrial expansion III|Sanayi genişlemesi III
Industrial expansion IV|Sanayi genişlemesi IV
Industrial expansion V|Sanayi genişlemesi V
Construction I|İnşaat I
Construction II|İnşaat II
Construction III|İnşaat III
Construction IV|İnşaat IV
Electronic engineering|Elektronik mühendisliği
Computing machines|Hesap makineleri
Radar|Radar
Improved computing|Gelişmiş hesaplama
Fuel refining|Yakıt rafinasyonu
Synthetic rubber|Sentetik kauçuk
Improved synthetics|Geliştirilmiş sentetikler
Excavation I|Madencilik I
Excavation II|Madencilik II
Excavation III|Madencilik III
Formation flying|Kol uçuşu
Ground support doctrine|Yer desteği doktrini
Air superiority doctrine|Hava üstünlüğü doktrini
Massed bomber streams|Toplu bombardıman akınları
Fleet in being|Caydırıcı filo
Convoy escort|Konvoy refakati
Wolfpack tactics|Kurt sürüsü taktiği
Combined operations|Müşterek harekât
Mobile Warfare {0}|Hareketli Harp {0}
Superior Firepower {0}|Üstün Ateş Gücü {0}
Grand Battleplan {0}|Büyük Muharebe Planı {0}
Mass Assault {0}|Kitle Taarruzu {0}
Conscription law|Askerlik yasası
Volunteer only|Yalnızca gönüllüler
Limited conscription|Sınırlı askerlik
Extensive conscription|Geniş çaplı askerlik
Service by requirement|Zorunlu hizmet
Scraping the barrel|Son çare seferberliği
Economy law|Ekonomi yasası
Civilian economy|Sivil ekonomi
Early mobilisation|Erken seferberlik
Partial mobilisation|Kısmi seferberlik
War economy|Savaş ekonomisi
Total mobilisation|Topyekûn seferberlik
Trade law|Ticaret yasası
Free trade|Serbest ticaret
Export focus|İhracat ağırlıklı
Limited exports|Sınırlı ihracat
Closed economy|Kapalı ekonomi
Silent workhorse|Sessiz emektar
Popular figurehead|Sevilen lider
War propagandist|Savaş propagandacısı
Captain of industry|Sanayi önderi
War industrialist|Savaş sanayicisi
Financial expert|Maliye uzmanı
Research director|Araştırma müdürü
Chief of army|Kara kuvvetleri komutanı
Offensive expert|Taarruz uzmanı
Recovery expert|Toparlanma uzmanı
Chief of air force|Hava kuvvetleri komutanı
Chief of navy|Deniz kuvvetleri komutanı
Logistics wizard|Lojistik dehası
Mobilisation expert|Seferberlik uzmanı
Recruitable population #|Askere alınabilir nüfus #
Factory output #|Fabrika üretimi #
Construction speed #|İnşaat hızı #
Military factory construction #|Askerî fabrika inşaatı #
Consumer goods #|Tüketim malları #
Resources to market #|Pazara ayrılan kaynak #
Research speed #|Araştırma hızı #
Political power gain #|Siyasi güç kazancı #
Stability #|İstikrar #
War support #|Savaş desteği #
Production efficiency cap #|Üretim verimliliği sınırı #
Building slots #|Bina yeri #
Resource extraction #|Kaynak çıkarımı #
Refinery output #|Rafineri üretimi #
Fuel gain #|Yakıt kazancı #
Max organisation #|Azami organizasyon #
Organisation recovery #|Organizasyon toparlanması #
Infantry attack #|Piyade taarruzu #
Infantry defence #|Piyade savunması #
Artillery attack #|Topçu taarruzu #
Armour attack #|Zırhlı taarruzu #
Armour speed #|Zırhlı hızı #
Max planning #|Azami planlama #
Max entrenchment #|Azami siper #
Supply use #|İkmal tüketimi #
Air superiority #|Hava üstünlüğü #
Ground support #|Yer desteği #
Strategic bombing #|Stratejik bombardıman #
Naval strength #|Deniz gücü #
Convoy protection #|Konvoy koruması #
Convoy raiding #|Konvoy avı #
Amphibious assault #|Çıkarma harekâtı #
Training time #|Eğitim süresi #
Division attack #|Tümen taarruzu #
Division defence #|Tümen savunması #
Civilian factory|Sivil fabrika
Military factory|Askerî fabrika
Naval dockyard|Tersane
Infrastructure|Altyapı
Land fort|Kara tahkimatı
Synthetic refinery|Sentetik rafineri
# civilian factories|# sivil fabrika
# military factories|# askerî fabrika
# dockyards|# tersane
# infrastructure|# altyapı
# research slot|# araştırma yuvası
# political power|# siyasi güç
# army experience|# ordu tecrübesi
# manpower|# insan gücü
#× faster {0} research|{0} araştırması # kat hızlı
Better {0}|Daha iyi {0}
Unlocks {0}|Açılanlar: {0}
synthetic refineries|sentetik rafineri
War with {0}|{0} ile savaş
Guarantee {0}|{0} için garanti
Non-aggression pact with {0}|{0} ile saldırmazlık paktı
Annex Austria|Avusturya’yı ilhak et
Demand land from {0}|{0:den} toprak talep et
Annex what is left of Czechoslovakia|Çekoslovakya’dan geriye kalanı ilhak et
Invite {0} to our faction|{0:i} ittifakımıza davet et
Join the faction of {0}|{0:in} ittifakına katıl
# forts facing {0}|{0} sınırında # tahkimat
# refineries|# rafineri
New factories in the Urals and Volga|Urallar ve Volga’da yeni fabrikalar
# oil in {0}|{0:de} # petrol
Army Effort|Ordu Atılımı
Equipment Effort|Teçhizat Atılımı
Motorisation Effort|Motorizasyon Atılımı
Doctrine Effort|Doktrin Atılımı
Staff Colleges|Harp Akademileri
Industrial Effort|Sanayi Atılımı
Construction Effort|İnşaat Atılımı
Construction Effort II|İnşaat Atılımı II
Construction Effort III|İnşaat Atılımı III
Production Effort|Üretim Atılımı
Production Effort II|Üretim Atılımı II
Production Effort III|Üretim Atılımı III
Infrastructure Effort|Altyapı Atılımı
Extra Research Slot|Ek Araştırma Yuvası
Political Effort|Siyasi Atılım
Neutral Course|Tarafsızlık Yolu
National Mobilisation|Millî Seferberlik
Deterrence|Caydırıcılık
Militarism|Militarizm
Technology Sharing|Teknoloji Paylaşımı
Aviation Effort|Havacılık Atılımı
Fighter Command|Avcı Komutanlığı
Naval Effort|Denizcilik Atılımı
Coastal Fleet|Kıyı Filosu
Rhineland|Ren Bölgesi
Four Year Plan|Dört Yıllık Plan
Reich Autobahnen|Reich Otoyolları
Heavy Industry Expansion|Ağır Sanayi Hamlesi
Synthetic Fuel Programme|Sentetik Yakıt Programı
Kaiser Wilhelm Institutes|Kaiser Wilhelm Enstitüleri
Total Rearmament|Topyekûn Silahlanma
Army Innovations|Ordu Yenilikleri
Panzer Development|Panzer Geliştirme
Air Rearmament|Hava Silahlanması
Naval Rearmament|Deniz Silahlanması
U-boat Effort|U-bot Atılımı
Anschluss|Anschluss
Demand the Sudetenland|Südet Bölgesini Talep Et
Fate of Czechoslovakia|Çekoslovakya’nın Kaderi
Pact with the Soviet Union|Sovyetler Birliği ile Pakt
Reclaim Memel|Memel’i Geri Al
Danzig or War|Ya Danzig Ya Savaş
Operation Weserübung|Weserübung Harekâtı
Around the Maginot|Maginot’nun Çevresinden
Tripartite Alliance|Üçlü Pakt
Balkan Campaign|Balkan Seferi
Operation Barbarossa|Barbarossa Harekâtı
Total War|Topyekûn Savaş
Collectivised Industry|Kolektif Sanayi
Third Five-Year Plan|Üçüncü Beş Yıllık Plan
Industry beyond the Urals|Uralların Ötesinde Sanayi
Stakhanovite Movement|Stahanov Hareketi
Academy of Sciences|Bilimler Akademisi
Heavy Industry First|Önce Ağır Sanayi
Tankograd|Tankograd
The Great Purge|Büyük Temizlik
Rehabilitate the Officers|Subayların İtibarını İade Et
Lessons of War|Savaşın Dersleri
Defence of the Motherland|Anavatan Savunması
Red Air Fleet|Kızıl Hava Filosu
Mechanised Corps|Mekanize Kolordu
Deep Battle Armour|Derin Muharebe Zırhlıları
Claims on the Baltic|Baltık Talepleri
The Finnish Border|Finlandiya Sınırı
Return of Bessarabia|Besarabya’nın Dönüşü
Limited Rearmament|Sınırlı Silahlanma
Shadow Factories|Gölge Fabrikalar
Industrial Mobilisation|Sanayi Seferberliği
Tizard Committee|Tizard Komitesi
Chain Home|Chain Home Radarları
Royal Air Force Expansion|Kraliyet Hava Kuvvetlerini Büyüt
Bomber Command|Bombardıman Komutanlığı
Home Fleet|Anavatan Filosu
Western Approaches Command|Batı Yaklaşımları Komutanlığı
Combined Operations HQ|Müşterek Harekât Karargâhı
Policy of Appeasement|Yatıştırma Politikası
Guarantee Poland|Polonya’ya Garanti
King and Country|Kral ve Vatan
Empire at War|Savaşta İmparatorluk
Lend-Lease|Ödünç Verme ve Kiralama
Popular Front Reforms|Halk Cephesi Reformları
Defensive Focus|Savunma Ağırlığı
Extend the Maginot Line|Maginot Hattını Uzat
Revive the Economy|Ekonomiyi Canlandır
Laws of Rearmament|Silahlanma Yasaları
CNRS|CNRS
Aviation Nationalisation|Havacılığı Millîleştir
Modernise the Army|Orduyu Modernleştir
Division Cuirassée|Zırhlı Tümenler
Colonial Divisions|Sömürge Tümenleri
Defend the Republic|Cumhuriyeti Savun
Maquis Networks|Maki Ağları
Autarky|Otarşi
Institute for Reconstruction|Yeniden İnşa Enstitüsü
Marconi Institute|Marconi Enstitüsü
Northern War Industry|Kuzey Savaş Sanayisi
Libyan Oil Survey|Libya Petrol Araması
Reform the Regio Esercito|Kraliyet Ordusu Reformu
Alpini Tradition|Alpini Geleneği
Mare Nostrum|Mare Nostrum
Regia Aeronautica|Kraliyet Hava Kuvvetleri
Annex Albania|Arnavutluk’u İlhak Et
Pact of Steel|Çelik Pakt
Enter the War|Savaşa Gir
Strike at Greece|Yunanistan’a Saldır
New Deal|Yeni Düzen
Works Administration|Bayındırlık İdaresi
Arsenal of Democracy|Demokrasinin Cephaneliği
Victory Programme|Zafer Programı
Office of Scientific Research|Bilimsel Araştırma Dairesi
Two-Ocean Navy|İki Okyanus Donanması
Higgins Boats|Higgins Çıkarma Botları
Army Air Forces|Ordu Hava Kuvvetleri
Selective Service Act|Askerlik Hizmeti Yasası
Armored Force|Zırhlı Kuvvetler
Join the Allies|Müttefiklere Katıl
Central Industrial Region|Merkez Sanayi Bölgesi
Prepare for the Next War|Bir Sonraki Savaşa Hazırlan
Köln|Köln
München|Münih
Nürnberg|Nürnberg
Wien|Viyana
Praha|Prag
Warszawa|Varşova
Kraków|Krakov
Wilno|Vilnius
Lwów|Lviv
Paris|Paris
Strasbourg|Strazburg
Bordeaux|Bordeaux
Marseille|Marsilya
Nice|Nis
Alger|Cezayir
Tunis|Tunus
Fès|Fas
Casablanca|Kazablanka
Marrakech|Marakeş
Beyrouth|Beyrut
Damas|Şam
Alep|Halep
Deir ez-Zor|Deyrizor
Bruxelles|Brüksel
Antwerpen|Anvers
Zürich|Zürih
Genève|Cenevre
København|Kopenhag
Reykjavík|Reykjavik
London|Londra
Gibraltar|Cebelitarık
Cyprus|Kıbrıs
Alexandria|İskenderiye
Cairo|Kahire
Suez|Süveyş
Minya|Minye
Sinai|Sina
Siwa|Siva
Jerusalem|Kudüs
Haifa|Hayfa
Kuwait|Kuveyt
Roma|Roma
Milano|Milano
Torino|Torino
Genova|Cenova
Firenze|Floransa
Venezia|Venedik
Napoli|Napoli
Rodi|Rodos
Tripoli|Trablus
Bengasi|Bingazi
Derna|Derne
Tirana|Tiran
Vlorë|Avlonya
Beograd|Belgrad
Sarajevo|Saraybosna
Skopje|Üsküp
Niš|Niş
Budapest|Budapeşte
București|Bükreş
Constanța|Köstence
Iași|Yaş
Chișinău|Kişinev
Cetatea Albă|Akkerman
Cernăuți|Çernivtsi
Galați|Kalas
Sofia|Sofya
Plovdiv|Filibe
Pleven|Plevne
Athína|Atina
Thessaloníki|Selanik
Lárisa|Yenişehir
Ioánnina|Yanya
Kalámai|Kalamata
Kavála|Kavala
Kríti|Girit
Barcelona|Barselona
Valencia|Valensiya
Sevilla|Sevilla
Lisboa|Lizbon
Turku|Turku
Moskva|Moskova
Leningrad|Leningrad
Rzhev|Rjev
Vyazma|Vyazma
Voronezh|Voronej
Mogilev|Mogilev
Zhitomir|Jitomir
Vinnitsa|Vinnitsa
Chernigov|Çernigov
Cherkassy|Çerkası
Kharkov|Harkov
Zaporozhye|Zaporojye
Simferopol|Akmescit
Sevastopol|Sivastopol
Don Bend|Don Dirseği
Sochi|Soçi
Astrakhan|Astrahan
Grozny|Grozni
Makhachkala|Mahaçkale
Tbilisi|Tiflis
Batumi|Batum
Yerevan|Erivan
Kirovabad|Gence
Baku|Bakü
Ryazan|Ryazan
Gorky|Gorki
Cherepovets|Çerepovets
Tikhvin|Tihvin
Arkhangelsk|Arhangelsk
Syktyvkar|Sıktıvkar
Pechora|Peçora
Kuibyshev|Kuybışev
Bryansk|Bryansk
Krivoy Rog|Krivoy Rog
Aktyubinsk|Aktöbe
Baghdad|Bağdat
Mosul|Musul
Kirkuk|Kerkük
Rutbah|Rutba
Basra|Basra
Tehran|Tahran
Tabriz|Tebriz
Kermanshah|Kirmanşah
Ahvaz|Ahvaz
Isfahan|İsfahan
Rasht|Reşt
Shiraz|Şiraz
Mashhad|Meşhed
Yazd|Yezd
Riyadh|Riyad
Tabuk|Tebük
Sakaka|Sekake
Balkans|Balkanlar
North America|Kuzey Amerika
North Atlantic|Kuzey Atlantik
Mid-Atlantic|Orta Atlantik
Western Approaches|Batı Yaklaşımları
Bay of Biscay|Biskay Körfezi
Gulf of Cádiz|Cádiz Körfezi
Irish Sea|İrlanda Denizi
English Channel|Manş Denizi
North Sea|Kuzey Denizi
Norwegian Sea|Norveç Denizi
Iceland Gap|İzlanda Geçidi
Skagerrak|Skagerrak
Barents Sea|Barents Denizi
White Sea|Beyaz Deniz
Western Baltic|Batı Baltık
Central Baltic|Orta Baltık
Gulf of Finland|Finlandiya Körfezi
Gulf of Bothnia|Botni Körfezi
Alboran Sea|Alboran Denizi
Western Mediterranean|Batı Akdeniz
Tyrrhenian Sea|Tiren Denizi
Adriatic Sea|Adriyatik Denizi
Ionian Sea|İyon Denizi
Gulf of Sidra|Sirte Körfezi
Aegean Sea|Ege Denizi
Eastern Mediterranean|Doğu Akdeniz
Black Sea|Karadeniz
Sea of Azov|Azak Denizi
Sea of Marmara|Marmara Denizi
Caspian Sea|Hazar Denizi
Red Sea|Kızıldeniz
Persian Gulf|Basra Körfezi
US East Coast|ABD Doğu Kıyısı
Eastern United States (not to scale)|Doğu ABD (ölçeksiz)
Politics|Siyaset
Research|Araştırma
Foreign|Dış işler
Trade|Ticaret
Build|İnşaat
Factories|Fabrika
Navy|Donanma
Menu|Menü
Government|Hükûmet
National focus|Ulusal odak
Political power|Siyasi güç
Political power (#/day)|Siyasi güç (günde #)
Stability|İstikrar
War support|Savaş desteği
Manpower|İnsan gücü
Civilian, military factories and dockyards|Sivil fabrika, askerî fabrika ve tersane
Fuel|Yakıt
World tension|Dünya gerilimi
Civilian, military factories and dockyards {0}|Sivil fabrika, askerî fabrika ve tersane {0}
World tension #|Dünya gerilimi #
Fuel #|Yakıt #
Manpower #|İnsan gücü #
Political power #|Siyasi güç #
Play|Başlat
Pause|Duraklat
Speed #|Hız #
Close|Kapat
Cancel|İptal
Deselect|Seçimi kaldır
less|azalt
more|artır
puppet of {0}|{0} kuklası
Current focus|Şu anki odak
# days left|# gün kaldı
# days|# gün
# days (ahead of time)|# gün (zamanından önce)
Choose a national focus|Ulusal odak seç
(in force)|(yürürlükte)
{0} (in force)|{0} (yürürlükte)
# power|# güç
not allowed yet|henüz uygun değil
Advisers (# of #)|Danışmanlar (#/#)
Tap to dismiss|Görevden almak için dokun
focus bonus|odak bonusu
Empty research slot|Boş araştırma yuvası
Pick a technology below|Aşağıdan bir teknoloji seç
Researched|Araştırıldı
In progress|Sürüyor
No direct effect|Doğrudan etkisi yok
Justifying war on {0}: # days left|{0:e} karşı savaş gerekçesi hazırlanıyor: # gün kaldı
Tap a country to deal with it|İlgilenmek için bir ülkeye dokun
All countries|Tüm ülkeler
At war with us|Bizimle savaşta
Ally|Müttefik
Non-aggression pact|Saldırmazlık paktı
Guaranteed by us|Garantimiz altında
Neutral|Tarafsız
# divisions|# tümen
# division|# tümen
Diplomacy|Diplomasi
One civilian factory buys # units a day|Bir sivil fabrika günde # birim satın alır
# in use for imports|İthalatta # fabrika
# gained from exports|ihracattan # kazanıldı
Convoy safety #|Konvoy güvenliği #
# kept of # produced|üretilen #2 birimin # kadarı bizde
# needed|# gerekli
Cover shortages for me|Eksikleri benim için kapat
Factories building|İnşaattaki fabrika
Consumer goods|Tüketim malları
Idle|Boşta
# work|# iş
Tap a green province on the map to queue one {0}|Sıraya {0} eklemek için haritada yeşil bir eyalete dokun
Pick the best spot|En iyi yeri seç
Queue (#)|Sıra (#)
Top|Öne al
Nothing queued. Your civilian factories are idle|Sırada bir şey yok. Sivil fabrikaların boş duruyor
Construction|İnşaat
Free military factories|Boş askerî fabrika
Free dockyards|Boş tersane
Efficiency cap|Verimlilik sınırı
# a month|ayda #
# a day|günde #
# efficient|# verim
short of {0}|eksik: {0}
No production lines yet|Henüz üretim hattı yok
Balance lines for me|Hatları benim için dengele
Add a line|Hat ekle
Stockpile|Stok
# missing|# eksik
Production|Üretim
Divisions|Tümen
Manpower left|Kalan insan gücü
Army experience|Ordu tecrübesi
Division templates|Tümen şablonları
width #|genişlik #
# men|# asker
Design|Tasarla
Train|Eğit
New template|Yeni şablon
In training (#, # at a time)|Eğitimde (#, aynı anda #)
waiting|bekliyor
waiting for equipment|teçhizat bekliyor
waiting for men|asker bekliyor
# equipped|# donatıldı
Repeat|Tekrarla
Repeating|Tekrarlanıyor
Nobody is in training|Eğitimde kimse yok
Armies|Ordular
skill #|beceri #
{0}, skill #|{0}, beceri #
Select|Seç
Select divisions without an army|Ordusuz tümenleri seç
Let staff manage the air force|Hava kuvvetlerini kurmaylar yönetsin
Let staff manage the navy|Donanmayı kurmaylar yönetsin
On|Açık
Off|Kapalı
Wings of up to # aircraft fight over a zone|En fazla # uçaklık filolar bir bölge üzerinde savaşır
Fighters win the sky, close air support hits enemy divisions in battle, bombers wreck factories|Avcılar gökyüzünü ele geçirir, yakın destek uçakları muharebedeki düşman tümenlerini vurur, bombardıman uçakları fabrikaları yıkar
Hide zones|Bölgeleri gizle
Show zones|Bölgeleri göster
{0} wings idle|Boşta {0} filosu
# air control|# hava kontrolü
View|Göster
Air force|Hava kuvvetleri
You need at least half the control of a sea zone to land troops there|Bir deniz bölgesine asker çıkarmak için oradaki kontrolün en az yarısı sende olmalı
Raiders sink convoys and choke enemy imports|Akıncılar konvoyları batırır ve düşmanın ithalatını boğar
Hide sea zones|Deniz bölgelerini gizle
Show sea zones|Deniz bölgelerini göster
Convoy safety|Konvoy güvenliği
Dockyards|Tersane
No ships|Gemi yok
In port|Limanda
Patrol|Devriye
Escort|Refakat
Raid|Akın
We have no fleet. Dockyards can build one|Filomuz yok. Tersaneler bir tane kurabilir
Save games|Kayıtlı oyunlar
Slot #|Kayıt #
Empty|Boş
Save|Kaydet
Load|Yükle
Copy save as text|Kaydı metin olarak kopyala
Load from text|Metinden yükle
Help|Yardım
How to play|Nasıl oynanır
You lead one country from January #. Time runs until you pause it|Ocak #’dan itibaren bir ülkeyi yönetiyorsun. Sen duraklatana kadar zaman akar
Display|Görünüm
Language|Dil
Battery saver (lower resolution)|Pil tasarrufu (düşük çözünürlük)
Pause when something important happens|Önemli bir şey olunca duraklat
Game|Oyun
The game saves itself every few seconds while you play|Oyun sen oynarken birkaç saniyede bir kendini kaydeder
Start over from #|#’dan baştan başla
Leave to the title screen|Ana ekrana dön
Done|Tamamlandı
From #|# sonrası
Closed off|Artık seçilemez
Tap a focus to read it. Each one runs for weeks and shapes the country|Okumak için bir odağa dokun. Her biri haftalarca sürer ve ülkeyi şekillendirir
Excludes {0}|Şunu kapatır: {0}
Switch to this focus|Bu odağa geç
Start this focus|Bu odağı başlat
Civil / military factories|Sivil / askerî fabrika
Relations|İlişkiler
At war with {0}|Savaşta olduğu ülkeler: {0}
# of the way to surrender (gives up at #)|Teslim olmaya yakınlık # (# olunca pes eder)
Improve relations|İlişkileri geliştir
Offer non-aggression pact|Saldırmazlık paktı öner
Guarantee independence|Bağımsızlığını garanti et
Invite to our faction|İttifakımıza davet et
Ask to join {0}|{0:e} katılmayı iste
Declare war|Savaş ilan et
Justifying war, # days left|Savaş gerekçesi hazırlanıyor, # gün kaldı
Justify war (democracies need # tension)|Savaşı gerekçelendir (demokrasiler için gerilim # olmalı)
Justify a war goal|Savaş gerekçesi hazırla
Leave the faction|İttifaktan ayrıl
Send # of our stockpile|Stokumuzun # kadarını gönder
Show on map|Haritada göster
Division designer|Tümen tasarımcısı
Back to army|Orduya dön
Template name|Şablon adı
Every change costs # army experience (you have #)|Her değişiklik # ordu tecrübesi harcar (sende # var)
Up to # battalions and # support companies|En fazla # tabur ve # destek bölüğü
A width of # to # fits most battles|# ile # arası genişlik çoğu muharebeye uyar
Battalions (#)|Taburlar (#)
Support companies (# of #)|Destek bölükleri (#/#)
Research support companies first|Önce destek bölüklerini araştır
Combat values|Muharebe değerleri
Soft attack|Yumuşak hedef taarruzu
Hard attack|Sert hedef taarruzu
Defence|Savunma
Breakthrough|Yarma
Organisation|Organizasyon
Piercing|Zırh delme
Combat width|Muharebe genişliği
Speed|Hız
# km/h|# km/sa
Cost|Maliyet
# production, # men|# üretim, # asker
Choose a focus|Odak seç
Research slot free|Araştırma yuvası boş
# idle factories|# boş fabrika
# idle factory|# boş fabrika
Nothing under construction|İnşaat yok
Divisions cut off|Kuşatılan tümenler var
# divisions without an army|Ordusuz # tümen
Tap the objective province|Hedef eyalete dokun
Tap provinces to hold, then tap here|Tutulacak eyaletlere, sonra buraya dokun
Tap a province of the country to face|Cephe alınacak ülkenin bir eyaletine dokun
Drag a box over your divisions|Tümenlerinin üzerine bir kutu çiz
Map modes|Harita modları
Zoom in|Yakınlaştır
Zoom out|Uzaklaştır
Select an area|Alan seç
Go to capital|Başkente git
Political|Siyasi
Terrain|Arazi
Supply|İkmal
Air zones|Hava bölgeleri
Sea zones|Deniz bölgeleri
# division in {0}|{0:de} # tümen
# divisions in {0}|{0:de} # tümen
Strength|Kuvvet
{0}, skill # (attack #, defence #)|{0}, beceri # (taarruz #, savunma #)
Facing {0}|Karşısında: {0}
Facing {0}, objective {1}|Karşısında: {0}, hedef: {1}
Planning bonus #|Planlama bonusu #
Holding a line of # provinces|# eyaletlik bir hattı tutuyor
No orders. Give this army a front line|Emir yok. Bu orduya bir cephe hattı ver
Front line|Cephe hattı
Defend area|Bölgeyi savun
Objective|Hedef
Halt attack|Taarruzu durdur
Attack|Taarruz
Careful|Temkinli
Balanced|Dengeli
Aggressive|Saldırgan
Clear orders|Emirleri sil
Train # more|# tümen daha eğit
Select half|Yarısını seç
Whole province|Tüm eyalet
Stop|Dur
New army|Yeni ordu
Add to army…|Orduya ekle…
Tap a province to move or attack|Hareket veya taarruz için bir eyalete dokun
Right-click a province to move or attack|Hareket veya taarruz için bir eyalete sağ tıkla
{0}, occupying land of {1}|{0}, işgal altındaki {1} toprağı
worth # victory points|# zafer puanı
port|liman
# civilian|# sivil
fort level #|tahkimat #
infrastructure #|altyapı #
# damaged|# hasarlı
Battle|Muharebe
{0} attack with # of # divisions against # of #|{0} taarruzu: #2 tümenden # savaşta, karşıda #4 tümenden #3
Select our # divisions|# tümenimizi seç
attacking {0}|{0:e} taarruz
facing {0}|{0} cephesinde
holding|savunmada
no orders|emir yok
# div|# tümen
All research slots are busy|Tüm araştırma yuvaları dolu
{0} declined|{0} reddetti
Not enough political power, or not possible now|Siyasi güç yetersiz ya da şu an mümkün değil
Relations improved|İlişkiler gelişti
Pact signed|Pakt imzalandı
Guarantee given|Garanti verildi
{0} joins us|{0} bize katıldı
We joined the faction|İttifaka katıldık
Equipment sent|Teçhizat gönderildi
Justification begins|Gerekçe hazırlığı başladı
Declare war on {0}?|{0:e} savaş ilan edilsin mi?
It belongs to {0}, whose members will fight us too|{0} üyesi; diğer üyeler de bizimle savaşır
Countries that guarantee it may join in|Ona garanti veren ülkeler savaşa katılabilir
Not yet|Henüz değil
No room for that anywhere|Bunun için hiçbir yerde yer yok
Division ordered|Tümen sipariş edildi
Needs # army experience|# ordu tecrübesi gerekli
No idle wings of that type|Bu türden boşta filo yok
Every division is in an army|Her tümenin bir ordusu var
Two divisions ordered for {0}|{0} için iki tümen sipariş edildi
Game saved|Oyun kaydedildi
This browser has no room for the save|Bu tarayıcıda kayıt için yer yok
That save could not be loaded|Bu kayıt yüklenemedi
Copy your save|Kaydını kopyala
Select all of this text and keep it somewhere safe|Bu metnin tamamını seç ve güvenli bir yerde sakla
Save copied to the clipboard|Kayıt panoya kopyalandı
Paste a copied save below|Kopyaladığın kaydı aşağıya yapıştır
That text is not a valid save|Bu metin geçerli bir kayıt değil
That game could not be opened|Oyun açılamadı
The automatic save is damaged or missing. Games you saved yourself are not affected|Otomatik kayıt bozuk ya da yok. Kendi kaydettiğin oyunlar etkilenmedi
Start over from {0} #?|Ocak 1936’dan baştan başlansın mı?
You keep playing {0}. The automatic save of the current game is replaced. Games in the three save slots are kept|{0} ile oynamaya devam edersin. Şu anki oyunun otomatik kaydının yerine yenisi geçer. Üç kayıt yuvasındaki oyunlar silinmez
You keep the same country. The automatic save of the current game is replaced. Games in the three save slots are kept|Aynı ülkeyle oynarsın. Şu anki oyunun otomatik kaydının yerine yenisi geçer. Üç kayıt yuvasındaki oyunlar silinmez
Start over|Baştan başla
Go back|Geri dön
Got it|Anladım
Welcome back|Tekrar hoş geldin
The game closed while you were playing {0}, #. It was saved automatically|Oyun sen {0} ile oynarken kapandı (#). Otomatik olarak kaydedildi
Continue where I left off|Kaldığım yerden devam et
Start over with the same country|Aynı ülkeyle baştan başla
Go to the title screen|Ana ekrana git
Cannot build that in {0}|{0:de} bu inşa edilemez
We share no border with {0}|{0} ile sınırımız yok
{0} takes up positions facing {1}|{0}, {1} karşısında mevzileniyor
Tap a foreign province|Yabancı bir eyalete dokun
{0} keeps its standing orders after this move|{0} bu hareketten sonra emirlerini uygulamayı sürdürür
No way there. Landings need a port and control of the sea zone|Oraya yol yok. Çıkarma için liman ve deniz bölgesi kontrolü gerekir
No route|Yol yok
We are not at war with {0}|{0} ile savaşta değiliz
Attack towards {0}|Taarruz yönü: {0}
Moving to {0}|Hareket yönü: {0}
{0} has fallen|{0} düştü
The country surrendered on #. {0} dictates the terms|Ülke # tarihinde teslim oldu. Şartları {0} belirliyor
Watch as {0}|{0} olarak izle
Back to the title screen|Ana ekrana dön
Europe, January #. Build the factories, raise the divisions, pick your allies and draw the front lines yourself|Avrupa, Ocak #. Fabrikaları kur, tümenleri topla, müttefiklerini seç ve cephe hatlarını kendin çiz
Continue as {0}, #|Devam et: {0}, #
Show great powers|Büyük güçleri göster
Show all # countries|# ülkenin tümünü göster
Rivals follow history|Rakipler tarihe uyar
Rivals choose freely|Rakipler serbestçe seçer
Difficulty: easy|Zorluk: kolay
Difficulty: normal|Zorluk: normal
Difficulty: hard|Zorluk: zor
{0}: {1}, # million people, # divisions, led by {2}|{0}: {1}, # milyon nüfus, # tümen, lideri {2}
Start as {0}|{0} olarak başla
This browser cannot draw the map because WebGL # is switched off or missing. Try a current version of Chrome, Edge, Firefox or Safari|WebGL # kapalı ya da eksik olduğu için bu tarayıcı haritayı çizemiyor. Chrome, Edge, Firefox veya Safari’nin güncel bir sürümünü dene
# control|# kontrol
# fleet|# filo
# fleets|# filo
{0} was destroyed near {1}|{0}, {1} yakınlarında yok edildi
Victory at {0}|{0:de} zafer
Defeat at {0}|{0:de} yenilgi
{0} taken by {1}|{1}, {0:i} aldı
{0} ★#|{0} ★#
National focus complete: {0}|Ulusal odak tamamlandı: {0}
Research complete: {0}|Araştırma tamamlandı: {0}
War goal against {0} is ready|{0:e} karşı savaş gerekçesi hazır
{0} completed in {1}|{0} tamamlandı: {1}
New division deployed in {0}: {1}|{0:de} yeni tümen göreve başladı: {1}
Naval battle in the {0}: {1} losses {2}; {3} losses {4}|Deniz muharebesi, {0}. {1} kaybı: {2}; {3} kaybı: {4}
none|yok
{0} declares war on {1}|{0}, {1:e} savaş ilan etti
{0} enters the war against {1}|{0}, {1:e} karşı savaşa girdi
{0} joins {1}|{0}, {1:e} katıldı
{0} has capitulated|{0} teslim oldu
{0} is restored|{0} yeniden kuruldu
French overseas territories rally to London|Fransız denizaşırı toprakları Londra’nın yanında yer aldı
{0} annexes {1}|{0}, {1:i} ilhak etti
{0} guarantees {1}|{0}, {1:e} garanti verdi
{0} and {1} sign a non-aggression pact|{0} ile {1} saldırmazlık paktı imzaladı
{0} rejects the demands of {1}|{0}, {1:in} taleplerini reddetti
{0} cedes territory to {1}|{0}, {1:e} toprak bıraktı
Civil war breaks out in Spain|İspanya’da iç savaş çıktı
Call to arms|Silah başına
{0} has gone to war with {1} and asks you to join|{0}, {1} ile savaşa girdi ve katılmanı istiyor
Join the war|Savaşa katıl
Stay out and leave the faction|Uzak dur ve ittifaktan ayrıl
Peace conference: {0}|Barış konferansı: {0}
{0} has surrendered. As the leading victor you decide its fate|{0} teslim oldu. Başlıca galip olarak kaderine sen karar veriyorsun
Annex the territory we hold|Elimizdeki toprakları ilhak et
Install a puppet government|Kukla hükûmet kur
Take only what we claim|Yalnızca hak iddia ettiklerimizi al
Restore free governments|Özgür hükûmetleri yeniden kur
An invitation to {0}|Davet: {0}
{0} invites us to join the alliance. Its wars would become ours|{0} bizi ittifaka davet ediyor. Onun savaşları bizim de savaşımız olur
Accept|Kabul et
Decline|Reddet
The Anschluss|Anschluss
Berlin demands that Austria joins the Reich. German divisions wait at the border|Berlin, Avusturya’nın Reich’a katılmasını istiyor. Alman tümenleri sınırda bekliyor
We will fight|Savaşacağız
Yield to Berlin (game over)|Berlin’e boyun eğ (oyun biter)
{0} makes demands|{0} taleplerde bulunuyor
{0} demands our submission. Refusal means war|{0} teslim olmamızı istiyor. Reddetmek savaş demek
{0} demands {1} and # more. Refusal means war|{0} şu yerleri istiyor: {1} ve # yer daha. Reddetmek savaş demek
{0} demands {1}. Refusal means war|{0} şu yerleri istiyor: {1}. Reddetmek savaş demek
Refuse|Reddet
Give in|Boyun eğ
{0} refuses|{0} reddetti
Our demands were rejected. We now hold a war goal against {0}|Taleplerimiz reddedildi. Artık {0:e} karşı savaş gerekçemiz var
Declare war now|Hemen savaş ilan et
Wait|Bekle
The end of Czechoslovakia?|Çekoslovakya’nın sonu mu?
Germany demands a protectorate over our country|Almanya ülkemiz üzerinde himaye kurmak istiyor
Fight|Savaş
Accept (game over)|Kabul et (oyun biter)
`;
const HELP_TR=touch=>`<ol style="padding-left:20px;margin:0;line-height:1.5"><li>Bir <b>ulusal odak</b> seç ve <b>araştırma</b> yuvalarını doldur.</li><li>Önce <b>sivil fabrikaları</b> sıraya koy, sonra askerî fabrikaları.</li><li>Fabrikalarına iş ver: tüfek, topçu, destek teçhizatı, ardından tank ve uçak.</li><li>Tümen eğit ve bir orduya kat. <b>Cephe hattı</b> düğmesine bas, sonra karşısında duracağı ülkeye dokun.</li><li>Savaş gerekçesi hazırla ya da odak ağacının savaşı başlatmasını bekle. Sonra <b>Taarruz</b> düğmesine bas. Ordular beklerken planlama bonusu da biriktirir.</li><li>Birkaç tümeni kendin yönetmek için ${touch?'bir birliğe, sonra gideceği yere dokun':'bir birliğe tıkla, sonra bir eyalete sağ tıkla'}. Düşmanı kuşat: ikmali kesilen tümenler erir.</li></ol><p class="dim" style="margin-top:12px">Klavye: boşluk duraklatır, 1–5 hızı ayarlar, artı ve eksi yakınlaştırır, Esc seçimi kaldırır. Shift ile sürüklemek alan seçer.</p>`;
const MON_TR={Jan:'Oca',Feb:'Şub',Mar:'Mar',Apr:'Nis',May:'May',Jun:'Haz',Jul:'Tem',Aug:'Ağu',Sep:'Eyl',Oct:'Eki',Nov:'Kas',Dec:'Ara'};

/* ---------------- how it works ---------------- */
const TRX=new Map(),TRL=new Map(),TRP=[],TRC=new Map(),TRMISS=new Set(); // exact, lower-case, patterns, cache, not found
const lowTR=s=>s.toLocaleLowerCase('tr');
// numbers and dates travel as single private-use characters so that names and numbers never mix
const NUMS=/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})|(?<![\w.,])([+\-−]*)(\d+(?:,\d{3})*(?:\.\d+)?)([Mk](?![a-z]))?(%)?/g,PU='[\\uE000-\\uF8FF]';
function numTR(m,d,mon,y,sign,n,u,p){return mon?`${d} ${MON_TR[mon]} ${y}`:sign+(p?'%':'')+n.replace(/[.,]/g,c=>c=='.'?',':'.')+(u=='M'?' mn':u=='k'?' bin':'')}
// Turkish case endings for a proper name
function ek(w,k){
  const own=/(Birliği|Cumhuriyeti|Devletleri|Körfezi|Denizi|Geçidi|Dirseği|Kıyısı|Yaklaşımları|Filosu|Ordusu|Tümeni)$/.test(w),
    s=lowTR(w).replace(/[^\p{L}]+$/u,'').replace(/[^ıöüçşğ]/g,c=>c.normalize('NFD')[0]),v=(s.match(/[aeıioöuü]/g)||['e']).pop(),last=s.slice(-1),open=/[aeıioöuü]/.test(last),
    A='aıou'.includes(v)?'a':'e',I={a:'ı',ı:'ı',o:'u',u:'u',e:'i',i:'i',ö:'ü',ü:'ü'}[v],D='fstkçşhp'.includes(last)?'t':'d';
  return w+'’'+(k=='e'?(own?'n':open?'y':'')+A:k=='i'?(own?'n':open?'y':'')+I:k=='in'?(open?'n':'')+I+'n':(own?'n':'')+D+A+(k=='den'?'n':''))}
for(const l of TR_TEXT.trim().split('\n')){const i=l.indexOf('|'),en=l.slice(0,i),t=l.slice(i+1);
  if(en.includes('{')){const keys=[],re=en.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/#|\{(\d)\}/g,(m,a)=>{keys.push(m);return m=='#'?`(${PU})`:'(.+?)'});TRP.push([RegExp('^'+re+'$'),keys,t,en.replace(/\{\d\}|#/g,'').length])}
  else{TRX.set(en,t);const lo=en.toLowerCase();if(!TRL.has(lo))TRL.set(lo,lowTR(t))}}
TRP.sort((a,b)=>b[3]-a[3]); // most specific first
function fill(t,nums,names){let k=0;return t.replace(/#(\d)?|\{(\d)(?::(\w+))?\}/g,(m,i,n,e)=>n===undefined?nums[i?i-1:k++]??'':e?ek(names[n],e):names[n])}
function look(s){ // s: one phrase with its numbers already replaced
  const q=s.replace(RegExp(PU,'g'),'#'),nums=s.match(RegExp(PU,'g'))||[];let t=TRX.get(q);if(t===undefined)t=TRL.get(q);if(t!==undefined)return fill(t,nums,[]);
  for(const[re,keys,v]of TRP){const m=re.exec(s);if(!m)continue;const nu=[],na=[];keys.forEach((k,i)=>k=='#'?nu.push(m[i+1]):na[k[1]]=m[i+1]);return fill(v,nu,na.map(x=>x===undefined?x:phrase(x)))}
  return null}
function phrase(s){
  const m=/^([\s(]*(?:[.:;,·–] ?)?)([^]*?)([\s.:;,·]*)$/.exec(s),a=m[1],b=m[2],z=m[3];if(!/\p{L}{2}|#/u.test(b))return s;
  if(b.includes(' · '))return a+b.split(' · ').map(phrase).join(' · ')+z;
  let r=look(b);if(r===null&&a.endsWith('(')){r=look('('+b);if(r!==null)return a.slice(0,-1)+r+z}if(r!==null)return a+r+z;
  const o=/^(\uE000|[\uE000-\uF8FF])(?:st|nd|rd|th) ([^]+)$/.exec(b);if(o)return a+o[1]+'. '+phrase(o[2])+z;
  for(const x of['. ','; ',': ',', '])if(b.includes(x))return a+b.split(x).map(phrase).join(x)+z;
  const c=/^([\uE000-\uF8FF]) ([^]+)$/.exec(b);if(c)return a+c[1]+' '+phrase(c[2])+z; // 3 rifles
  TRMISS.add(b);return s}
function tr(s){
  s=String(s);if(LANG!='tr'||s.length>600||!/[A-Za-z\d]/.test(s))return s;let r=TRC.get(s);if(r!==undefined)return r;
  const n=[];r=phrase(s.replace(/&nbsp;/g,'\u00a0').replace(/(?<![\w.,])(\d+)(?=(?:st|nd|rd|th) )/g,m=>{n.push(m);return String.fromCharCode(0xE000+n.length-1)}).replace(NUMS,(...a)=>{n.push(numTR(...a));return String.fromCharCode(0xE000+n.length-1)})).replace(RegExp(PU,'g'),c=>n[c.charCodeAt(0)-0xE000]);
  if(TRC.size>6000)TRC.clear();TRC.set(s,r);return r}
function trHTML(h){
  if(LANG!='tr')return h;let raw=0;
  return h.split(/(<[^>]*>)/).map((x,i)=>{if(i%2){if(/^<textarea/.test(x))raw=1;else if(/^<\/textarea/.test(x))raw=0;return x.replace(/ (aria-label|title)="([^"]+)"/g,(m,k,v)=>` ${k}="${tr(v)}"`)}return raw||!x?x:tr(x)}).join('')}
const upper=s=>LANG=='tr'?s.toLocaleUpperCase('tr'):s.toUpperCase();
