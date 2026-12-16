import sys,glob
from PIL import Image
tag=sys.argv[1]
secs="button button-states input toggles select badge alert tabs card table misc state-hover state-pressed state-focus state-input-focus".split()
for n in ["1440-light","1440-dark","402-light","402-dark"]:
    ims=[Image.open(f"shots/{tag}/{n}-{s}.png").convert("RGB") for s in secs]
    W=max(i.width for i in ims); H=sum(i.height+8 for i in ims)
    c=Image.new("RGB",(W,H),(128,128,128)); y=0
    for i in ims: c.paste(i,(0,y)); y+=i.height+8
    c.thumbnail((1800,6000)) if W>1800 else None
    c.save(f"shots/{tag}/sheet-{n}.png")
