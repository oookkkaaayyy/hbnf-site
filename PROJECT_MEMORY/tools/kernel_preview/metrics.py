import subprocess,numpy as np,time
names="CK3 BigCal ParamWater Blobs5 PolarWaves Zoom2 CK4 CK6 Water Blobs4 CK5 Spiralus2 HotBlob Cal3 Waves ChasingSp RotBlob CenterField DistExp Lava1 Cal2 Yves Scale1 Zoom CK Blobs3 SM5 Exp10".split()
N=90
for k in range(28):
    t=time.time();d=subprocess.run(["./h",str(k),str(N)],capture_output=True).stdout;dt=(time.time()-t)/N*1000
    a=np.frombuffer(d,np.uint8).reshape(N,16,32,3).astype(float)
    luma=(a*[.3,.59,.11]).sum(-1)
    mean=luma.mean();cov=(luma>20).mean();sat=(a.max(-1)>=250).mean()
    mot=np.abs(np.diff(luma,axis=0)).mean()
    dark=(luma<8).mean(); p99=np.percentile(luma,99)
    print(f"{k:2d} {names[k]:12s} mean{mean:6.1f} cov{cov:5.2f} clip{sat:5.2f} dark{dark:5.2f} p99{p99:6.1f} motion{mot:5.2f} hostms{dt:5.2f}")
