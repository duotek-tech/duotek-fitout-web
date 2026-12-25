import json, sys, os, urllib.request as r, concurrent.futures as cf
UA={"User-Agent":"asset-fetch/1.0"}
def j(u): return json.load(r.urlopen(r.Request(u,headers=UA),timeout=40))
def save(u,p):
    if os.path.exists(p): return 0
    os.makedirs(os.path.dirname(p),exist_ok=True); b=r.urlopen(r.Request(u,headers=UA),timeout=120).read(); open(p,"wb").write(b); return len(b)
jobs=[]
for a in sys.argv[1:]:
    kind,name,res=a.split(":"); f=j("https://api.polyhaven.com/files/"+name)
    if kind=="m":
        fmt="gltf" if "gltf" in f else "blend"; g=f[fmt].get(res) or f[fmt]["1k"]; g=g[fmt]; jobs.append((g["url"],f"models/{name}/{name}.{fmt}"))
        jobs+=[(v["url"],f"models/{name}/{k}") for k,v in g.get("include",{}).items()]
    elif kind=="t":
        for key,out in (("Diffuse","col"),("nor_gl","nor"),("Rough","rough")):
            if key in f and res in f[key]: jobs.append((f[key][res]["jpg"]["url"],f"tex/{name}_{out}.jpg"))
    else: jobs.append((f["hdri"][res]["hdr"]["url"],f"hdri/{name}.hdr"))
with cf.ThreadPoolExecutor(8) as e: print(len(jobs),"files",round(sum(e.map(lambda x:save(*x),jobs))/1e6,1),"MB")
