<div align="center">

# Teoria kat. B

### Lokalna aplikacja do nauki do egzaminu teoretycznego na prawo jazdy kategorii B

<p>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css&logoColor=white" alt="CSS">
  <img src="https://img.shields.io/badge/SVG-FFB13B?style=for-the-badge&logo=svg&logoColor=black" alt="SVG">
  <img src="https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
</p>
<p>
  <img src="https://img.shields.io/badge/platforma-macOS-000000?style=for-the-badge&logo=apple&logoColor=white" alt="Platforma: macOS">
  <img src="https://img.shields.io/badge/dzia%C5%82a-offline-555555?style=for-the-badge" alt="Działa offline">
  <img src="https://img.shields.io/badge/baza_danych-brak-555555?style=for-the-badge" alt="Bez bazy danych">
  <img src="https://img.shields.io/badge/framework-brak-555555?style=for-the-badge" alt="Bez frameworka">
</p>

> Pytanie, odpowiedź, wyjaśnienie. Potem egzamin próbny na prawdziwym czasie.

<img src="zrzuty/start.png" alt="Strona startowa aplikacji Teoria kat. B" width="820">

</div>

---

## O projekcie

Darmowa, lokalna aplikacja do nauki do **egzaminu teoretycznego na prawo jazdy kategorii B**
(Polska, także dla 17-latków). Działa offline na Macu, bez kont i bez reklam.

Uczysz się na własnym banku pytań z wyjaśnieniami, a gdy chcesz ćwiczyć na prawdziwych
pytaniach z WORD, jeden skrypt pobiera i importuje oficjalną bazę ministerstwa.

## Co jest w środku

| Część | Zawartość |
|---|---|
| **Nauka** | 352 własne pytania w 10 działach, każde z wyjaśnieniem. Po imporcie główną pulą jest baza oficjalna. Serie po 10 pytań: błędy, zaległe powtórki (po 1, 3, 7 i 21 dniach), nowe; pytanie jest opanowane po 2 dobrych z rzędu. Trudne pytania oznaczysz gwiazdką i przećwiczysz osobno |
| **Skrzyżowania** | sytuacje drogowe rysowane z góry (pierwszeństwo, tramwaj, rondo, światła, piesi) |
| **Egzamin próbny** | 32 pytania jak w WORD: 20 TAK/NIE i 12 A/B/C, 20 s + 15 s / 50 s na pytanie, 25 minut, 74 pkt, próg 68, bez powrotu do pytań |
| **Przepisy** | 11 krótkich lekcji: liczby, tabele (prędkości, alkohol, odległości), pułapki, pierwsza pomoc, nowe przepisy 2026 |
| **Znaki** | atlas 94 znaków i sygnałów w SVG z opisami i wyszukiwarką oraz quiz ze wszystkich znaków albo z jednej grupy |
| **Gotowość** | data egzaminu z odliczaniem, pokrycie bazy i ostatnie egzaminy na stronie startowej |
| **Wyniki** | historia egzaminów z wykresem, przegląd każdej odpowiedzi z filtrem błędnych, skuteczność w działach; kopia postępu, jej wczytanie i reset |
| **Baza oficjalna** | importer prawdziwej bazy pytań ministerstwa (xlsx + zdjęcia i filmy) |

Postęp zapisuje się w `dane/postep.json`, a gdy serwer nie odpowiada, w pamięci przeglądarki.

<table>
  <tr>
    <td width="33%"><img src="zrzuty/lekcja.png" alt="Lekcja o pierwszeństwie"></td>
    <td width="33%"><img src="zrzuty/znaki.png" alt="Atlas znaków drogowych"></td>
    <td width="33%"><img src="zrzuty/egzamin.png" alt="Ekran startowy egzaminu próbnego"></td>
  </tr>
  <tr>
    <td align="center">Lekcja ze znakami w tekście</td>
    <td align="center">Atlas 94 znaków</td>
    <td align="center">Egzamin próbny</td>
  </tr>
