#!/bin/bash
# recorre la app con el control remoto (flechas, OK = DPAD_CENTER, Atrás = BACK) y guarda capturas + elemento seleccionado
set +e
mkdir -p tvout
adb install -r app.apk > tvout/install.txt 2>&1
PKG=com.nexora.animesplus
adb shell monkey -p "$PKG" -c android.intent.category.LEANBACK_LAUNCHER 1 >/dev/null 2>&1 || adb shell monkey -p "$PKG" 1
sleep 40
n=0
foc(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml 2>/dev/null | tr '>' '\n' | grep 'focused="true"' | sed -E 's/.*text="([^"]*)".*content-desc="([^"]*)".*class="([^"]*)".*/[\3] «\1» «\2»/' | tail -1 | cut -c1-140; }
app(){ adb shell dumpsys window | grep -m1 mCurrentFocus | grep -o 'com[^/ ]*' | head -1; }
kb(){ adb shell dumpsys input_method | grep -m1 -o 'mInputShown=[a-z]*'; }
shot(){ n=$((n+1)); f=$(printf "tvout/%02d-%s.png" $n "$1"); adb exec-out screencap -p > "$f"; echo "$n $1 | $(app) | $(kb) | $(foc)" | tee -a tvout/log.txt; }
k(){ for c in "$@"; do adb shell input keyevent "$c"; sleep 1.2; done; }
shot inicio
k DPAD_LEFT; shot menu
k DPAD_DOWN; shot menu-buscar
k DPAD_CENTER; sleep 2; shot buscar-sin-teclado
k DPAD_CENTER; sleep 2; shot ok-abre-teclado
adb shell input text "naru"; sleep 1; shot escribiendo
k BACK; sleep 2; shot atras-cierra-solo-teclado
k DPAD_CENTER; sleep 2; shot ok-reabre-teclado
adb shell input keyevent KEYCODE_MOVE_END; for i in 1 2 3 4; do adb shell input keyevent DEL; done
adb shell input text "one%spiece"; sleep 1; shot texto
k ENTER; sleep 10; shot resultados-sin-teclado
k DPAD_CENTER; sleep 9; shot ficha
k DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot ficha-abajo
k BACK; sleep 2; shot atras-misma-portada
k DPAD_CENTER; sleep 8; shot ficha-otra-vez
k DPAD_UP DPAD_UP DPAD_UP DPAD_UP; k DPAD_DOWN; shot ver-episodios
k DPAD_CENTER; sleep 4; shot episodios
k DPAD_DOWN DPAD_DOWN DPAD_DOWN DPAD_DOWN; shot episodio-sel
k DPAD_CENTER; sleep 5; shot ventana-idioma
k BACK; sleep 1; shot cierra-ventana
k DPAD_CENTER; sleep 5; shot ventana-otra-vez
k DPAD_DOWN DPAD_DOWN; shot boton-reproducir
k DPAD_CENTER; sleep 30; shot video
k DPAD_CENTER; sleep 1; shot ok-pausa
k DPAD_CENTER; sleep 2; shot ok-sigue
k DPAD_DOWN; shot controles
k BACK; sleep 1; shot atras-oculta-controles
k BACK; sleep 3; shot atras-sale-video
k BACK; sleep 2; shot atras-cierra-episodios
k BACK; sleep 2; shot atras-cierra-ficha
k BACK; sleep 2; shot atras-a-inicio
k BACK; sleep 2; shot atras-al-menu
k BACK; sleep 2; shot atras-sale-app
adb logcat -d -s Capacitor/Console:* > tvout/logcat.txt 2>&1
echo fin >> tvout/log.txt
