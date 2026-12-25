"""Build the RGB sway mask for a character image (R = hair sway, G = swinging charms, B = glasses glint).
Usage: python3 scripts/art/mkmask.py services/s3/character/full.webp services/s3/character/full-mask.webp '{"HAIR_Y":190,"HAIR_TOP":15,"FX":142,"FY":135,"FRX":48,"FRY":34,"CB":[145,436,226,528],"GB":[86,112,186,150]}'
Params (pixels in the cropped PNG): HAIR_AREA = list of polygons [[x,y],...] the hair stays inside (use when hair and clothes share a color), GB_METAL = true to glint only on gold/silver pixels in GB, HAIR_MODE = green|olive|dark|lavender|violet|red|purple|lime|pale|orange|all, CB_FULL = true to move the whole charm box as one piece, ROOT = [x,y,start,length] radial sway falloff (optional; ROOTS = list of them for multi-character scenes), EXCL = [[x1,y1,x2,y2],...] boxes excluded from hair (optional; EXCL_KEEP_WARM = true keeps orange/gold hair inside them), HAIR_Y = hair lower limit, HAIR_TOP = where sway starts, FX/FY/FRX/FRY = face ellipse excluded from sway,
CB = charm box [x1,y1,x2,y2], GB = glasses box. Set the charm pivot (pivotY) in character.json.
The 3rd argument can also be a path to a .json file with the params. Inline params are saved next to the mask
(full-mask.webp -> full-mask.json) so anyone can re-run or tweak them later.
Add --preview as a 4th argument to also write <mask>-preview.png: the character with sway (red), charms (green)
and glint (blue) tinted on top. Look at it to check the face and clothes stay still. Previews are gitignored."""
from PIL import Image, ImageFilter
import numpy as np, sys
import json, os
src, dst = sys.argv[1], sys.argv[2]
arg=sys.argv[3]
P=json.load(open(arg)) if arg.endswith('.json') else json.loads(arg); globals().update(P)
im=Image.open(src).convert('RGBA'); a=np.array(im).astype(float)/255
r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
H,W=al.shape
mx=a[...,:3].max(2); mn=a[...,:3].min(2); sat=(mx-mn)/(mx+1e-6)
Y,X=np.mgrid[0:H,0:W]
def blur(m,mf,gb):
    i=Image.fromarray((m*255).astype('uint8'))
    if mf>=3: i=i.filter(ImageFilter.MaxFilter(mf))
    return np.array(i.filter(ImageFilter.GaussianBlur(gb))).astype(float)/255
mode=globals().get('HAIR_MODE','green')
if mode=='dark':       # near-black hair with a cool (blue) tint
    hair=(b>r+0.025)&(b>g+0.025)&(mx>0.1)&(mx<0.55)&(al>0.5)&(Y<HAIR_Y)
elif mode=='olive':      # yellow-green hair where green is only slightly above red (e.g. #7AA116 shades)
    hair=(g>=r)&(r>b+0.15)&(g>b+0.2)&(sat>0.4)&(mx>0.2)&(al>0.5)&(Y<HAIR_Y)
elif mode=='violet':     # saturated purple hair (e.g. #8C4FFF)
    hair=(b>g+0.15)&(r>g)&(sat>0.3)&(mx>0.3)&(al>0.5)&(Y<HAIR_Y)
elif mode=='all':        # everything except skin and white/grey cloth sways (hair + cables); use EXCL/face to pin the rest
    skin=(r>0.6)&(r>g)&(g>b)&((r-b)>0.08)&(sat<0.45)
    cloth=(sat<0.15)&(mx>0.55)
    hair=(al>0.5)&~skin&~cloth&(Y<HAIR_Y)
elif mode=='orange':     # bright orange hair (#ED7100, e.g. EKS-chan); box out orange trims with EXCL
    hair=(r>0.6)&(r>g+0.2)&(g>b+0.08)&(sat>0.55)&(al>0.5)&(Y<HAIR_Y)
elif mode=='pale':       # pale green hair fading to white, next to a darker olive jacket (e.g. EFS-chan)
    hair=(g>=r-0.01)&(g>b+0.03)&(sat>0.04)&(sat<0.5)&(mx>0.72)&(al>0.5)&(Y<HAIR_Y)
elif mode=='lime':       # pale lime hair next to a more saturated olive coat (e.g. FSx-chan): hair is less saturated
    hair=(g>=r)&(g>b+0.15)&(sat<0.5)&(sat>0.2)&(mx>0.45)&(al>0.5)&(Y<HAIR_Y)
