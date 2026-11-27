#!/usr/bin/env python3
"""Pobiera oficjalną bazę pytań ministerstwa i importuje pytania kat. B do aplikacji.

Użycie (z folderu aplikacji):
    python3 -I pobierz_baze.py [URL_xlsx URL_multimedia_cz1 URL_multimedia_cz2]

Bez argumentów używa adresów z listopada 2026 (strona gov.pl/web/infrastruktura/prawo-jazdy).
Gdy ministerstwo opublikuje nową wersję, skopiuj nowe linki z tej strony i podaj je jako argumenty.

Co robi:
1. Pobiera arkusz xlsx i część 2 multimediów (małe pliki) do oficjalne/zrodlo/.
2. Z części 1 (ok. 9,5 GB) nie pobiera całości: czyta spis plików przez zapytania Range
   i ściąga tylko zdjęcia i filmy potrzebne do pytań kat. B (ok. 7 GB).
3. Filmy WMV od razu zamienia na MP4 (ffmpeg), bo przeglądarka nie odtwarza WMV, i usuwa WMV.
4. Uruchamia importuj.php.
Można przerwać i uruchomić ponownie – gotowe pliki są pomijane.
"""
import io, json, os, shutil, subprocess, sys, time, unicodedata, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

KAT = os.path.dirname(os.path.abspath(__file__))
URL_XLSX = 'https://www.gov.pl/attachment/a5c6c329-28a5-4274-a1a8-e2813f0a51bd'
URL_CZ1 = 'https://www.gov.pl/pliki/mi/multimedia_do_pytan.zip'
URL_CZ2 = 'https://www.gov.pl/attachment/71d22a89-4c2d-4b08-9f47-99286bb0c964'
if len(sys.argv) == 4: URL_XLSX, URL_CZ1, URL_CZ2 = sys.argv[1:]
ZRODLO, MEDIA = os.path.join(KAT, 'oficjalne', 'zrodlo'), os.path.join(KAT, 'oficjalne', 'media')
PHP = '/Applications/XAMPP/xamppfiles/bin/php' if os.path.exists('/Applications/XAMPP/xamppfiles/bin/php') else 'php'
UA = {'User-Agent': 'Mozilla/5.0'}
norm = lambda s: unicodedata.normalize('NFC', os.path.basename(s)).lower()


class Zdalny(io.RawIOBase):
    """Plik na serwerze widziany jak lokalny: każde czytanie to zapytanie HTTP Range."""
    def __init__(s, url):
        s.url, s.poz = url, 0
        s.dl = int(urllib.request.urlopen(urllib.request.Request(url, method='HEAD', headers=UA), timeout=60).headers['Content-Length'])
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.poz
    def seek(s, o, k=0):
        s.poz = o if k == 0 else s.poz + o if k == 1 else s.dl + o
        return s.poz
    def readinto(s, b):
        if s.poz >= s.dl or not len(b): return 0
        kon = min(s.dl, s.poz + len(b)) - 1
        for proba in range(8):
            try:
                d = urllib.request.urlopen(urllib.request.Request(s.url, headers={**UA, 'Range': f'bytes={s.poz}-{kon}'}), timeout=120).read()
                break
            except OSError:
                if proba == 7: raise
                time.sleep(5 * (proba + 1))  # np. zmiana sieci – spróbuj ponownie
        b[:len(d)] = d
        s.poz += len(d)
        return len(d)


def zdalny_zip(url): return zipfile.ZipFile(io.BufferedReader(Zdalny(url), buffer_size=1 << 20))


def pobierz(url, plik):
    if os.path.exists(plik): return
    subprocess.run(['curl', '-sL', '--retry', '5', '-C', '-', '-A', UA['User-Agent'], '-o', plik + '.part', url], check=True)
    os.rename(plik + '.part', plik)


def nazwa_w_zipie(i):
    n = i.filename
    if not i.flag_bits & 0x800:  # stare zipy zapisują polskie znaki w kodowaniu systemu
        try: n = n.encode('cp437').decode('utf-8')
        except UnicodeError: pass
    return n


