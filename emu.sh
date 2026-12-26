P=com.nexora.animesplus
adb root; sleep 4; adb wait-for-device
adb shell "echo '_ --disable-gpu --disable-gpu-compositing --disable-gpu-rasterization' > /data/local/tmp/webview-command-line"; adb shell wm size 480x800; adb shell wm density 160
vc(){ adb shell dumpsys package $P | grep -m1 -o 'versionCode=[0-9]*'; }
con(){ adb forward --remove-all; S=$(adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_[0-9]*" | head -1); adb forward tcp:9333 localabstract:$S >/dev/null; }
adb install vieja.apk | tail -1
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow
echo "== antes $(vc)"
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 25
echo "== vivo $(adb shell pidof $P) $(adb shell getprop ro.build.type)"; adb shell cat /proc/net/unix | grep -i devtools | sed "s/^/== sock /"; adb logcat -d | grep -E "FATAL|AndroidRuntime|DevTools" | head -8 | sed "s/^/== log /"; con; node cdp.mjs start "$U" "$SHA"; sleep 25; node cdp.mjs info
echo "== con la app abierta $(vc)"
adb shell input keyevent HOME; sleep 5; echo "== recien cerrada $(vc)"
for i in $(seq 1 14); do sleep 10; v=$(vc); [ "$v" != "$OLD" ] && [ $i -gt 2 ] && break; done
echo "== despues $(vc)"; adb shell dumpsys activity activities | grep -m1 -i "topResumedActivity" | sed 's/^/== pantalla /'
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 20; con; node cdp.mjs info