</table>

## Uruchomienie

Wystarczy PHP. Aplikacja używa PHP z XAMPP (`/Applications/XAMPP/xamppfiles/bin/php`), a jeśli go nie ma, systemowego `php`. Baza danych nie jest potrzebna.

1. Kliknij dwukrotnie `start.command`.
2. Strona otworzy się pod adresem http://127.0.0.1:8005. Zamknięcie okna terminala wyłącza serwer.

Port 8005 nie koliduje z trenerem INF.03, który działa na porcie 8003.

### Na serwerze w sieci

Żeby wchodzić z kilku urządzeń przez link, uruchom na serwerze `PJ_HOSTY=serwer.local:8005,192.168.1.20:8005 php -S 0.0.0.0:8005 router.php` i wpisz w `PJ_HOSTY` każdy adres, pod którym otwierasz stronę (z portem). Inne adresy dostają 403. Postęp zapisuje się wtedy na serwerze, wspólny dla wszystkich urządzeń.

## Prawdziwe pytania z WORD

Ministerstwo Infrastruktury publikuje bazę pytań egzaminacyjnych na https://www.gov.pl/web/infrastruktura/prawo-jazdy: arkusz `.xlsx` oraz „Multimedia do pytań” w dwóch częściach (część 1 to ok. 9,5 GB). Repozytorium nie zawiera tej bazy, każdy pobiera ją u siebie. Wszystko robi jedno polecenie, uruchomione w folderze projektu:

```bash
python3 -I pobierz_baze.py
```

Skrypt:

1. pobiera arkusz i małą część 2 multimediów do `oficjalne/zrodlo/`,
2. z części 1 **nie pobiera całego archiwum**: czyta jego spis przez zapytania HTTP Range i ściąga tylko zdjęcia i filmy potrzebne do pytań kat. B (ok. 7 GB),
3. filmy WMV od razu zamienia na MP4 (potrzebny `ffmpeg`: `brew install ffmpeg`), bo przeglądarka nie odtwarza WMV,
4. uruchamia `importuj.php`, który zapisuje pytania do `oficjalne/pytania.js`.

Można go przerwać (zamknięcie laptopa, zmiana sieci) i uruchomić ponownie, a gotowe pliki są pomijane. Gdy ministerstwo opublikuje nową bazę, skopiuj nowe linki ze strony i podaj je jako argumenty: `python3 -I pobierz_baze.py URL_xlsx URL_czesc1 URL_czesc2`.

Sam import (gdy masz już pliki): `/Applications/XAMPP/xamppfiles/bin/php importuj.php oficjalne/zrodlo/baza.xlsx [folder_z_multimediami] [--konwertuj]`. Importer szuka kolumn po nazwach, bierze tylko kategorię B i pomija wiersze, których nie rozumie.

Po imporcie odśwież stronę. W egzaminie możesz wybrać pytania oficjalne, własne albo oba zestawy.

## Testy

<img src="https://img.shields.io/badge/pyta%C5%84-352-5FA04E?style=flat-square" alt="Pytań: 352"> <img src="https://img.shields.io/badge/znak%C3%B3w-94-5FA04E?style=flat-square" alt="Znaków: 94"> <img src="https://img.shields.io/badge/lekcji-11-5FA04E?style=flat-square" alt="Lekcji: 11">

```bash
./testy/test.sh
```

Skrypt sprawdza:

- poprawność całego banku pytań (odpowiedzi, punkty, wyjaśnienia, istniejące znaki i sceny),
- czy pytań każdej wagi starczy na egzamin,
- powtórki i przypisywanie działów,
- znaki i lekcje,
- składnię JS i PHP,
- importer na sztucznym pliku xlsx, łącznie z konwersją WMV, jeśli jest `ffmpeg`.

## Struktura

