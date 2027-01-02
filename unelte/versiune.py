#!/usr/bin/env python3
"""Versiunile aplicațiilor: se rulează din rădăcina repo-ului înainte de commit, după orice modificare în app/, live/, hub/ sau date/sinc.js."""
import glob, hashlib, re
def h(fs):
    s = hashlib.sha1()
    for f in sorted(fs):
        if not f.endswith('sw.js'): s.update(open(f, 'rb').read())
    return s.hexdigest()[:10]
def pune(f, r, v):
    q = open(f).read(); n = re.sub(r, v, q, count=1); assert v in n, f; open(f, 'w').write(n)
src = lambda d: glob.glob(d + '/*.js') + glob.glob(d + '/*.css') + glob.glob(d + '/*.html') + ['date/sinc.js']
pune('app/shell.js', r"const LV='[^']*'", f"const LV='{h(['live/index.html'])}'")  # adresa navigării: nu rămâne o copie veche în cache
pune('app/sw.js', r'const V="[^"]*"', f'const V="md-{h(src("app") + ["live/index.html"])}"')
pune('hub/sw.js', r'const V="[^"]*"', f'const V="hub-{h(src("hub"))}"')
