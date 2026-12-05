#!/bin/bash
# Installs the watcher as a LaunchAgent (restarts after a reboot or crash; removes itself when finished).
G="$HOME/local-roots/work/gamebridge"; PL="$HOME/Library/LaunchAgents/com.hbnf.gamebridge.plist"
pkill -f "gamebridge/gb_watch.sh" 2>/dev/null; launchctl bootout "gui/$(id -u)/com.hbnf.gamebridge" >/dev/null 2>&1
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PL" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>com.hbnf.gamebridge</string>
<key>ProgramArguments</key><array><string>/bin/bash</string><string>$G/gb_watch.sh</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
<key>ThrottleInterval</key><integer>30</integer>
</dict></plist>
P
launchctl bootstrap "gui/$(id -u)" "$PL" && echo INSTALLED
