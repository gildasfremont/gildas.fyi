# Fabrique les dessins des Mac de poof/index.html (section Compatibilités) : python3 poof/outils/macs.py > macs.json, puis remplacer les <svg> de .machines.
# Dessins des Mac en perspective (orthographique), à l'échelle réelle commune (cotes Apple, en cm).
import math
A=math.radians(-28); E=math.radians(22)
S=1  # px par cm
def P(p):
    x,y,z=p
    xr=x*math.cos(A)+y*math.sin(A); yr=-x*math.sin(A)+y*math.cos(A)
    v=z*math.cos(E)+yr*math.sin(E)
    return (xr*S, -v*S)
def rr(w,d,r,z,x0=0,y0=0,n=6):
    pts=[]
    for cx,cy,a0 in [(w-r,r,-90),(w-r,d-r,0),(r,d-r,90),(r,r,180)]:
        for i in range(n+1):
            a=math.radians(a0+90*i/n); pts.append((x0+cx+r*math.cos(a),y0+cy+r*math.sin(a),z))
    return pts
def hull(pts):
    pts=sorted(set(pts))
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0: up.pop()
        up.append(p)
    return lo[:-1]+up[:-1]
class D:
    def __init__(s): s.el=[]; s.all=[]
    def poly(s,pts3,cls="",close=True,proj=True):
        q=[P(p) for p in pts3] if proj else pts3
        s.all+=q
        d="M"+" L".join(f"{u:.1f} {v:.1f}" for u,v in q)+(" Z" if close else "")
        s.el.append((d,cls))
    def svg(s,k,W=120,H=84,pad=2):
        us=[u*k for u,v in s.all]; vs=[v*k for u,v in s.all]
        dx=(W-(max(us)-min(us)))/2-min(us); dy=H-pad-max(vs)
        out=[]
        for d,c in s.el:
            import re
            d=re.sub(r"(-?\d+\.\d) (-?\d+\.\d)",lambda m:f"{float(m.group(1))*k+dx:.1f} {float(m.group(2))*k+dy:.1f}",d)
            out.append(f'<path d="{d}"'+(f' class="{c}"' if c else '')+'/>')
        return f'<svg viewBox="0 0 {W} {H}" aria-hidden="true">'+"".join(out)+'</svg>'
def boite(D_,w,d,h,r,face):
    b=rr(w,d,r,0); t=rr(w,d,r,h)
    D_.poly(hull([P(p) for p in b+t]),"plein",proj=False)
    D_.poly(t,"plein")
    face(D_)
def slot(D_,x,z,lw,lh,y=0):
    r=lh/2; pts=[]
    for cx,a0 in [(x+lw-r,-90),(x+r,90)]:
        for i in range(7):
            a=math.radians(a0+180*i/6); pts.append((cx+r*math.cos(a),y,z+r*math.sin(a)))
    D_.poly(pts,"fin")
def rond(D_,x,z,r,y=0,cls="fin"):
    D_.poly([(x+r*math.cos(t*math.pi/6),y,z+r*math.sin(t*math.pi/6)) for t in range(12)],cls)
def mini():
    d=D()
    def f(d):
        slot(d,2.0,1.9,0.85,0.3); slot(d,3.3,1.9,0.85,0.3); rond(d,4.9,2.05,0.18)
        rond(d,11.2,1.2,0.07,cls="led")
        d.poly([(0.6,0,0.25),(12.1,0,0.25)],"fin",close=False)
    boite(d,12.7,12.7,5.0,1.9,f); return d
def studio():
    d=D()
    def f(d):
        slot(d,3.6,3.4,0.85,0.3); slot(d,5.0,3.4,0.85,0.3)
        slot(d,7.0,3.45,2.4,0.2)
        rond(d,17.6,1.6,0.09,cls="led")
        d.poly([(0.9,0,0.35),(18.8,0,0.35)],"fin",close=False)
    boite(d,19.7,19.7,9.5,2.8,f); return d
