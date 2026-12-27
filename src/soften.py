# Remakes the web copies of photos with people in the background, softening only those spots.
import subprocess
from concurrent.futures import ThreadPoolExecutor
P={'IMG_3060':[(640,0,850,175),(120,0,245,130)],'IMG_3063':[(325,45,530,300)],'IMG_3064':[(585,0,800,175)],'IMG_3051':[(1150,0,1500,150)],'IMG_3065':[(940,0,1130,140)],'IMG_3096':[(1070,590,1490,800)]}
def go(kv):
    n,boxes=kv; crop=['-gravity','North','-crop','1500x1790+0+0','+repage','-gravity','None'] if n=='IMG_3096' else []
    h=1790 if crop else 2000
    draw=' '.join('rectangle %d,%d %d,%d'%b for b in boxes)
    subprocess.run(['magick',f'photos-original/{n}.jpeg','-auto-orient','-resize','2000x2000>',*crop,'-strip','(','+clone','-blur','0x34','(','-size',f'1500x{h}','xc:black','-fill','white','-draw',draw,'-blur','0x9',')','-alpha','off','-compose','CopyOpacity','-composite',')','-compose','over','-composite','-quality','84',f'photos/{n}.jpg'],check=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(go,P.items()))
