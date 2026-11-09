#!/bin/bash
# render.sh deck.pptx prefix  → out/prefix-NN.jpg + grids
S=/root/.claude/skills/synced/989ffd1f-33d6-4aea-af22-ea1e5f40ff24_1b675244-a2a0-4b6e-9d7b-8a06ace69467/pptx
cd /home/claude/pres/out
python3 $S/scripts/office/validate.py "$1" | tail -1
timeout 300 python3 $S/scripts/office/soffice.py --headless --convert-to pdf "$1" >/dev/null 2>&1
rm -f $2-*.jpg; pdftoppm -jpeg -r ${3:-60} "${1%.pptx}.pdf" $2
python3 - "$2" <<'PY'
import sys,glob
from PIL import Image
p=sys.argv[1]; fs=sorted(glob.glob(p+'-*.jpg'))
for part in range((len(fs)+7)//8):
  sub=fs[part*8:(part+1)*8]; ims=[Image.open(f) for f in sub]; w,h=ims[0].size
  s=Image.new('RGB',(w*2+10,(h+10)*4),'grey')
  for i,im in enumerate(ims): s.paste(im,((i%2)*(w+10),(i//2)*(h+10)))
  s.save(f'G{p}{part}.jpg',quality=85); print(f'G{p}{part}.jpg')
PY
