"""Gera os ícones do PWA (icons/icone-192.png e icone-512.png). Desenho original: ilha, sol e mar."""
import os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(ROOT, 'icons'), exist_ok=True)
for n in (192, 512):
    S = n * 4
    im = Image.new('RGB', (S, S), '#0d2433')
    d = ImageDraw.Draw(im)
    for i in range(S // 2):  # céu em degradê
        f = i / (S / 2)
        d.line([(0, i), (S, i)], fill=(int(255 - 120 * f), int(170 - 40 * f), int(80 + 60 * f)))
    d.ellipse([S * .56, S * .14, S * .82, S * .40], fill='#ffd65a')
    d.rectangle([0, S * .5, S, S], fill='#1f6f93')
    for k in range(5):  # ondas
        y = S * (.62 + k * .075)
        d.arc([S * .08, y - S * .03, S * .42, y + S * .03], 200, 340, fill='#8fd3ea', width=max(4, S // 90))
        d.arc([S * .55, y - S * .02, S * .92, y + S * .04], 200, 340, fill='#8fd3ea', width=max(4, S // 90))
    d.ellipse([S * .14, S * .40, S * .86, S * .64], fill='#3f8f4a')   # ilha
    d.ellipse([S * .24, S * .44, S * .76, S * .60], fill='#e9cf8a')   # areia
    d.rectangle([S * .47, S * .26, S * .51, S * .52], fill='#6b4a2b')  # coqueiro
    for a, b in ((-.17, -.03), (.17, -.03), (-.13, .05), (.13, .05)):
        d.ellipse([S * (.49 + a - .09), S * (.25 + b - .03), S * (.49 + a + .09), S * (.25 + b + .03)], fill='#2f7a3b')
    im.resize((n, n), Image.LANCZOS).save(os.path.join(ROOT, 'icons', 'icone-%d.png' % n), optimize=True)
    print('icons/icone-%d.png' % n)
