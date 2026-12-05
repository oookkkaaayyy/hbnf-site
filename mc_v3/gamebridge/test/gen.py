# Random controller scenarios for every game, shared by the JS and C++ harnesses.
# Line: t dt sl gs s g n l pid x y b0..b16
import random,sys
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
GAMES=[1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19,20,21]
out=[]
for g in GAMES:
  for run in range(6):
    t=1000.0+random.random()*50; pid=run; n=random.choice([1,2]); sl=random.choice([0,1]); gs=sl
    hold=None
    for f in range(900):
      dt=random.choice([1/60,1/60,1/30,0.05,0.002]); t+=dt*1000
      if hold is None or random.random()<0.08:
        mode=random.random()
        b=[0]*17
        if mode<0.25: x=y=0.0
        elif mode<0.5: x=random.choice([-1,0,1]);y=random.choice([-1,0,1])
        elif mode<0.75: x=round(random.uniform(-1,1),3);y=round(random.uniform(-1,1),3)
        else:
          x=round(random.uniform(-1,1),3) if random.random()<.5 else 0.0;y=0.0
        for i in random.sample(range(17),random.choice([0,0,1,1,2,3])): b[i]=1
        hold=(x,y,b)
      x,y,b=hold
      if abs(x)<0.3: x=0.0
      if abs(y)<0.3: y=0.0
      s=3 if random.random()>0.02 else random.choice([2,4])
      l=random.choice([1,2])
      if random.random()<0.01: pid+=10
      out.append(f"{t:.3f} {dt:.6f} {sl} {gs} {s} {g} {n} {l} {pid} {x} {y} "+" ".join(map(str,b)))
print("\n".join(out))