elif mode=='purple':     # any violet-to-lavender hair plus dark purple cables (several characters in one scene)
    hair=(b>r-0.02)&(b>g+0.1)&(r>g+0.1)&(sat>0.3)&(mx>0.15)&(al>0.5)&(Y<HAIR_Y)
elif mode=='red':        # red-to-orange-gold hair (e.g. #DD344C fading into flame orange)
    hair=(r>0.45)&(r>b+0.25)&(r>=g)&(sat>0.45)&(al>0.5)&(Y<HAIR_Y)
elif mode=='lavender':   # light purple hair: blue-dominant, moderately saturated, bright
    hair=(b>g+0.06)&(r>g)&(mx>0.6)&(sat>0.08)&(sat<0.5)&(al>0.5)&(Y<HAIR_Y)
else:                  # green hair
    hair=(g>r+0.05)&(g>=b-0.05)&(mx>0.45)&(sat>0.12)&(al>0.5)&(Y<HAIR_Y)
if 'HAIR_AREA' in globals():   # polygons [[x,y],...] around the hair: nothing outside them sways (hair and clothes share a color)
    from PIL import ImageDraw
    area=Image.new('L',(W,H),0); dr=ImageDraw.Draw(area)
    for poly in HAIR_AREA: dr.polygon([tuple(pt) for pt in poly], fill=1)
    hair&=np.array(area).astype(bool)
hair&=~(((X-FX)/FRX)**2+((Y-FY)/FRY)**2<1)
warm=(g>0.3)&(g>0.35*r)   # orange/gold hair tips; kept inside EXCL boxes when EXCL_KEEP_WARM is set
for x1,y1,x2,y2 in globals().get('EXCL',[]):  # optional boxes to keep still (e.g. a collar the hair test picks up)
    inb=(X>=x1)&(X<=x2)&(Y>=y1)&(Y<=y2)
    hair&=~(inb&~warm) if globals().get('EXCL_KEEP_WARM') else ~inb
if 'ROOTS' in globals():  # several characters: sway grows with distance from the nearest root [x,y,start,len]
    f=np.min([np.clip((np.hypot(X-x0,Y-y0)-st)/ln,0,1) for x0,y0,st,ln in ROOTS],0)
    R=blur(hair,5,3)*f**1.1
elif 'ROOT' in globals():  # sway grows with distance from the hair root point (long flowing hair)
    R=blur(hair,5,3)*np.clip((np.hypot(X-ROOT[0],Y-ROOT[1])-ROOT[2])/ROOT[3],0,1)**1.1
else:
    R=blur(hair,5,3)*np.clip((Y-HAIR_TOP)/140.0,0,1)**1.2
box=(X>=CB[0])&(X<=CB[2])&(Y>=CB[1])&(Y<=CB[3])
bag=((g>r+0.04)&(g>b+0.02)&(mx<0.6))|((g>r+0.04)&(g>b+0.15)&(mx<0.78))
if globals().get('CB_FULL'):   # whole box moves as one piece (e.g. floating screens)
    ch=box&(al>0.05)
else:
    ch=box&(al>0.5)&((mx>0.33)|(sat>0.35))&~bag
G=blur(ch,3,2)
B=blur(((X>=GB[0])&(X<=GB[2])&(Y>=GB[1])&(Y<=GB[3])),0,3)
if globals().get('GB_METAL'):   # glint only on metal (gold / silver) inside the box, not on skin or gloves next to it
    metal=(al>0.5)&(((r>b+0.12)&(r>=g)&(sat>0.3)&(mx>0.45)&(g>0.35))|((sat<0.12)&(mx>0.55)))
    B=B*blur(metal,3,1.5)
out=(np.dstack([R,G,B]).clip(0,1)*255).astype('uint8')
img=Image.fromarray(out,'RGB')
img.save(dst,'WEBP',lossless=True,method=6) if dst.lower().endswith('.webp') else img.save(dst)   # masks must stay lossless
print('saved', dst, img.size)
if not arg.endswith('.json'):
    pf=os.path.splitext(dst)[0]+'.json'
    with open(pf,'w') as f: json.dump(P,f,indent=1)
    print('saved params', pf)
if '--preview' in sys.argv[4:]:
    base=np.array(im.convert('RGB')).astype(float)*0.55
    tint=np.zeros_like(base)
    tint[...,0]=R*255; tint[...,1]=G*255; tint[...,2]=B*255
    prev=(base+tint*0.75).clip(0,255).astype('uint8')
    pv=os.path.splitext(dst)[0]+'-preview.png'
    Image.fromarray(prev,'RGB').save(pv); print('saved preview', pv)

