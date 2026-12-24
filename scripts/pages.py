"""Render every lecture/exam PDF in assets/pdf/{lectures,exams} to WebP page images (assets/pages/<name>/NN.webp)
+ manifest.json. Needs poppler (pdftoppm) and Pillow. Run from repo root: python3 scripts/pages.py"""
import subprocess, os, sys, json, glob
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
jobs=[]
for f in sorted(glob.glob(root+"/assets/pdf/lectures/*.pdf"))+sorted(glob.glob(root+"/assets/pdf/exams/*.pdf")):
    name=os.path.basename(f)[:-4]
    jobs.append((f,name))
def run(j):
    f,name=j
    out=f"{root}/assets/pages/{name}"; os.makedirs(out,exist_ok=True)
    tmp=f"/tmp/rast/{name}"; os.makedirs(tmp,exist_ok=True)
    subprocess.run(["pdftoppm","-r","160","-png",f,tmp+"/p"],check=True)
    n=0
    for p in sorted(os.listdir(tmp)):
        n+=1
        im=Image.open(tmp+"/"+p).convert("RGB")
        im.save(f"{out}/{n:02d}.webp","WEBP",quality=80,method=4)
    return name,n,im.size
man={}
with ThreadPoolExecutor(2) as ex:
    for name,n,size in ex.map(run,jobs):
        man[name]={"n":n,"w":size[0],"h":size[1]}; print(name,n,size,flush=True)
json.dump(man,open(root+"/assets/pages/manifest.json","w"))
