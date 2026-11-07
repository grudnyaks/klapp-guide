"""Рамки устройств для снимков (4.12). python3 mock_dev.py android|tablet IN.png OUT.png [dark]
android — флагман Android: камера-точка, строка состояния 9:41 слева, тонкие ровные рамки, полоска жестов.
tablet  — планшет: равные рамки ~ 4,5% ширины, камера по центру верхней рамки, скругления меньше, чем у телефона."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
kind, src, out = sys.argv[1], sys.argv[2], sys.argv[3]; dark = len(sys.argv) > 4 and sys.argv[4] == 'dark'
shot = Image.open(src).convert('RGB')
try: f0 = '/root/.fonts/RobotoMono-400.ttf'; ImageFont.truetype(f0, 10)
except Exception: f0 = None
font = lambda s: ImageFont.truetype(f0, s) if f0 else ImageFont.load_default()
ink = (255, 255, 255) if dark else (17, 17, 17)

if kind == 'android':
    SW = 480; k = SW / shot.width; shot = shot.resize((SW, round(shot.height * k)), Image.LANCZOS)
    SB = 40; SH = SB + shot.height + 22                       # строка состояния + экран + полоска жестов
    bg = shot.getpixel((SW // 2, 4)); bot = shot.getpixel((SW // 2, shot.height - 3))
    scr = Image.new('RGB', (SW, SH), bg); scr.paste(shot, (0, SB)); d = ImageDraw.Draw(scr)
    d.rectangle((0, SB + shot.height, SW, SH), fill=bot)
    d.text((26, 11), '9:41', font=font(19), fill=ink)
    d.ellipse((SW // 2 - 10, 10, SW // 2 + 10, 30), fill=(8, 8, 10))                    # камера-точка
    x = SW - 30                                                                     # батарея, сеть, wi-fi
    d.rounded_rectangle((x - 12, 13, x, 29), 2, outline=ink, width=2); d.rectangle((x - 9, 18, x - 3, 26), fill=ink)
    for i, h in enumerate([5, 8, 11, 14]): d.rectangle((x - 46 + i * 6, 28 - h, x - 43 + i * 6, 28), fill=ink)
    d.pieslice((x - 82, 12, x - 56, 38), 225, 315, fill=ink)
    hb = (255, 255, 255) if sum(bot) < 380 else (40, 40, 40)
    d.rounded_rectangle((SW // 2 - 62, SH - 13, SW // 2 + 62, SH - 8), 3, fill=hb)
    R, B, PAD, body, rim = 44, 8, 40, (24, 24, 26, 255), (88, 88, 92, 255)
else:
    SW = 900; k = SW / shot.width; shot = shot.resize((SW, round(shot.height * k)), Image.LANCZOS)
    SB = 34; SH = SB + shot.height
    bg = shot.getpixel((SW // 2, 4)); scr = Image.new('RGB', (SW, SH), bg); scr.paste(shot, (0, SB)); d = ImageDraw.Draw(scr)
    d.text((22, 8), '9:41', font=font(17), fill=ink)
    x = SW - 26; d.rounded_rectangle((x - 30, 10, x, 25), 3, outline=ink, width=2); d.rectangle((x - 27, 13, x - 8, 22), fill=ink)
    d.pieslice((x - 62, 9, x - 40, 31), 225, 315, fill=ink)
    R, B, PAD, body, rim = 30, 40, 50, (30, 30, 32, 255), (96, 96, 100, 255)
mask = Image.new('L', (SW, SH), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, SW - 1, SH - 1), R, fill=255)
FW, FH = SW + 2 * B, SH + 2 * B
img = Image.new('RGBA', (FW + 2 * PAD, FH + 2 * PAD), (0, 0, 0, 0))
sh = Image.new('L', img.size, 0); ImageDraw.Draw(sh).rounded_rectangle((PAD, PAD + 14, PAD + FW, PAD + FH + 14), R + B, fill=95)
sh = sh.filter(ImageFilter.GaussianBlur(18)); img.paste((0, 0, 0, 255), (0, 0), sh)
dr = ImageDraw.Draw(img); dr.rounded_rectangle((PAD, PAD, PAD + FW, PAD + FH), R + B, fill=body)
dr.rounded_rectangle((PAD + 2, PAD + 2, PAD + FW - 2, PAD + FH - 2), R + B - 2, outline=rim, width=2)
if kind == 'tablet': dr.ellipse((PAD + FW // 2 - 5, PAD + B // 2 - 5, PAD + FW // 2 + 5, PAD + B // 2 + 5), fill=(12, 12, 14, 255))
img.paste(scr, (PAD + B, PAD + B), mask)
img.save(out); print(out, img.size)
