# g74: apply on the Mac build tree: python3 audio_reactive_g74.patch.py  (backs up to .pre_g74)
# Adds a per-bin high-frequency tilt in AudioReactive postProcessFFTResults. Pair with cart cfg: AGC 0, gain 64, squelch 0, FFTScalingMode 0.
import os,shutil
f=os.path.expanduser('~/g28_build/W/usermods/audioreactive/audio_reactive.cpp')
if not os.path.exists(f+'.pre_g74'): shutil.copy(f,f+'.pre_g74')
s=open(f).read()
if 'hbnfTilt' in s: raise SystemExit('already')
a='static float fftResultPink[NUM_GEQ_CHANNELS]'
s=s.replace(a,'static const float hbnfTilt[NUM_GEQ_CHANNELS] = { 1.0f,1.0f,1.0f,1.0f,1.4f,1.8f,3.0f,4.5f,6.0f,14.0f,24.0f,30.0f,40.0f,32.0f,32.0f,32.0f };\n'+a,1)
b='        if(fftCalc[i] < 0) fftCalc[i] = 0;\n      }'
s=s.replace(b,'        fftCalc[i] *= hbnfTilt[i];\n        if(fftCalc[i] < 0) fftCalc[i] = 0;\n      }',1)
open(f,'w').write(s)
