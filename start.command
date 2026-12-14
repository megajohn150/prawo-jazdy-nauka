#!/bin/bash
# Dwuklik: uruchamia aplikację tylko dla tego Maca. Zamknięcie okna ją wyłącza.
cd "$(dirname "$0")" || exit 1
PHP=/Applications/XAMPP/xamppfiles/bin/php
[ -x "$PHP" ] || PHP=php
(sleep 1; open http://127.0.0.1:8005/) &
exec "$PHP" -S 127.0.0.1:8005 router.php
