from pathlib import Path
import re
src = Path(__file__).resolve().parents[1] / 'source/g165.cpp'
s = src.read_text()
checks = {
    'pause route requires a seated client and active gameplay': 'if(sl>=0&&hbnfGSt==3){ if(has)hbnfGamePause.set(requested);else hbnfGamePause.toggle();' in s,
    'pause state is visible in cart status JSON': r'\"z\":%u' in s,
    'paused game does not step and renders a pause marker': 'if(st==3&&paused){ if(dirty)g->input(in); g->render(f);' in s and 'else if(!stopped&&(st==3||st==4))' in s,
    'pause refreshes idle deadline and resets frame delta': 'if(paused&&st==3){hbnfGameLastInputMs=now;hbnfGameLastStepMs=now;since=0;}' in s,
    'game input changes are ignored while paused': 'if(!hbnfGamePause.paused()){\n      if(d){ bool ok=true;' in s,
    'Home exit operation remains present': 'o=="stop"||o=="exit"' in s,
}
for name, ok in checks.items(): print(('PASS' if ok else 'FAIL'), name)
raise SystemExit(0 if all(checks.values()) else 1)
