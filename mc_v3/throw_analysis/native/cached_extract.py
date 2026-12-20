"""Offline full-frame extraction using the verified local artifact cache."""
import argparse, hashlib, importlib.util, json, math, os, shutil, subprocess, tempfile
from pathlib import Path

def extract(video, executable, cache_module, root, revision):
    spec = importlib.util.spec_from_file_location("artifact_cache", cache_module)
    cache = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cache)
    source = cache.digest(video)
    config = {"schema": "hbnf-vision-pose-v1", "stride": 1,
              "binarySHA256": cache.digest(executable), "osBuild": subprocess.check_output(["sw_vers", "-buildVersion"], text=True).strip()}
    def validate(p):
        j = json.loads(p.read_text())
        assert j["sourceSHA256"] == source and j["schema"] == config["schema"]
        frames = j["frames"]
        assert frames and all(f["frameIndex"] == i and math.isfinite(f["t"]) for i,f in enumerate(frames))
        assert all(a["t"] < b["t"] for a,b in zip(frames,frames[1:]))
        return len(frames)
    def produce(f):
        with tempfile.TemporaryDirectory(dir=root) as tmp:
            dest = Path(tmp)/"pose.json"
            subprocess.run([str(executable),"--consent-local-review",str(video),str(dest),"1"],check=True,timeout=600)
            validate(dest)
            if cache.digest(video) != source: raise RuntimeError("source changed")
            with dest.open("rb") as src: shutil.copyfileobj(src,f)
    root.mkdir(parents=True,exist_ok=True)
    p,hit = cache.cached(root,source,revision,config,produce)
    count = validate(p)
    if cache.digest(video) != source: raise RuntimeError("source changed")
    return {"path":str(p),"cacheHit":hit,"sourceSHA256":source,"sha256":cache.digest(p),"frames":count,"config":config}

if __name__ == "__main__":
    a=argparse.ArgumentParser()
    a.add_argument("--consent-local-review",action="store_true",required=True)
    for name in ("video","executable","cache-module","root"): a.add_argument("--"+name,type=Path,required=True)
    a.add_argument("--revision",required=True)
    x=a.parse_args()
    print(json.dumps(extract(x.video.resolve(),x.executable.resolve(),x.cache_module.resolve(),x.root.resolve(),x.revision)))
