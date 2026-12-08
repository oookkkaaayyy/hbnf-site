#!/usr/bin/env python3
"""Compile the exact replacement renderer with the production Frame/Px contract."""
import importlib.util, subprocess, tempfile
from pathlib import Path
p = Path(__file__).with_name('apply_putt_wind.py')
spec = importlib.util.spec_from_file_location('wind', p)
wind = importlib.util.module_from_spec(spec); spec.loader.exec_module(wind)
assert wind.patch('before\n'+wind.OLD+'\nafter') == 'before\n'+wind.NEW+'\nafter'
for wrong in ('', wind.OLD+wind.OLD, wind.NEW):
    try: wind.patch(wrong)
    except ValueError: pass
    else: raise AssertionError('unexpected source was accepted')
code = r'''#include <cassert>
#include <stdint.h>
#include <string.h>
#include <stdio.h>
constexpr uint8_t GW=32, GH=16;
struct Px { uint8_t r,g,b; };
struct Frame { Px p[GH][GW]; void clear(){ memset(p,0,sizeof(p)); } void set(int x,int y,Px c){ assert(x>=0&&x<GW&&y>=0&&y<GH);p[y][x]=c; } };
void render(Frame& f,int wind_){
'''+wind.NEW+r'''
}
int main(){
  for(int w=-4;w<=4;w++){
    Frame f; f.clear(); render(f,w);
    int count=0;for(int y=0;y<GH;y++)for(int x=0;x<GW;x++)if(f.p[y][x].r){count++;assert(y<=2);}
    if(!w){assert(count==0);continue;}
    int s=w>0?1:-1,h=1+2*w*s,tip=16+s*h,tail=16-s*h;
    assert(count==2*h+5); assert(f.p[1][tip].r&&f.p[1][tail].r);
    for(int x=0;x<GW;x++){
      bool shaft=(x>=16-h&&x<=16+h),head=(x==tip-s||x==tip-2*s);
      assert(bool(f.p[1][x].r)==shaft);assert(bool(f.p[0][x].r)==head);assert(bool(f.p[2][x].r)==head);
    }
  }
  puts("PASS 9 signed wind states; full arrow, bounds, strength and calm");
}
'''
with tempfile.TemporaryDirectory() as d:
    cpp=Path(d)/'wind.cpp'; exe=Path(d)/'wind'; cpp.write_text(code)
    subprocess.run(['c++','-std=c++11','-Wall','-Wextra','-Werror',str(cpp),'-o',str(exe)],check=True)
    subprocess.run([str(exe)],check=True)
print('PASS exact patch and rejection of three mismatched sources')
