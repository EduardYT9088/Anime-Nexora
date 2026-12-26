P=com.nexora.animesplus
vc(){ adb shell dumpsys package $P | grep -m1 -o 'versionCode=[0-9]*'; }
adb root; sleep 4; adb wait-for-device
adb install vieja.apk | tail -1
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow
adb shell svc wifi disable; adb shell svc data disable
D=/data/data/$P; U=$(adb shell stat -c %u $D)
adb shell mkdir -p $D/files $D/shared_prefs
adb push new.apk $D/files/arreglo.apk >/dev/null
echo '<?xml version="1.0" encoding="utf-8" standalone="yes" ?><map><string name="ver">9.9.9</string><string name="ready">9.9.9</string><int name="wait" value="15" /></map>' > p.xml
adb push p.xml $D/shared_prefs/nexora_upd.xml >/dev/null
adb shell chown -R $U:$U $D/files $D/shared_prefs; adb shell restorecon -R $D
echo "== antes $(vc)"
adb logcat -c
adb shell "am start -n $P/.MainActivity; sleep 1.5; input keyevent HOME"
for i in $(seq 1 12); do sleep 8; v=$(vc); [ "$v" != "versionCode=938" ] && break; done
echo "== despues $(vc)"
adb shell cat $D/shared_prefs/nexora_upd.xml | grep -E "fail|why" | sed 's/^/== pref /'
adb logcat -d | grep -E "nexora_upd|PackageInstaller|WM-Worker|Fatal signal" | head -8 | cut -c1-200 | sed 's/^/== log /'
