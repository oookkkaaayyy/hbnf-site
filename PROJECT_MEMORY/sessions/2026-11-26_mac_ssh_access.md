# 2026-11-26 Native Mac command access for Claude

Owner instruction (nonnegotiable): every Claude session must be able to run commands on his Mac with no pasting by him.

Facts: the Claude shell (device_bash) is a Linux sandbox, not macOS. Terminal and Hammerspoon are click-only in computer use. macOS Remote Login is on (andrew@192.168.77.180, full disk access for remote users).

Setup: ed25519 key in the local-roots folder at work/opal_patch/keys/mac_id (git-ignored; never commit). Its public key was appended once to ~/.ssh/authorized_keys by the owner.

Use from any session with the local-roots folder connected:
  $HOME/mnt/local-roots/work/opal_patch/keys/mac.sh 'command'
It retries on the sandbox network's occasional connect timeouts and adds /opt/homebrew/bin to PATH.

Also installed on the Mac: BlackHole 2ch (Multi-Output Device with Charge6B). Tempo ground-truth recorder: work/tempo_truth/{truth.py,run.sh}.
