"""Builds orders.html from index.html so the My orders page always has the
exact same header, styles and footer as the shop.  Run after changing the
header in index.html:  python3 make-orders.py"""
import re, hashlib

def ver(f):
    return hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]

s = open('index.html', encoding='utf-8').read()

css = s[s.find('<style>') + 7:s.find('</style>')]
nav = s[s.find('<nav>'):s.find('</nav>') + 6]
mtop_start = s.find('<div id="mtop">')
mtop = s[mtop_start:s.find('</div>', s.find('</button>', mtop_start)) + 6]
foot = s[s.find('<footer'):s.find('</footer>') + 9]

# links in the copied header point back to the shop
for a, b in [('href="#top"', 'href="index.html"'), ('href="#picker"', 'href="index.html#picker"'),
             ('href="#about"', 'href="index.html#about"')]:
    nav = nav.replace(a, b)
    mtop = mtop.replace(a, b)
    foot = foot.replace(a, b)
foot = foot.replace('<footer class="rv">', '<footer>')
nav = nav.replace('class="nv nor"', 'class="nv nor cur"')

page_css = r'''
.qw{max-width:860px;margin:0 auto;padding:110px 5vw 70px;min-height:70vh}
.qw h1{font-size:1.9rem;margin:0 0 4px}
.qsub{color:var(--mut);margin:0 0 16px}
.qtools{display:none;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 22px}
.qwho{color:var(--mut);font-size:.85rem;margin-right:auto}
.qgb{background:var(--card);color:var(--fg);border:1px solid var(--bd);padding:8px 16px;border-radius:999px;cursor:pointer;font:inherit;font-size:.85rem;text-decoration:none}
.qgb:hover{border-color:var(--b)}
.qgb.p{background:linear-gradient(90deg,var(--a),var(--c));border:0;font-weight:700;color:#fff}
.qgate{max-width:440px;margin:4vh auto 0;text-align:center;background:var(--card);border:1px solid var(--bd);border-radius:22px;padding:34px 26px}
.qgate p{color:var(--mut)}
.qerr{color:#ff6b8a;min-height:1.3em;margin-top:12px;font-size:.9rem}
.qo{background:var(--card);border:1px solid var(--bd);border-radius:20px;padding:20px;margin-bottom:16px}
.qoh{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.qoh h3{margin:0;font-size:1.05rem}
.qm{color:var(--mut);font-size:.8rem;margin-top:2px}
.qbd{font-size:.72rem;font-weight:700;padding:4px 12px;border-radius:999px;background:#161622;height:fit-content}
.qtr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:18px 0 8px}
.qtr div{text-align:center;font-size:.72rem;color:var(--mut)}
.qtr i{display:block;height:6px;border-radius:3px;background:#22222f;margin-bottom:7px}
.qtr .on{color:#fff;font-weight:700}
.qtr .on i{background:linear-gradient(90deg,var(--b),var(--a),var(--c))}
.qbox{background:#12121c;border-radius:12px;padding:10px 14px;font-size:.88rem;margin-top:10px}
.qad{color:var(--mut);font-size:.82rem;margin-top:10px}
.qad a{color:var(--b)}
.qempty{text-align:center;color:var(--mut);padding:50px 0}
.qnote{color:var(--mut);font-size:.82rem;margin:0 0 16px}
.qo.qsk{height:170px;background:linear-gradient(90deg,#101019 0,#181826 50%,#101019 100%);background-size:200% 100%;animation:qsh 1.2s infinite linear}
@keyframes qsh{to{background-position:-200% 0}}
nav .lk .nor.cur{color:var(--fg)}
@media(max-width:640px){.qw{padding:84px 4vw 110px}.qw h1{font-size:1.5rem}nav .lk .nor.cur{color:var(--fg)}}
'''

body = r'''<main class="qw">
<div class="qgate" id="gate" style="display:none"><h1>My orders</h1><p>Sign in with the Google account you used at checkout to see your orders and delivery updates.</p><div id="gs" style="display:flex;justify-content:center;margin-top:18px"></div><div class="qerr" id="err"></div><button class="qgb" id="gso" type="button" style="display:none;margin-top:14px">Not you? Sign out</button></div>
<div id="list" style="display:none"><h1 id="hi">My orders</h1><p class="qsub">Track your ZELQIO orders here. We also email you at every step.</p>
<div class="qtools" id="tools"><span class="qwho" id="who"></span><button class="qgb" id="ref" type="button">Refresh</button><button class="qgb p" id="out" type="button">Sign out</button></div>
<div class="qnote" id="stale" style="display:none"></div><div id="os"></div></div>
</main>'''

html = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<meta name="robots" content="noindex"><meta name="theme-color" content="#07070d">'
        '<link rel="icon" href="logo-192.png"><title>My orders | ZELQIO</title>'
        '<style>' + css + page_css + '</style></head><body>\n'
        '<div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>\n'
        + nav + mtop + '\n' + body + '\n' + foot + '\n'
        '<script src="config.js?v=' + ver('config.js') + '"></script><script src="orders.js?v=' + ver('orders.js') + '"></script><script src="acct.js?v=' + ver('acct.js') + '"></script>'
        '<script src="https://accounts.google.com/gsi/client" async defer onload="init()"></script>'
        '</body></html>\n')
open('orders.html', 'w', encoding='utf-8').write(html)
idx = re.sub(r'<script src="acct\.js(\?v=[0-9a-f]+)?" defer>', '<script src="acct.js?v=' + ver('acct.js') + '" defer>', s)
idx = re.sub(r'<script src="config\.js(\?v=[0-9a-f]+)?">', '<script src="config.js?v=' + ver('config.js') + '">', idx)
idx = re.sub(r'<script src="categories\.js(\?v=[0-9a-f]+)?">', '<script src="categories.js?v=' + ver('categories.js') + '">', idx)
open('index.html', 'w', encoding='utf-8').write(idx)
print('orders.html built', len(html))
