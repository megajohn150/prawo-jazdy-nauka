// Ściągawka z przepisów, własnymi słowami. [[A-7]] wstawia mały rysunek znaku.
const LEKCJE = [
{ id: 'egzamin', tytul: 'Jak wygląda egzamin teoretyczny', html: `
<p>Egzamin zdajesz na komputerze w WORD. Losujesz <b>32 pytania</b> z bazy ministerstwa, a na wszystko masz <b>25 minut</b>.</p>
<table><tr><th>Część</th><th>Pytań</th><th>Odpowiedź</th><th>Czas na pytanie</th><th>Punkty</th></tr>
<tr><td>Podstawowa</td><td>20</td><td>TAK / NIE</td><td>20 s na zapoznanie się + 15 s na odpowiedź</td><td>10 × 3, 6 × 2, 4 × 1 = 46</td></tr>
<tr><td>Specjalistyczna</td><td>12</td><td>A / B / C</td><td>50 s na przeczytanie i odpowiedź</td><td>6 × 3, 4 × 2, 2 × 1 = 28</td></tr></table>
<ul><li>Maksymalnie <b>74 punkty</b>, zdajesz od <b>68</b>. Możesz więc stracić najwyżej 6 punktów: na przykład dwa pytania za 3 punkty.</li>
<li>Do pytania <b>nie da się wrócić</b>. Brak odpowiedzi w czasie = 0 punktów.</li>
<li>W pytaniach z filmem film odtwarza się raz, po kliknięciu „Start” albo po 20 s; potem masz 15 s.</li>
<li>Punkty zależą od wagi pytania dla bezpieczeństwa. Pytania za 3 punkty to m.in. pierwszeństwo, piesi, alkohol, prędkość.</li></ul>
<p class="rada">Cel w tej aplikacji: zdawaj próbne egzaminy na co najmniej 68 punktów kilka razy z rzędu, a w trybie nauki miej ponad 90% poprawnych w każdym dziale.</p>` },

{ id: 'znaki', tytul: 'Znaki i hierarchia', html: `
<h3>Co jest ważniejsze</h3>
<ol><li><b>Polecenia osoby kierującej ruchem</b> (policjant, żandarm, kierujący ruchem przy robotach).</li>
<li><b>Sygnały świetlne</b> – działająca sygnalizacja „wyłącza” znaki pierwszeństwa.</li>
<li><b>Znaki pionowe</b>.</li><li><b>Znaki poziome</b>.</li><li><b>Przepisy ogólne</b> (np. zasada prawej ręki).</li></ol>
<h3>Rodzaje znaków</h3>
<ul><li><b>A – ostrzegawcze</b> [[A-30]] – żółte trójkąty; poza obszarem zabudowanym 150–300 m przed miejscem, w obszarze zabudowanym do 100 m.</li>
<li><b>B – zakazu</b> [[B-36]] – zakazy obowiązują zwykle do najbliższego skrzyżowania (prędkość, wyprzedzanie, postój), chyba że znak odwołujący pojawi się wcześniej.</li>
<li><b>C – nakazu</b> [[C-2]] – niebieskie koła.</li>
<li><b>D – informacyjne</b> [[D-6]] – niebieskie prostokąty, ale m.in. D-1 [[D-1]] i D-42 [[D-42]] wyglądają inaczej.</li></ul>
<h3>Pułapki</h3>
<ul><li>[[A-7]] ustąp pierwszeństwa ≠ [[B-20]] STOP. Przy STOP zatrzymujesz się zawsze.</li>
<li>[[B-35]] zakaz postoju (zatrzymanie do 1 minuty wolno) ≠ [[B-36]] zakaz zatrzymywania się.</li>
<li>[[B-21]] zakaz skrętu w lewo zabrania też zawracania; [[B-23]] zakaz zawracania nie zabrania skrętu w lewo.</li>
<li>[[B-25]] zakaz wyprzedzania dotyczy pojazdów silnikowych wielośladowych – rower czy motocykl jednośladowy wyprzedzisz.</li>
<li>Linii ciągłej [[P-2]] nie przekraczasz ani na nią nie najeżdżasz. Linia ostrzegawcza [[P-6]] zapowiada ciągłą.</li></ul>
<h3>Światła</h3>
<ul><li>[[S-1y]] żółte – nie wjeżdżasz, chyba że zatrzymanie wymagałoby gwałtownego hamowania.</li>
<li>[[S-1z]] czerwone + żółte – nadal stoisz.</li>
<li>[[S-2]] zielona strzałka – <b>zatrzymaj się</b>, przepuść pieszych i pojazdy, dopiero wtedy skręcaj.</li>
<li>[[S-y]] pulsujące żółte – obowiązują znaki, a bez nich zasady ogólne.</li></ul>
<h3>Policjant</h3>
<ul><li>Stoi <b>przodem lub tyłem</b> do Ciebie – jak czerwone (stój).</li><li>Stoi <b>bokiem</b> – jak zielone (jedź).</li><li>Ręka <b>pionowo w górę</b> – uwaga, zaraz zmiana (jak żółte).</li></ul>` },

{ id: 'pierwszenstwo', tytul: 'Pierwszeństwo', html: `
<h3>Skrzyżowanie równorzędne</h3>
<p>Brak znaków i świateł (albo [[A-5]]). Ustępujesz pojazdom <b>z prawej</b>. Skręcając w lewo, ustępujesz też jadącym z przeciwka prosto i w prawo.</p>
<h3>Tramwaj</h3>
<p>Na skrzyżowaniu równorzędnym <b>tramwaj ma pierwszeństwo</b> przed samochodem, niezależnie od kierunku. Wyjątek: tramwaj, który włącza się do ruchu (np. z pętli), oraz sytuacje, w których znaki lub sygnały mówią inaczej.</p>
<h3>Znaki pierwszeństwa</h3>
<ul><li>[[D-1]] droga z pierwszeństwem, aż do [[D-2]]. [[A-6a]] [[A-6b]] [[A-6c]] – ostrzegają, że jedziesz drogą z pierwszeństwem.</li>
<li>[[A-7]] i [[B-20]] – Ty ustępujesz.</li>
<li>Dwa pojazdy na tej samej drodze z pierwszeństwem: między sobą stosują zasady ogólne (skręcający w lewo ustępuje jadącemu z przeciwka).</li></ul>
<h3>Rondo</h3>
<ul><li>[[C-12]] + [[A-7]] przy wjeździe – ustępujesz jadącym po rondzie (najczęstszy przypadek).</li>
<li>Sam [[C-12]] bez A-7 – rondo jest równorzędne. Pojazd na rondzie jest z Twojej lewej, więc <b>Ty</b> masz pierwszeństwo.</li>
<li>Zjeżdżając, włączasz prawy kierunkowskaz.</li></ul>
<h3>Włączanie się do ruchu</h3>
<p>Ruszanie z miejsca postoju lub pobocza, wyjazd z drogi wewnętrznej [[D-46]], z parkingu, ze strefy zamieszkania [[D-41]], z drogi dla rowerów, z pola na drogę. <b>Ustępujesz wszystkim</b>.</p>
<h3>Pojazd uprzywilejowany</h3>
<p>Niebieskie światła błyskowe i jednocześnie sygnał dźwiękowy. Ułatw przejazd, ustąp pierwszeństwa, w razie potrzeby zjedź na bok i się zatrzymaj – niezależnie od znaków i świateł.</p>
<h3>Skręcając</h3>
<p>Ustępujesz pieszym przechodzącym przez jezdnię drogi, w którą skręcasz, i rowerzystom jadącym prosto (po jezdni, pasie lub drodze dla rowerów).</p>` },

{ id: 'predkosc', tytul: 'Prędkość i odległości', html: `
<table><tr><th>Samochód osobowy</th><th>km/h</th></tr>
<tr><td>Obszar zabudowany (całą dobę) [[D-42]]</td><td>50</td></tr>
<tr><td>Strefa zamieszkania [[D-40]]</td><td>20</td></tr>
<tr><td>Poza obszarem zabudowanym – zwykła droga</td><td>90</td></tr>
<tr><td>Droga dwujezdniowa z co najmniej 2 pasami w każdą stronę</td><td>100</td></tr>
<tr><td>Droga ekspresowa jednojezdniowa</td><td>100</td></tr>
<tr><td>Droga ekspresowa dwujezdniowa [[D-7]]</td><td>120</td></tr>
<tr><td>Autostrada [[D-9]]</td><td>140</td></tr></table>
<table><tr><th>Szczególne przypadki</th><th>km/h</th></tr>
<tr><td>Holowanie – w obszarze zabudowanym / poza nim</td><td>30 / 60</td></tr>
<tr><td>Osobowy z przyczepą – autostrada i ekspresowa / inne drogi poza obszarem zabudowanym</td><td>80 / 70</td></tr></table>
<ul><li>Limit to maksimum. Prędkość dostosowujesz do widoczności, nawierzchni, natężenia ruchu i swoich umiejętności.</li>
<li>Droga hamowania rośnie z <b>kwadratem</b> prędkości: 2× szybciej ≈ 4× dłużej.</li>
<li>W 1 sekundzie przejedziesz (km/h ÷ 3,6) metrów: przy 50 km/h ok. 14 m, przy 90 km/h 25 m.</li>
<li>Autostrada i droga ekspresowa: odstęp w metrach ≥ połowa prędkości w km/h (100 km/h → 50 m).</li>
<li>Więcej niż +50 km/h w obszarze zabudowanym, a od 3 marca 2026 także poza nim na drodze jednojezdniowej dwukierunkowej: zatrzymanie prawa jazdy na 3 miesiące.</li></ul>` },

{ id: 'manewry', tytul: 'Wyprzedzanie i manewry', html: `
<h3>Gdzie nie wyprzedzasz</h3>
<ul><li>Na przejściu dla pieszych, przejeździe dla rowerzystów i bezpośrednio przed nimi (chyba że ruch jest kierowany).</li>
<li>Pojazdu silnikowego na przejeździe kolejowym i bezpośrednio przed nim.</li>
<li>Pojazdu silnikowego na skrzyżowaniu – <b>poza</b> rondem i skrzyżowaniem z ruchem kierowanym.</li>
<li>Przy ograniczonej widoczności, przed szczytem wzniesienia, na zakręcie oznaczonym znakami.</li>
<li>Gdy trzeba by przekroczyć linię ciągłą [[P-2]].</li></ul>
<h3>Zasady</h3>
<ul><li>Wyprzedzasz lewą stroną. Prawą: pojazd skręcający w lewo, na drodze jednokierunkowej z ≥2 pasami [[D-3]] i w kilku innych przypadkach z ustawy.</li>
<li>Odstęp od roweru, hulajnogi, motoroweru, pieszego: <b>co najmniej 1 m</b>.</li>
<li>Wyprzedzany zjeżdża do prawej krawędzi i <b>nie przyspiesza</b>.</li>
<li>Nie zaczynasz, gdy ktoś za Tobą już wyprzedza, albo gdy kierowca przed Tobą sygnalizuje wyprzedzanie.</li>
<li>Nie omijasz pojazdu, który stanął, żeby przepuścić pieszego.</li></ul>
<h3>Nazwy</h3>
<p><b>Wyprzedzanie</b> – pojazd jadący w tę samą stronę. <b>Omijanie</b> – przeszkoda lub stojący pojazd. <b>Wymijanie</b> – pojazd z przeciwka.</p>
<h3>Korytarz życia i suwak</h3>
<ul><li>Korytarz życia (autostrada, ekspresowa, drogi wielopasmowe) tworzysz od razu, gdy robi się zator: <b>lewy skrajny pas w lewo, wszystkie pozostałe w prawo</b>.</li>
<li>Jazda na suwak: gdy pas się kończy, jedziesz nim do miejsca zwężenia i włączasz się na zmianę z innymi.</li></ul>
<h3>Zawracanie i cofanie</h3>
<ul><li>Zawracać nie wolno na autostradzie, drodze ekspresowej, w tunelu, na moście, wiadukcie i tam, gdzie widoczność jest ograniczona.</li>
<li>Cofać nie wolno na autostradzie i drodze ekspresowej (ani m.in. w tunelu).</li>
<li>Zmieniając pas – ustępujesz jadącym tym pasem.</li></ul>` },

{ id: 'postoj', tytul: 'Zatrzymanie i postój', html: `
<p><b>Zatrzymanie</b> – do 1 minuty (oraz każde unieruchomienie z powodu ruchu: korek, światło). <b>Postój</b> – dłużej niż 1 minuta.</p>
<h3>Zatrzymanie jest zabronione</h3>
<ul><li>Na skrzyżowaniu i bliżej niż <b>10 m</b> od niego.</li>
<li>Na przejściu dla pieszych / przejeździe dla rowerzystów i <b>10 m przed</b> nimi (na drodze dwukierunkowej z 2 pasami także 10 m za).</li>
<li>Na przejeździe kolejowym i tramwajowym oraz 10 m przed i za nim.</li>
<li>W tunelu, na moście, wiadukcie.</li>
<li>Bliżej niż <b>15 m</b> od słupka przystanku (przy zatoce – na całej jej długości).</li>
<li>Na drodze dla rowerów, przy linii ciągłej (jeśli inni musieliby ją przekraczać), w miejscu, które zasłania znak lub sygnalizator.</li></ul>
<h3>Parkowanie na chodniku</h3>
<p>Tylko pojazd do <b>2,5 t</b>, gdy znak nie zabrania, przy krawędzi jezdni, a pieszym zostaje co najmniej <b>1,5 m</b>.</p>
<h3>Awaria</h3>
<ul><li>Światła awaryjne i trójkąt: w obszarze zabudowanym za pojazdem lub na nim (do 1 m wysokości), poza nim 30–50 m za pojazdem, na autostradzie i ekspresowej ok. 100 m.</li>
<li>W obszarze zabudowanym silnik na postoju może pracować najwyżej 1 minutę. Nie oddalasz się od pojazdu z pracującym silnikiem.</li></ul>` },

{ id: 'uczestnicy', tytul: 'Piesi, rowery, tramwaje, kolej', html: `
<h3>Piesi</h3>
<ul><li>Pieszy <b>na przejściu i wchodzący</b> na nie ma pierwszeństwo (poza tramwajem). Zbliżając się do przejścia, zwalniasz.</li>
<li>Nie omijasz pojazdu, który zatrzymał się przed przejściem.</li>
<li>W strefie zamieszkania [[D-40]] pieszy może iść całą drogą i ma pierwszeństwo.</li>
<li>Pieszy poza obszarem zabudowanym idzie lewą stroną, po zmroku z odblaskami.</li>
<li>Dziecko do 7 lat – pod opieką osoby, która ma co najmniej 10 lat.</li></ul>
<h3>Rowery i hulajnogi</h3>
<ul><li>Karta rowerowa: 10–18 lat (albo prawo jazdy AM, A1, B1, T).</li>
<li>Hulajnoga elektryczna: od 13 lat (do 18 – karta rowerowa), maks. 20 km/h, jeździ drogą dla rowerów [[C-13]].</li>
<li>Rowerzysta na przejeździe dla rowerzystów ma pierwszeństwo. Przez przejście dla pieszych prowadzi rower.</li></ul>
<h3>Tramwaj</h3>
<ul><li>Przy przystanku tramwajowym <b>bez wysepki</b> przepuszczasz pieszych idących do tramwaju i od niego.</li></ul>
<h3>Przejazd kolejowy</h3>
<ul><li>[[A-9]] z zaporami, [[A-10]] bez zapór, [[G-1a]] słupki (3, 2, 1 kreska), tuż przed przejazdem [[G-3]] – pociąg ma pierwszeństwo.</li>
<li>Nie wjeżdżasz: przy opuszczonych lub opuszczających się zaporach, przy czerwonych migających światłach, gdy za przejazdem nie ma miejsca.</li>
<li>Na przejeździe nie wyprzedzasz pojazdów silnikowych, nie zatrzymujesz się (także 10 m przed i za).</li>
<li>Auto utknęło na przejeździe? Ludzie z auta i z dala od torów, potem usuń pojazd albo ostrzegaj maszynistę.</li></ul>` },

{ id: 'drogi', tytul: 'Autostrady, światła, pogoda', html: `
<h3>Autostrada i droga ekspresowa</h3>
<ul><li>Tylko pojazdy, które mogą jechać co najmniej 40 km/h.</li>
<li>Jedziesz prawym pasem, lewe służą do wyprzedzania.</li>
<li>Pas rozbiegowy: rozpędź się i ustąp jadącym autostradą. Hamuj dopiero na pasie zjazdowym.</li>
<li>Zakaz zawracania, cofania, zatrzymywania poza wyznaczonymi miejscami. Pas awaryjny tylko na awarię.</li></ul>
<h3>Światła</h3>
<ul><li>Mijania – <b>całą dobę</b>. W dzień przy dobrej widoczności mogą je zastąpić światła do jazdy dziennej.</li>
<li>Drogowe – gdy nikogo nie oślepiasz; przełączasz na mijania przed pojazdem z przeciwka i jadącym przed Tobą.</li>
<li>Tylne przeciwmgłowe – tylko przy widoczności <b>poniżej 50 m</b>.</li>
<li>Oślepiają Cię światła? Zwolnij, patrz na prawą krawędź, w razie potrzeby stań.</li></ul>
<h3>Holowanie</h3>
<ul><li>Lina: 4–6 m, oznaczona chorągiewkami. Hol sztywny: do 3 m.</li>
<li>Holowany oznaczony trójkątem z tyłu (z lewej strony). Prędkość 30 / 60 km/h.</li></ul>
<h3>Zima i deszcz</h3>
<ul><li>Odśnieżone szyby, lusterka, światła i dach przed jazdą.</li>
<li>Na śliskim: większy odstęp, płynne ruchy, hamowanie wcześniej.</li></ul>` },

{ id: 'kierowca', tytul: 'Kierowca: alkohol, dokumenty, punkty', html: `
<table><tr><th>Alkohol</th><th>Krew</th><th>Wydychane powietrze</th><th>Co grozi</th></tr>
<tr><td>Stan po użyciu</td><td>0,2–0,5‰</td><td>0,1–0,25 mg/dm³</td><td>wykroczenie, zakaz prowadzenia</td></tr>
<tr><td>Stan nietrzeźwości</td><td>&gt; 0,5‰</td><td>&gt; 0,25 mg/dm³</td><td>przestępstwo</td></tr>
<tr><td>Okres próbny (od IX 2026)</td><td colspan="2">0,0 – zero tolerancji</td><td>cofnięcie uprawnień</td></tr></table>
<p>Organizm spala ok. 0,1–0,15‰ na godzinę. Kawa i prysznic nie pomagają. Narkotyki i niektóre leki działają podobnie do alkoholu.</p>
<h3>Prawo jazdy od 17 lat (od 3 marca 2026)</h3>
<ul><li>Przez pierwsze 6 miesięcy (najdłużej do 18. urodzin) jeździsz z <b>opiekunem</b> na przednim siedzeniu: ma co najmniej 25 lat, prawo jazdy B od co najmniej 5 lat, bez zakazu prowadzenia w ostatnich 5 latach, trzeźwy.</li>
<li>Do 18 lat: jazda tylko w Polsce; bez taksówki, przewozu okazjonalnego i transportu rzeczy.</li></ul>
<h3>Okres próbny (od września 2026)</h3>
<ul><li>2 lata (zdający jako 17-latek: 3 lata, najdłużej do 20. urodzin).</li>
<li>Ponad 12 punktów – obowiązkowe szkolenie; ponad 20 punktów w pierwszym roku – cofnięcie uprawnień.</li>
<li>Dwa wykroczenia przeciw bezpieczeństwu – okres próbny dłuższy o 2 lata.</li></ul>
<h3>Punkty i dokumenty</h3>
<ul><li>Doświadczony kierowca: limit 24 punktów.</li>
<li>Dowodu rejestracyjnego i polisy OC nie musisz wozić. OC musi być ważne dla każdego zarejestrowanego auta.</li>
<li>Obowiązkowe wyposażenie: <b>trójkąt i gaśnica</b>.</li>
<li>Telefon – tylko bez trzymania w ręku. Liczba osób w aucie ≤ liczba miejsc.</li></ul>` },

{ id: 'pomoc', tytul: 'Wypadek i pierwsza pomoc', html: `
<ol><li><b>Bezpieczeństwo</b>: światła awaryjne, kamizelka, trójkąt, wyłączony silnik w rozbitych autach.</li>
<li><b>Ocena</b>: czy poszkodowany reaguje? Udrożnij drogi oddechowe (odchyl głowę) i przez ok. <b>10 s</b> oceń oddech.</li>
<li><b>Wezwij pomoc – 112</b>: gdzie, co się stało, ile osób, w jakim stanie.</li>
<li><b>Pierwsza pomoc</b>.</li></ol>
<table><tr><th>Sytuacja</th><th>Co robisz</th></tr>
<tr><td>Nieprzytomny, oddycha</td><td>Pozycja boczna bezpieczna, kontrola oddechu, okrycie</td></tr>
<tr><td>Nieprzytomny, nie oddycha</td><td>RKO: <b>30 uciśnięć : 2 oddechy</b>, głębokość 5–6 cm, tempo 100–120/min; AED jak najszybciej</td></tr>
<tr><td>Silny krwotok</td><td>Bezpośredni ucisk, opatrunek uciskowy</td></tr>
<tr><td>Ciało obce w ranie</td><td>Nie wyjmujesz, stabilizujesz</td></tr>
<tr><td>Oparzenie</td><td>Chłodna woda 10–20 min, nie przekłuwasz pęcherzy</td></tr>
<tr><td>Złamanie</td><td>Unieruchomienie z dwoma sąsiednimi stawami</td></tr>
<tr><td>Wstrząs</td><td>Ułożenie, okrycie (folia NRC), kontrola</td></tr>
<tr><td>Motocyklista w kasku</td><td>Kask zdejmujesz tylko, gdy nie oddycha lub nie da się udrożnić dróg oddechowych</td></tr></table>
<p>Poszkodowanego wyciągasz z auta tylko, gdy grozi mu niebezpieczeństwo albo trzeba robić RKO. Pomoc jest obowiązkiem prawnym (jeśli nie narażasz siebie).</p>` },

{ id: 'technika', tytul: 'Technika jazdy i pojazd', html: `
<ul><li><b>ABS</b>: hamujesz mocno i trzymasz pedał; możesz jednocześnie omijać przeszkodę.</li>
<li><b>Aquaplaning</b>: noga z gazu, kierownica prosto, bez gwałtownego hamowania.</li>
<li><b>Nadsterowność</b> (ucieka tył): kontra – kierownica w stronę poślizgu. <b>Podsterowność</b> (auto jedzie prosto mimo skrętu): zdejmij gaz, zmniejsz skręt kół.</li>
<li>Hamuj przed zakrętem, nie w nim.</li>
<li>Opony: minimum <b>1,6 mm</b> bieżnika (zimą zalecane 4 mm), ciśnienie sprawdzasz na zimnych oponach.</li>
<li>Czerwona kontrolka = zatrzymaj się bezpiecznie (olej, hamulce, temperatura). Żółta = ostrzeżenie.</li></ul>
<h3>Pasy i foteliki</h3>
<ul><li>Pasy zapinają wszyscy, także z tyłu. Pas przez obojczyk i biodra.</li>
<li>Dziecko poniżej <b>150 cm</b> – fotelik. Wyjątek: co najmniej 135 cm, z tyłu, gdy fotelika nie da się zamontować.</li>
<li>Fotelik tyłem do kierunku jazdy na przednim siedzeniu – tylko przy <b>wyłączonej</b> poduszce pasażera.</li>
<li>Zagłówek: górna krawędź na wysokości czubka głowy.</li></ul>
<h3>Ładunek</h3>
<ul><li>Z tyłu wystaje najwyżej 2 m; ponad 0,5 m – czerwona chorągiewka (po zmroku czerwone światło i odblask).</li></ul>
<h3>Zmęczenie i ekojazda</h3>
<ul><li>Przerwa co ok. 2 godziny. Na senność pomaga tylko odpoczynek.</li>
<li>Ekojazda: płynność, przewidywanie, wczesna zmiana biegów, hamowanie silnikiem.</li></ul>` },
];
