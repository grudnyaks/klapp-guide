"""Рамка телефона для снимков 390×800 @3x: строка состояния 9:41 + экран + корпус. python3 mock46.py IN.png OUT.png [dark]"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out = sys.argv[1], sys.argv[2]; dark = len(sys.argv) > 3 and sys.argv[3] == 'dark'
K = 480 / 390                       # масштаб экрана в макете
SW, SB = 480, round(44 * K)         # ширина экрана, высота строки состояния
shot = Image.open(src).convert('RGB'); shot = shot.resize((SW, round(shot.height * SW / shot.width)), Image.LANCZOS)
SH = SB + shot.height
bg = shot.getpixel((SW // 2, 4))
scr = Image.new('RGB', (SW, SH), bg); scr.paste(shot, (0, SB))
d = ImageDraw.Draw(scr); ink = (255, 255, 255) if dark else (17, 17, 17)
try: f = ImageFont.truetype('/root/.fonts/RobotoMono-400.ttf', 21)
except Exception: f = ImageFont.load_default()
d.text((46, 15), '9:41', font=f, fill=ink)
d.rounded_rectangle((SW // 2 - 62, 12, SW // 2 + 62, 46), 17, fill=(0, 0, 0))           # островок
for i, h in enumerate([7, 10, 13, 16]): d.rounded_rectangle((SW - 118 + i * 7, 33 - h, SW - 113 + i * 7, 33), 1, fill=ink)
d.rounded_rectangle((SW - 78, 19, SW - 44, 34), 4, outline=ink, width=2); d.rectangle((SW - 75, 22, SW - 52, 31), fill=ink)
mask = Image.new('L', (SW, SH), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, SW - 1, SH - 1), 62, fill=255)
B, PAD = 13, 40                     # толщина корпуса, поле под тень
FW, FH = SW + 2 * B, SH + 2 * B
img = Image.new('RGBA', (FW + 2 * PAD, FH + 2 * PAD), (0, 0, 0, 0))
sh = Image.new('L', img.size, 0); ImageDraw.Draw(sh).rounded_rectangle((PAD, PAD + 14, PAD + FW, PAD + FH + 14), 75, fill=95)
sh = sh.filter(ImageFilter.GaussianBlur(18)); img.paste((0, 0, 0, 255), (0, 0), sh)
ImageDraw.Draw(img).rounded_rectangle((PAD, PAD, PAD + FW, PAD + FH), 75, fill=(28, 28, 30, 255))
ImageDraw.Draw(img).rounded_rectangle((PAD + 3, PAD + 3, PAD + FW - 3, PAD + FH - 3), 72, outline=(70, 70, 74, 255), width=2)
img.paste(scr, (PAD + B, PAD + B), mask)
img.save(out); print(out, img.size)
