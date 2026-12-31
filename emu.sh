P=com.nexora.animesplus; N=$1
ap(){ adb logcat -c; adb shell monkey -p $P -c $C 1 >/dev/null 2>&1; sleep $1; echo "== $N $2 abierta=[$(adb shell pidof $P | tr -d '\r')] caidas=$(adb logcat -d | grep -cE 'FATAL EXCEPTION|Fatal signal')"; adb logcat -d | grep -E "FATAL EXCEPTION|Fatal signal|Chromium.*Uncaught|Capacitor/Console.*Uncaught" -A2 | head -5 | cut -c1-200 | sed "s/^/== $N log /"; }
C=android.intent.category.LAUNCHER; [ "$N" = tv ] && C=android.intent.category.LEANBACK_LAUNCHER
echo "== $N android $(adb shell getprop ro.build.version.release) abi $(adb shell getprop ro.product.cpu.abi)"
echo "== $N 1.0.6 $(adb install vieja.apk | tail -1)"
if [ "$N" = a8-32bits ]; then ap 45 oficial106; adb exec-out screencap -p > shot-$N-0.png; adb shell dumpsys package com.google.android.webview com.android.chrome | grep versionName | sed "s/^/== $N webview /"; adb logcat -d | grep -iE "chromium|Capacitor/Console" | grep -iE "error|unexpected" | head -4 | cut -c1-220 | sed "s/^/== $N js /"; fi
echo "== $N encima $(adb install -r new.apk | tail -1) $(adb shell dumpsys package $P | grep -m1 -o 'versionName=[0-9.]*')"
adb shell pm grant $P android.permission.POST_NOTIFICATIONS 2>/dev/null
ap 40 inicio
adb exec-out screencap -p > shot-$N.png
adb shell input keyevent BACK; sleep 5; adb exec-out screencap -p > shot-$N-2.png
echo "== $N fin abierta=[$(adb shell pidof $P | tr -d '\r')]"
