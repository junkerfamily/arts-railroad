# Straightens the real building fronts out of the photos so they can go on the 3D models.
# coords are in a 750x1000 frame of each photo; output -> tex/*.jpg + tex/shapes.json
import json, subprocess
from concurrent.futures import ThreadPoolExecutor
def solve(A,b):
    n=len(b); M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i])); M[i],M[p]=M[p],M[i]
        for r in range(n):
            if r!=i:
                f=M[r][i]/M[i][i]; M[r]=[a-f*c for a,c in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
def homog(src,dst):
    A=[];b=[]
    for (x,y),(u,v) in zip(src,dst):
        A+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; b+=[u,v]
    return solve(A,b)
def ap(h,p):
    x,y=p; w=h[6]*x+h[7]*y+1; return ((h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w)
# name: photo, quad TL TR BR BL, apex or None, wall width/height
Q={
 'toystore':(3052,[(76,398),(645,438),(578,742),(108,690)],(312,68),1.75),
 'stmarys':(3079,[(68,770),(525,745),(492,893),(112,925)],(330,602),2.2),
 'white':(3077,[(132,710),(502,738),(465,865),(148,845)],(318,530),2.2),
 'birdhouse':(3083,[(332,440),(552,462),(515,682),(325,705)],(430,308),0.85),
 'toys':(3084,[(122,425),(650,528),(588,790),(150,668)],(318,112),1.8),
 'blue':(3081,[(130,345),(572,376),(538,557),(145,535)],(370,115),2.3),
 'lionel':(3091,[(125,582),(540,632),(515,822),(165,770)],(300,484),1.5),
 'lionelroof':(3091,[(432,205),(580,300),(576,628),(312,482)],None,1.0),
 'cobble':(3090,[(92,414),(555,452),(480,755),(145,735)],None,1.15),
 'cobbleroof':(3090,[(175,205),(500,225),(565,445),(78,408)],None,1.9),
 'billboard':(3053,[(192,470),(580,415),(548,570),(218,618)],None,2.0),
 'coach':(3063,[(133,428),(632,490),(620,613),(135,546)],None,3.6),
 'church':(3060,[(155,525),(405,522),(395,690),(152,672)],None,1.35),
 'victorian':(3051,[(228,415),(520,410),(465,722),(222,715)],None,0.95),
}
shapes={}
def run(it):
    n,(ph,q,apex,asp)=it; W=640; H=round(W/asp); up=0; ax=.5
    src=[(2*x,2*y) for x,y in q]
    if apex:
        h=homog(src,[(0,0),(W,0),(W,H),(0,H)]); a=ap(h,(2*apex[0],2*apex[1])); up=max(1,round(-a[1])); ax=a[0]/W
    dst=[(0,up),(W,up),(W,up+H),(0,up+H)]
    pts='  '.join('%g,%g %g,%g'%(*s,*d) for s,d in zip(src,dst))
    subprocess.run(['magick',f'../photos/IMG_{ph}.jpg','-virtual-pixel','edge','-set','option:distort:viewport',f'{W}x{H+up}+0+0','-distort','Perspective',pts,'-brightness-contrast','12x6','-modulate','104,106','-quality','84',f'tex/{n}.jpg'],check=True)
    shapes[n]={'wall':H/W,'gable':up/W,'apex':ax}
with ThreadPoolExecutor(5) as ex: list(ex.map(run,Q.items()))
# silhouettes: crop only; outlines live in main.js
for n,ph,g in [('wool',3086,'1060x1480+160+160'),('carol',3085,'1340x1060+60+360')]:
    subprocess.run(['magick',f'../photos/IMG_{ph}.jpg','-crop',g,'+repage','-resize','900x900','-brightness-contrast','12x6','-quality','84',f'tex/{n}.jpg'],check=True)
json.dump(shapes,open('tex/shapes.json','w'),indent=1); print(shapes)