def portable(w,dp,bf,bb,lid,bez,top,chin,notch,grilles,cles):
    d=D(); th=math.radians(112)
    u=(0,-math.cos(th),math.sin(th))
    hz=bb
    L=lambda x,s,n=0.0: (x+0*n, dp+u[1]*s, hz+u[2]*s)  # point sur l'écran, s le long de l'écran
    H=dp*0.95
    # dos de l'écran (épaisseur) puis face
    off=(0,-math.sin(th)*0+lid*math.cos(th-math.pi/2)*0,0)
    face=[L(0.15,0.3),L(w-0.15,0.3),L(w-0.15,H),L(0.15,H)]
    # coque arrière : décalée d'une épaisseur vers l'arrière
    nb=(0,math.sin(th)*lid,-math.cos(th)*lid*0+(-lid*math.cos(th))*0)
    back=[(x,y+lid*math.sin(th)*1.0,z+lid*math.cos(th)*-1.0*-1) for x,y,z in face]
    d.poly(hull([P(p) for p in face+back]),"plein",proj=False)
    d.poly(face,"plein")
    ecr=[L(0.15+bez,0.3+chin),L(w-0.15-bez,0.3+chin),L(w-0.15-bez,H-top),L(0.15+bez,H-top)]
    if notch:
        c=w/2; nw=1.6; nh=0.55
        ecr=ecr[:2]+[L(w-0.15-bez,H-top),L(c+nw,H-top),L(c+nw,H-top-nh),L(c-nw,H-top-nh),L(c-nw,H-top)]+[L(0.15+bez,H-top)]
    d.poly(ecr,"ecran")
    # base : profil en coin (bf devant, bb derrière)
    bot=rr(w,dp,1.0,0); 
    topz=lambda y: bf+(bb-bf)*y/dp
    tp=[(x,y,topz(y)) for x,y,_ in rr(w,dp,1.0,0)]
    d.poly(hull([P(p) for p in bot+tp]),"plein",proj=False)
    d.poly(tp,"plein")
    # clavier
    kx0=(w-27.6)/2 if not grilles else (w-25.0)/2; kw=27.6 if not grilles else 25.0
    ky1=dp-1.6; rows=6; kh=1.62; gap=0.25
    for r in range(rows):
        y=ky1-r*kh; n=cles
        hh=kh-gap if r else (kh-gap)*0.55
        y0=y-hh
        kwid=(kw-gap*(n-1))/n
        for k in range(n):
            x=kx0+k*(kwid+gap)
            d.poly([(x,y0,topz(y0)),(x+kwid,y0,topz(y0)),(x+kwid,y,topz(y)),(x,y,topz(y))],"touche")
    ty1=ky1-rows*kh-0.7; tw=13.4 if grilles else 12.0; th_=7.8 if grilles else 7.0
    tx=(w-tw)/2; ty0=ty1-th_
    d.poly([(tx,ty0,topz(ty0)),(tx+tw,ty0,topz(ty0)),(tx+tw,ty1,topz(ty1)),(tx,ty1,topz(ty1))],"fin")
    if grilles:
        for x in (0.75,w-0.75-1.6):
            d.poly([(x,ky1-rows*kh+0.3,topz(ky1-rows*kh)),(x+1.6,ky1-rows*kh+0.3,topz(ky1-rows*kh)),(x+1.6,ky1,topz(ky1)),(x,ky1,topz(ky1))],"grille")
    return d
air=portable(30.41,21.24,0.41,1.15,0.45,0.95,1.0,1.1,False,False,14)
pro=portable(31.26,22.12,1.0,1.0,0.55,0.4,0.55,0.6,True,True,14)
ds={"air":air,"pro":pro,"mini":mini(),"studio":studio()}
def ext(d):
    us=[u for u,v in d.all]; vs=[v for u,v in d.all]; return max(us)-min(us),max(vs)-min(vs)
k=min(min(116/ext(d)[0],80/ext(d)[1]) for d in ds.values())
out={n:d.svg(k) for n,d in ds.items()}
import json; print(json.dumps(out))