```
index.html                     strona (punkt wejścia)
start.command                  uruchomienie serwera dwuklikiem
router.php                     fragmenty filmów (Range) dla Safari; reszta jak w zwykłym php -S
api.php                        zapis postępu do dane/postep.json
css/styl.css                   wygląd
js/app.js                      nauka, egzamin, lekcje, znaki, wyniki
js/logika.js                   powtórki i działy bazy oficjalnej
dane/znaki.js                  znaki drogowe rysowane w SVG
dane/sceny.js                  rysunki skrzyżowań
dane/pytania1.js, pytania2.js  własny bank pytań z wyjaśnieniami
dane/lekcje.js                 przepisy w pigułce
pobierz_baze.py                pobranie bazy i multimediów kat. B z gov.pl + konwersja filmów
importuj.php                   import oficjalnej bazy ministerstwa (xlsx → oficjalne/pytania.js)
oficjalne/                     zaimportowane pytania i multimedia (tworzy się samo, nie trafia do repo)
testy/                         test.sh, test_logiki.js i test_importu.php
zrzuty/                        zrzuty ekranu do tego pliku
```

## Dopisywanie pytań

Pytania są w `dane/pytania1.js` i `dane/pytania2.js`:

- `T(punkty, 'pytanie?', true/false, 'wyjaśnienie', { z: 'A-7' })`: pytanie TAK/NIE, opcjonalnie ze znakiem,
- `A(punkty, 'pytanie:', ['poprawna', 'zła', 'zła'], 'wyjaśnienie')`: pytanie ABC. Poprawna odpowiedź jest zawsze pierwsza, a aplikacja losuje kolejność.

Nowe pytania dopisuj **na końcu** listy działu. Identyfikator to numer na liście, więc wstawienie pytania w środek pomieszałoby zapisany postęp.

## Bezpieczeństwo

<img src="https://img.shields.io/badge/serwer-tylko_127.0.0.1-555555?style=flat-square" alt="Serwer tylko na 127.0.0.1">

- Serwer słucha tylko na `127.0.0.1:8005` i sprawdza nagłówek `Host`. Na serwerze w sieci dozwolone adresy podajesz w `PJ_HOSTY`; wystawiaj go tylko w domowej sieci lub w VPN, nigdy publicznie.
- Zapis postępu wymaga nagłówka `X-PJ`, którego obca strona w przeglądarce nie może wysłać.
- `importuj.php` i `testy/test_importu.php` działają tylko z terminala; wywołane przez przeglądarkę zwracają 404.
- Pliki z archiwum ministerstwa są zapisywane tylko pod samą nazwą, więc nic nie trafi poza folder `oficjalne/media`.

## Znane ograniczenia

- **Własne pytania nie pochodzą z bazy ministerstwa.** Wygenerowała je AI na podstawie przepisów i nikt ich nie zweryfikował. Kilka reguł zostało sprawdzonych w źródłach internetowych (m.in. B-21/B-23, art. 49, nowe przepisy 2026). Jeśli coś wygląda na błąd, popraw to w pliku z pytaniami.
- **Przepisy z 2026 r.** (prawo jazdy od 17 lat, okres próbny od września 2026) opisano według stanu z listopada 2026. Mogą się jeszcze zmienić. Planowana jest też reforma egzaminu (mniej pytań).
- **Znaki mają uproszczone piktogramy.** Kształty i kolory są prawdziwe, ale rysunki w środku są schematyczne.
- **Działy bazy oficjalnej są zgadywane po treści pytania** (reguły w `js/logika.js`), bo ministerstwo ich nie podaje. Część przypisań jest błędna, a pytania nierozpoznane trafiają do „Sytuacji na drodze”.
- **Pytania oficjalne nie mają wyjaśnień**: w nauce widzisz tylko poprawną odpowiedź. Wyjaśnienia mają własne pytania i lekcje.
- **Na prawdziwym egzaminie** w części podstawowej prawie każde pytanie ma zdjęcie lub film. Bez importu bazy oficjalnej ćwiczysz wiedzę, ale nie „czytanie” zdjęć z WORD.
