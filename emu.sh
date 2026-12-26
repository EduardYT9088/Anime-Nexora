P=com.nexora.animesplus
adb root; sleep 4; adb wait-for-device
t(){ adb uninstall $P >/dev/null 2>&1; adb install $1 | tail -1; adb logcat -c; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 25; echo "== $2 vivo=[$(adb shell pidof $P)] caidas=$(adb logcat -d | grep -c 'Fatal signal')"; adb logcat -d | grep -E "Fatal signal|Abort message|signal [0-9]+ \(|#0[0-6] pc" | head -11 | cut -c1-230 | sed "s/^/== $2 /"; }
t of106.apk "1.0.6"
t new.apk "1.0.7"
adb shell "echo '_ --disable-gpu --disable-gpu-compositing --disable-gpu-rasterization' > /data/local/tmp/webview-command-line"
t of106.apk "1.0.6-singpu"
