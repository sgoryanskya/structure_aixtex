# слои первого экрана: каждое сообщение отдельным спрайтом с прозрачностью, все в одном файле
import json,sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
D='../../assets/img/';W,H=1720,1480
def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(float)
def base(n):
    i=Image.open(n).convert('RGBA');b=Image.new('RGB',i.size,(8,7,6));b.paste(i,(0,0),i);return b
a=np.asarray(base('hero-one.png')).astype(float);m=((a[...,0]>120)&(a[...,2]<120)&(a[...,0]-a[...,2]>90)).astype(np.uint8)*255
M=Image.fromarray(m).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.MinFilter(35));box=M.getbbox()
y,x=np.mgrid[0:H,0:W];d=np.hypot(np.maximum(np.maximum(box[0]-x,x-box[2]),0),np.maximum(np.maximum(box[1]-y,y-box[3]),0));t=np.clip(d/420,0,1)*2
lo=np.clip(t,0,1)[...,None];hi=np.clip(t-1,0,1)[...,None]
def pre(n): q=load(n);q[...,:3]*=q[...,3:]/255;return q
def blur(q):
    L=[np.dstack([np.asarray(Image.fromarray(q[...,c].clip(0,255).round().astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) for c in range(4)]) for r in(3,6,11)]
    o=L[0]*(1-lo)+L[1]*lo;return o*(1-hi)+L[2]*hi
none=blur(pre('hero-none.png'));off=pre('hero-off.png')
def hull(P):
    P=sorted(set(map(tuple,P)));c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);r=[]
    for S in(P,P[::-1]):
        h=[]
        for p in S:
            while len(h)>1 and c(h[-2],h[-1],p)<=0:h.pop()
            h.append(p)
        r+=h[:-1]
    return r
S=[]
for k,j in enumerate(json.load(open('hero-none.png.json'))):
    P=j['p'];cx=sum(p[0] for p in P)/8;cy=sum(p[1] for p in P)/8
    im=Image.new('L',(W,H));ImageDraw.Draw(im).polygon(hull(P),fill=255);im=im.filter(ImageFilter.MaxFilter(27 if not j['star'] else 5)).filter(ImageFilter.GaussianBlur(5 if not j['star'] else 1))
    q=(off if j['star'] else none)*(np.asarray(im).astype(float)/255)[...,None]
    if q[...,3].max()<30: continue
    A=q[...,3];ys,xs=np.where(A>3);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    if x1-x0<30 or y1-y0<30: continue
    c=q[y0:y1,x0:x1];al=c[...,3:];rgb=np.where(al>0,c[...,:3]*255/np.maximum(al,1e-3),0);S.append(dict(t=j['t'].replace('\n',' '),star=j['star'],x=int(x0),y=int(y0),cx=round(cx),cy=round(cy),im=Image.fromarray(np.dstack([rgb,al]).clip(0,255).astype(np.uint8),'RGBA')))
# размытые сообщения хранятся в 0,6 размера: на вид то же, файл втрое легче
for s in S:
    s['k']=1 if s['star'] else .6;i=s['im'];s['w'],s['h']=i.size
    if s['k']<1: s['im']=i.convert('RGBa').resize((round(i.width*.6),round(i.height*.6)),Image.LANCZOS).convert('RGBA')
# полки
AW=1080;S2=sorted(S,key=lambda s:-s['im'].height);X=Y=h=0
for s in S2:
    w=s['im'].width
    if X+w>AW:X=0;Y+=h+4;h=0
    s['ax'],s['ay']=X,Y;X+=w+4;h=max(h,s['im'].height)
T=Image.new('RGBA',(AW,Y+h));[T.paste(s['im'],(s['ax'],s['ay'])) for s in S]
T.save(D+'hero-parts.webp',quality=76,alpha_quality=60,method=6)
import os;print(T.size,os.path.getsize(D+'hero-parts.webp')//1024,'КБ',len(S))
json.dump([{**{k:v for k,v in s.items() if k!='im'},'aw':s['im'].width,'ah':s['im'].height} for s in S],open('parts.json','w'),ensure_ascii=False)
for i,s in enumerate(S): print(i,s['t'],s['star'],s['x'],s['y'],*s['im'].size)
