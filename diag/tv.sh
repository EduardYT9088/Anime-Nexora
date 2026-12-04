#!/bin/bash
set +e
mkdir -p tvout
adb install -r app.apk > tvout/install.txt 2>&1
PKG=com.nexora.animesplus
adb shell monkey -p "$PKG" -c android.intent.category.LEANBACK_LAUNCHER 1 >/dev/null 2>&1
sleep 40
n=0
app(){ adb shell dumpsys window | grep -m1 mCurrentFocus | grep -o 'com[^/ ]*' | head -1; }
shot(){ n=$((n+1)); f=$(printf "tvout/%02d-%s.png" $n "$1"); adb exec-out screencap -p > "$f"; echo "$n $1 | $(app)" | tee -a tvout/log.txt; }
k(){ for c in "$@"; do adb shell input keyevent "$c"; sleep 1; done; }
# menú → Ajustes → OK lleva al contenido; OK cambia una opción; Atrás vuelve a Inicio
k DPAD_LEFT DPAD_UP DPAD_UP DPAD_UP DPAD_UP DPAD_UP DPAD_UP DPAD_UP DPAD_UP DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot menu-ajustes
k DPAD_CENTER; sleep 2; shot ajustes-contenido
k DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot ajustes-fila
k DPAD_CENTER; sleep 1; shot ajustes-ok-cambia
k DPAD_CENTER; sleep 1
k BACK; sleep 2; shot atras-a-inicio
# Inicio: ← menú → Anime (Explorar) → portada → Atrás misma portada
k DPAD_LEFT DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot menu-anime
k DPAD_CENTER; sleep 6; shot explorar
k DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_RIGHT DPAD_RIGHT; shot explorar-portada
k DPAD_CENTER; sleep 7; shot ficha
k BACK; sleep 2; shot atras-misma-portada
# reproducir: ficha → Ver episodio 1 (botón) → video
k DPAD_CENTER; sleep 7; k DPAD_DOWN; shot boton-ver
k DPAD_CENTER; sleep 6; shot idioma-o-video
k DPAD_CENTER; sleep 30; shot video
adb shell input keyevent DPAD_DOWN; sleep 0.6; adb shell input keyevent BACK; sleep 1.5; shot atras-con-controles-oculta
k BACK; sleep 3; shot atras-sale-video
adb logcat -d -s Capacitor/Console:* > tvout/logcat.txt 2>&1
echo fin >> tvout/log.txt