def potrzebne_media(xlsx):
    kod = ("require $argv[1]; $w = czytajXlsx($argv[2]); $m = [];"
           "foreach (array_slice($w, 1) as $r) { $k = preg_split('/[\\s,;]+/', strtoupper($r[10] ?? ''), -1, PREG_SPLIT_NO_EMPTY);"
           " if (in_array('B', $k, true) && trim($r[7] ?? '') !== '') $m[] = trim($r[7]); } echo json_encode(array_values(array_unique($m)));")
    return json.loads(subprocess.run([PHP, '-r', kod, os.path.join(KAT, 'importuj.php'), xlsx], capture_output=True, check=True, text=True).stdout)


def gotowy(nazwa):
    baza, ext = os.path.splitext(os.path.basename(nazwa))
    return os.path.exists(os.path.join(MEDIA, baza + '.mp4' if ext.lower() == '.wmv' else os.path.basename(nazwa)))


def zapisz_plik(zrodlo, nazwa):
    """Zapisuje plik z otwartego strumienia do oficjalne/media; WMV zamienia na MP4."""
    tmp = os.path.join(MEDIA, '.tmp_' + nazwa)
    with open(tmp, 'wb') as d: shutil.copyfileobj(zrodlo, d, 1 << 20)
    baza, ext = os.path.splitext(nazwa)
    if ext.lower() == '.wmv':
        wyj = os.path.join(MEDIA, baza + '.mp4')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-f', 'mp4', wyj + '.part'], check=True)
        os.rename(wyj + '.part', wyj)
        os.remove(tmp)
    else:
        os.rename(tmp, os.path.join(MEDIA, nazwa))


def main():
    if not shutil.which('ffmpeg'): sys.exit('Potrzebny ffmpeg do zamiany filmów WMV: brew install ffmpeg')
    os.makedirs(ZRODLO, exist_ok=True); os.makedirs(MEDIA, exist_ok=True)
    xlsx, cz2 = os.path.join(ZRODLO, 'baza.xlsx'), os.path.join(ZRODLO, 'multimedia_cz2.zip')
    pobierz(URL_XLSX, xlsx); pobierz(URL_CZ2, cz2)
    chce = {norm(m) for m in potrzebne_media(xlsx)}
    print(f'Pytania kat. B potrzebują {len(chce)} plików multimediów.')

    # Część 2: mały zip, czytany lokalnie. Ma pierwszeństwo – to nowsze pliki.
    z2, z_cz2 = zipfile.ZipFile(cz2), set()
    for i in z2.infolist():
        n = os.path.basename(nazwa_w_zipie(i))
        if i.is_dir() or norm(n) not in chce: continue
        z_cz2.add(norm(n))
        if not gotowy(n):
            with z2.open(i) as s: zapisz_plik(s, n)

    # Część 1: tylko potrzebne pliki, przez zapytania Range.
    z1 = zdalny_zip(URL_CZ1)
    lista = [i for i in z1.infolist() if not i.is_dir() and norm(nazwa_w_zipie(i)) in chce and norm(nazwa_w_zipie(i)) not in z_cz2]
    do_zrobienia = [i for i in lista if not gotowy(nazwa_w_zipie(i))]
    print(f'Część 1: {len(lista)} plików, do pobrania {len(do_zrobienia)} ({sum(i.file_size for i in do_zrobienia) / 1e9:.1f} GB).')

    def jeden(i):
        with zdalny_zip(URL_CZ1).open(i) as s: zapisz_plik(s, os.path.basename(nazwa_w_zipie(i)))
        return i.file_size
    start, gotowe, bajty = time.time(), 0, 0
    with ThreadPoolExecutor(4) as ex:
        for f in [ex.submit(jeden, i) for i in do_zrobienia]:
            try: bajty += f.result(); gotowe += 1
            except Exception as e: print('BŁĄD', e)
            if gotowe % 25 == 0: print(f'{gotowe}/{len(do_zrobienia)}  {bajty / 1e9:.2f} GB  {bajty / 1e6 / max(time.time() - start, 1):.1f} MB/s', flush=True)
    brak = chce - {norm(n) for n in os.listdir(MEDIA)} - {norm(os.path.splitext(n)[0] + '.wmv') for n in os.listdir(MEDIA) if n.endswith('.mp4')}
    if brak: print('Nie znaleziono w paczkach:', len(brak), sorted(brak)[:10])
    subprocess.run([PHP, os.path.join(KAT, 'importuj.php'), xlsx], check=True)


if __name__ == '__main__':
    main()
