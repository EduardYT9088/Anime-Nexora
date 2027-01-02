P=com.nexora.animesplus
adb root; sleep 4; adb wait-for-device; adb install new.apk | tail -1
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 28
S=$(adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_[0-9]*" | head -1); adb forward tcp:9333 localabstract:$S
node play.mjs android 9333; echo "== android caidas $(adb logcat -d | grep -cE 'FATAL EXCEPTION|Fatal signal')"
