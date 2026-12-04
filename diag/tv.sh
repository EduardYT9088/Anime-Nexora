#!/bin/bash
# recorre la app con el control remoto (flechas, OK = DPAD_CENTER, Atrás = BACK) y guarda capturas
set +e
mkdir -p tvout
adb install -r app.apk > tvout/install.txt 2>&1
PKG=$(aapt dump badging app.apk 2>/dev/null | grep -o "package: name='[^']*'" | cut -d"'" -f2)
[ -z "$PKG" ] && PKG=$(adb shell pm list packages | grep -i nexora | head -1 | cut -d: -f2 | tr -d '\r')
echo "paquete $PKG" | tee -a tvout/log.txt
adb shell monkey -p "$PKG" -c android.intent.category.LEANBACK_LAUNCHER 1 >/dev/null 2>&1 || adb shell monkey -p "$PKG" 1
sleep 35
n=0
shot(){ n=$((n+1)); f=$(printf "tvout/%02d-%s.png" $n "$1"); adb exec-out screencap -p > "$f"; echo "$n $1 $(adb shell dumpsys window | grep -m1 mCurrentFocus | tr -d '\r')" >> tvout/log.txt; }
k(){ for c in "$@"; do adb shell input keyevent "$c"; sleep 0.9; done; }
shot inicio
k DPAD_LEFT; shot menu
k DPAD_DOWN; shot menu-buscar
k DPAD_CENTER; sleep 2; shot buscar
k DPAD_CENTER; sleep 2; shot ok-en-buscador-teclado
adb shell input text "one%spiece"; sleep 1; shot texto
k ENTER; sleep 9; shot resultados
k BACK; sleep 1; shot atras-teclado
k DPAD_RIGHT DPAD_DOWN; shot resultado
k DPAD_CENTER; sleep 7; shot ficha
k DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot ficha-abajo
k BACK; sleep 2; shot atras-a-resultados
k DPAD_LEFT DPAD_LEFT DPAD_LEFT DPAD_LEFT; shot menu2
k DPAD_UP; k DPAD_CENTER; sleep 3; shot inicio2
k DPAD_RIGHT DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_RIGHT DPAD_RIGHT; shot fila
k DPAD_CENTER; sleep 7; shot ficha2
k DPAD_CENTER; sleep 5; shot episodios
k DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot episodio-sel
k DPAD_CENTER; sleep 5; shot idioma
k BACK; sleep 1; shot cierra-idioma
k DPAD_CENTER; sleep 5; k DPAD_DOWN DPAD_DOWN; shot reproducir-btn
k DPAD_CENTER; sleep 25; shot video
k DPAD_CENTER; sleep 1; shot pausa
k DPAD_CENTER; sleep 2; shot sigue
k DPAD_DOWN; shot controles
k BACK; sleep 1; shot atras-oculta
k BACK; sleep 3; shot atras-sale
k BACK; sleep 2; shot atras-episodios
k BACK; sleep 2; shot atras-ficha
k BACK; sleep 2; shot atras-inicio
adb logcat -d -s Capacitor/Console:* chromium:* > tvout/logcat.txt 2>&1
echo fin >> tvout/log.txt
