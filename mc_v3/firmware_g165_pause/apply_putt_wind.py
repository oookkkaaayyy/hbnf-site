#!/usr/bin/env python3
"""Patch only the g165 scratch game header, retaining the g164 rollback source."""
import sys
from pathlib import Path
OLD = '''    // wind: an arrow along the top, longer when stronger
    if(wind_){ const int s=wind_>0?1:-1,L=wind_*s*2+1; const int x0=16-s*(L/2); for(int i=0;i<L;i++) f.set(x0+s*i,0,{150,220,255}); f.set(x0+s*(L-2),1,{150,220,255}); }'''
NEW = '''    // Wind: full three-row arrow, entirely inside the 32x16 display.
    // Shaft length 7/11/15/19 pixels encodes strength; calm remains blank.
    if(wind_){ const int s=wind_>0?1:-1, strength=wind_*s;
      const int half=1+2*strength, tail=16-s*half, tip=16+s*half;
      const Px windColor={150,220,255};
      for(int i=0;i<=2*half;i++) f.set(tail+s*i,1,windColor);
      f.set(tip-s,0,windColor); f.set(tip-s,2,windColor);
      f.set(tip-2*s,0,windColor); f.set(tip-2*s,2,windColor);
    }'''

def patch(text):
    if text.count(OLD) != 1 or NEW in text:
        raise ValueError('Unexpected wind source; refusing to patch')
    return text.replace(OLD, NEW, 1)

if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: apply_putt_wind.py <scratch hbnf_games.h>')
    p = Path(sys.argv[1])
    p.write_text(patch(p.read_text()))
