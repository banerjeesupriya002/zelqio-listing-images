#!/usr/bin/env python3
"""ZELQIO SEO builder. Reads products.json and writes crawlable pages, sitemap and the Google Merchant feed.
Run: python3 build-seo.py   (safe to run any time; only writes generated files)"""
import json, os, re, html, datetime, shutil, hashlib
U = "https://zelqio.in/"
R = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(R, "products.json"), encoding="utf-8"))
disc = d.get("discountPercent", 15) if isinstance(d.get("discountPercent"), (int, float)) else 15
LABEL = {"desk-mats": "Desk Mats", "cushions": "Cushion Covers", "dining": "Dining & Table", "puzzles": "Jigsaw Puzzles",
         "planners": "Planners & Notebooks", "totes": "Tote Bags", "drinkware": "Mugs & Bottles", "apparel": "T-shirts & Hoodies",
         "cards": "Greeting Cards", "wall-art": "Posters & Wall Art", "accessories": "Accessories & Small Gifts"}
# search-friendly page titles for category pages (H1 stays the short label)
CTITLE = {"apparel": "Funny Desi T-shirts & Hoodies Online India", "drinkware": "Quirky Coffee Mugs & Bottles - Gifts Online India",
          "desk-mats": "Desk Mats & Large Mouse Pads Online India", "cushions": "Printed Cushion Covers Online India",
          "accessories": "Quirky Small Gifts & Accessories Online India", "totes": "Printed Tote Bags Online India",
          "planners": "Planners & Notebooks Online India", "wall-art": "Posters & Wall Art Online India"}
E = lambda s: html.escape(str(s or ""), quote=True)
ab = lambda s: s if re.match(r"^https?:", s or "") else U + (s or "")
def prices(p):
    m = float(p.get("mrp") or p.get("price") or 0)
    o = float(p["offerPrice"]) if p.get("offerPrice") else round(m * (1 - disc / 100))
    return int(m), int(o)
P = [p for p in d["products"] if not p.get("hidden") and p.get("id") and p.get("name")]
for p in P:
    p["_imgs"] = list(dict.fromkeys(ab(x) for x in ([p.get("image")] + (p.get("images") or [])) if x))[:8]
P = [p for p in P if p["_imgs"]]
P.sort(key=lambda p: p.get("updatedAt") or "", reverse=True)
cats = {}
for p in P: cats.setdefault(p["category"], []).append(p)
today = datetime.date.today().isoformat()

CSS = ('body{margin:0;background:#07070d;color:#f4f4fb;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.6}'
 '.top{position:sticky;top:0;z-index:5;display:flex;gap:14px;align-items:center;padding:14px 22px;background:rgba(7,7,13,.9);backdrop-filter:blur(12px);border-bottom:1px solid rgba(255,255,255,.12)}'
 '.logo{font-weight:900;letter-spacing:.28em;text-decoration:none;background:linear-gradient(90deg,#00e5ff,#7c5cff,#ff3ec9);-webkit-background-clip:text;background-clip:text;color:transparent}'
 '.top a.n{color:#c9c9de;text-decoration:none;font-size:.9rem}.w{max-width:1040px;margin:0 auto;padding:22px}'
 'h1{font-size:1.7rem;margin:6px 0 8px;line-height:1.25}h2{font-size:1.2rem;margin:30px 0 10px;color:#00e5ff}a{color:#00e5ff}p,li{color:#c9c9de}'
 '.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px}.c{display:block;text-decoration:none;color:#f4f4fb;border:1px solid rgba(255,255,255,.12);border-radius:14px;overflow:hidden;background:rgba(255,255,255,.05)}'
 '.c img{width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#12121c}.c span{display:block;padding:8px 10px;font-size:.85rem}.c b{color:#00e5ff}'
 '.pd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px}@media(max-width:760px){.pd{grid-template-columns:1fr}}'
 '.pd img.m{width:100%;border-radius:16px;background:#12121c}.th{display:flex;gap:8px;overflow-x:auto;margin-top:8px}.th img{width:64px;height:64px;object-fit:cover;border-radius:8px}'
 '.pr{font-size:1.6rem;font-weight:800}.pr s{font-size:1rem;color:#9a9ab5;font-weight:400;margin-left:8px}.off{color:#3ee08f;font-size:.9rem;margin-left:8px}'
 '.btn{display:inline-block;padding:14px 26px;border-radius:999px;background:linear-gradient(90deg,#00e5ff,#7c5cff,#ff3ec9);color:#07070d;font-weight:800;text-decoration:none;margin:12px 0}'
 '.ts{display:flex;flex-wrap:wrap;gap:8px 18px;color:#c9c9de;font-size:.85rem;border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 14px;margin:12px 0}'
 '.ft{border-top:1px solid rgba(255,255,255,.12);padding:26px 22px 50px;text-align:center;color:#9a9ab5;font-size:.88rem}.ft a{color:#9a9ab5;margin:0 9px}'
 '#wa{position:fixed;right:16px;bottom:16px;z-index:9;background:#25d366;color:#07120b;font-weight:800;border-radius:999px;padding:12px 18px;text-decoration:none;display:none}')
TRUST = '<div class="ts"><span>Made to order in India</span><span>Ships across India in about 5-8 days</span><span>Free replacement if damaged or wrong item</span><span>Secure payment: UPI, cards, netbanking</span></div>'
FOOT = ('<div class="ft"><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="/refund.html">Refund &amp; Cancellation</a><a href="/shipping.html">Shipping</a><a href="/orders.html">My orders</a><a href="/contact.html">Contact</a><a href="/shop.html">Shop all</a><a href="https://www.facebook.com/zelqio" rel="noopener">Facebook</a><a href="https://www.instagram.com/zelqio.in/" rel="noopener">Instagram</a>'
 '<div style="margin-top:10px">&copy; ZELQIO. A brand operated by Monamaa Ventures LLP, Kolkata, West Bengal, India.</div></div>'
 '<a id="wa" href="#" rel="noopener" target="_blank">Chat on WhatsApp</a><script src="/config.js"></script><script>var C=window.ZCFG||{},n=String(C.supportPhone||"").replace(/\\D/g,"");if(n){var a=document.getElementById("wa");a.href="https://wa.me/"+(n.length==10?"91"+n:n)+"?text="+encodeURIComponent("Hi ZELQIO, I have a question"+(document.title?" about: "+document.title.split("|")[0].trim():""));a.style.display="block"}</script>')
def head(title, desc, canon, img, extra=""):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
     f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{canon}"><meta name="robots" content="index,follow,max-image-preview:large">'
     f'<meta property="og:type" content="website"><meta property="og:site_name" content="ZELQIO"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{E(img)}">'
     f'<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/logo-192.png"><script src="/track.js" async></script>{extra}<style>{CSS}</style></head><body>'
     '<div class="top"><a class="logo" href="/">ZELQIO</a><a class="n" href="/#shop">Shop</a><a class="n" href="/orders.html">My orders</a></div>')
def card(p):
    m, o = prices(p)
    return f'<a class="c" href="/p/{E(p["id"])}.html"><img loading="lazy" src="{E(p["_imgs"][0])}" alt="{E(p["name"])}"><span>{E(p["name"])}<br><b>Rs {o}</b></span></a>'
def short(s, n):
    s = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s or "")).strip()
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0] + "…"
for sub in ("p", "c"):
    shutil.rmtree(os.path.join(R, sub), ignore_errors=True); os.makedirs(os.path.join(R, sub))
# product pages
for p in P:
    m, o = prices(p); cl = LABEL.get(p["category"], p["category"].title()); canon = f'{U}p/{p["id"]}.html'
    desc = short(p.get("description") or p["name"], 155)
    if "ZELQIO" not in desc: desc = short(desc + " ZELQIO, made in India.", 160)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Product", "@id": canon + "#product", "name": p["name"], "sku": p["id"], "description": short(p.get("description") or p["name"], 800),
         "image": p["_imgs"], "brand": {"@type": "Brand", "name": "ZELQIO"}, "category": cl,
         "offers": {"@type": "Offer", "url": canon, "priceCurrency": "INR", "price": o, "availability": "https://schema.org/InStock", "itemCondition": "https://schema.org/NewCondition",
                    "seller": {"@type": "Organization", "name": "ZELQIO"},
                    "shippingDetails": {"@type": "OfferShippingDetails", "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "IN"},
                        "deliveryTime": {"@type": "ShippingDeliveryTime", "handlingTime": {"@type": "QuantitativeValue", "minValue": 2, "maxValue": 3, "unitCode": "DAY"}, "transitTime": {"@type": "QuantitativeValue", "minValue": 3, "maxValue": 6, "unitCode": "DAY"}}},
                    "hasMerchantReturnPolicy": {"@type": "MerchantReturnPolicy", "applicableCountry": "IN", "returnPolicyCategory": "https://schema.org/MerchantReturnNotPermitted"}}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "ZELQIO", "item": U},
            {"@type": "ListItem", "position": 2, "name": cl, "item": f'{U}c/{p["category"]}.html'},
            {"@type": "ListItem", "position": 3, "name": p["name"], "item": canon}]}]}
    rel = [q for q in cats[p["category"]] if q["id"] != p["id"]][:6]
    off = f'<span class="off">{round((m - o) * 100 / m)}% off</span>' if m > o else ""
    mrp = f"<s>Rs {m}</s>" if m > o else ""
    th = "".join(f'<img loading="lazy" src="{E(x)}" alt="{E(p["name"])} view {i + 2}">' for i, x in enumerate(p["_imgs"][1:]))
    body = (head(f'{p["name"]} | ZELQIO', desc, canon, p["_imgs"][0], f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>') +
      f'<div class="w"><div class="pd"><div><img class="m" src="{E(p["_imgs"][0])}" alt="{E(p["name"])}"><div class="th">{th}</div></div><div>'
      f'<a href="/c/{E(p["category"])}.html">{E(cl)}</a><h1>{E(p["name"])}</h1><div class="pr">Rs {o}{mrp}{off}</div><p>Inclusive of taxes. Made to order.</p>'
      f'<a class="btn" href="/#buy-{E(p["id"])}">Buy now</a>{TRUST}<p>{E(short(p.get("description") or p["name"], 1200))}</p></div></div>'
      f'<h2>More {E(cl)}</h2><div class="g">{"".join(card(q) for q in rel)}</div></div>' + FOOT + '</body></html>')
    open(os.path.join(R, "p", p["id"] + ".html"), "w", encoding="utf-8").write(body)
# category pages
for k, lst in cats.items():
    cl = LABEL.get(k, k.title()); canon = f"{U}c/{k}.html"
    desc = f"Shop {cl.lower()} by ZELQIO: bold, India-inspired designs, printed on demand and shipped across India. {len(lst)} designs."
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": f"{cl} | ZELQIO", "url": canon,
          "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f'{U}p/{q["id"]}.html'} for i, q in enumerate(lst[:50])]}}
    grid = f'<div class="g">{"".join(card(q) for q in lst)}</div>'
    if k == "apparel":
        # group the long apparel list so ad and search visitors find tees / sweatshirts / hoodies fast
        def grp(n):
            n = n.lower()
            if re.search(r"kids|baby|romper", n): return "kids"
            if "sweatshirt" in n: return "sweatshirts"
            if "hoodie" in n: return "hoodies"
            if re.search(r"\bcap\b", n): return "caps"
            return "tees"
        SEC = [("tees", "T-shirts"), ("sweatshirts", "Sweatshirts"), ("hoodies", "Hoodies"), ("caps", "Caps"), ("kids", "Kids &amp; baby")]
        gl = {a: [q for q in lst if grp(q["name"]) == a] for a, _ in SEC}
        jump = '<p style="display:flex;flex-wrap:wrap;gap:8px 16px;font-weight:700">' + "".join(f'<a href="#{a}">{t} ({len(gl[a])})</a>' for a, t in SEC if gl[a]) + '</p>'
        grid = jump + "".join(f'<h2 id="{a}" style="scroll-margin-top:70px">{t}</h2><div class="g">{"".join(card(q) for q in gl[a])}</div>' for a, t in SEC if gl[a])
    body = (head(f"{CTITLE.get(k, cl)} | ZELQIO", desc, canon, lst[0]["_imgs"][0], f'<script type="application/ld+json">{json.dumps(ld)}</script>') +
      f'<div class="w"><h1>{E(cl)}</h1><p>{E(desc)}</p>{TRUST}{grid}</div>' + FOOT + '</body></html>')
    open(os.path.join(R, "c", k + ".html"), "w", encoding="utf-8").write(body)
# sitemap
urls = [(U, today, None), (U + "trending.html", today, None), (U + "shop.html", today, None)] + [(U + f, "2026-11-17", None) for f in ("contact.html", "terms.html", "privacy.html", "refund.html", "shipping.html")]
urls += [(f"{U}c/{k}.html", today, None) for k in cats]
urls += [(f'{U}p/{p["id"]}.html', (p.get("updatedAt") or today)[:10], p["_imgs"][0]) for p in P]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
for u, lm, im in urls:
    sm += f"<url><loc>{E(u)}</loc><lastmod>{lm}</lastmod>" + (f"<image:image><image:loc>{E(im)}</image:loc></image:image>" if im else "") + "</url>\n"
open(os.path.join(R, "sitemap.xml"), "w", encoding="utf-8").write(sm + "</urlset>\n")
def fid(i):
    if len(i) <= 50: return i
    return i[:41].rstrip('-') + '-' + hashlib.md5(i.encode()).hexdigest()[:8]
def ftitle(n):
    n = re.sub(r'^(ZELQIO\s+)+', '', n.strip(), flags=re.I)
    return short('ZELQIO ' + n, 150)
# Google Merchant feed (RSS 2.0)
fd = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>ZELQIO</title><link>https://zelqio.in/</link><description>ZELQIO products</description>\n'
for p in P:
    m, o = prices(p)
    fd += (f'<item><g:id>{E(fid(p["id"]))}</g:id><title>{E(ftitle(p["name"]))}</title><description>{E(short(p.get("description") or p["name"], 4900))}</description>'
           f'<link>{U}p/{E(p["id"])}.html</link><g:image_link>{E(p["_imgs"][0])}</g:image_link>' + "".join(f"<g:additional_image_link>{E(x)}</g:additional_image_link>" for x in p["_imgs"][1:6]) +
           f'<g:availability>in_stock</g:availability><g:price>{m}.00 INR</g:price>' + (f"<g:sale_price>{o}.00 INR</g:sale_price>" if o < m else "") +
           f'<g:brand>ZELQIO</g:brand><g:condition>new</g:condition><g:identifier_exists>no</g:identifier_exists><g:product_type>{E(LABEL.get(p["category"], p["category"]))}</g:product_type></item>\n')
open(os.path.join(R, "products.xml"), "w", encoding="utf-8").write(fd + "</channel></rss>\n")
# link-in-bio shop page for Instagram / Facebook visitors (zelqio.in/shop.html)
from urllib.parse import unquote as _uq
def thumb(u):
    m = re.match(r"^https://raw\.githubusercontent\.com/[^/]+/[^/]+/main/(.+)$", u or "")
    if m:
        t = "t/600/" + os.path.splitext(_uq(m.group(1)))[0].replace("/", "__") + ".webp"
        if os.path.exists(os.path.join(R, t)): return "/" + t
    return u
FB = "https://www.facebook.com/zelqio"
IG = "https://www.instagram.com/zelqio.in/"
items = []
for p in P:
    m, o = prices(p)
    items.append({"i": p["id"], "n": p["name"], "c": p["category"], "o": o, "m": m, "t": thumb(p["_imgs"][0]), "f": p["_imgs"][0]})
chips = '<button class="ch on" data-c="">All</button>' + "".join(f'<button class="ch" data-c="{E(k)}">{E(LABEL.get(k, k))}</button>' for k, v in sorted(cats.items(), key=lambda kv: -len(kv[1])))
SCSS = ('*{box-sizing:border-box}body{margin:0;background:#07070d;color:#f4f4fb;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
 '.hd{text-align:center;padding:26px 16px 8px;background:radial-gradient(circle at 15% 0,#3b1f7a 0,transparent 45%),radial-gradient(circle at 90% 10%,#6b1550 0,transparent 40%)}'
 '.lg{font-weight:900;letter-spacing:.22em;font-size:2.1rem;background:linear-gradient(90deg,#8b5cf6,#38bdf8,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent;text-decoration:none}'
 '.tl{color:#c9c9de;margin:6px 0 12px;font-size:.95rem}.tr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:.75rem;color:#c9c9de}.tr span{border:1px solid rgba(255,255,255,.16);border-radius:99px;padding:5px 10px}'
 '.ql{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:560px;margin:14px auto 0}.ql a{display:block;text-align:center;padding:12px;border-radius:14px;font-weight:700;text-decoration:none;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}.ql a.hi{background:linear-gradient(90deg,#a855f7,#ec4899);border:0}'
 '.bar{position:sticky;top:0;z-index:5;background:rgba(7,7,13,.94);backdrop-filter:blur(10px);padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.1)}'
 '.bar input{width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font-size:1rem}'
 '.chs{display:flex;gap:8px;overflow-x:auto;margin-top:8px;scrollbar-width:none}.ch{flex:none;border:1px solid rgba(255,255,255,.18);background:transparent;color:#f4f4fb;border-radius:99px;padding:7px 13px;font-size:.85rem;cursor:pointer}.ch.on{background:#f4f4fb;color:#07070d}'
 '.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;padding:12px;max-width:1100px;margin:0 auto}'
 '.c{border:1px solid rgba(255,255,255,.12);border-radius:16px;overflow:hidden;background:rgba(255,255,255,.05);display:flex;flex-direction:column}'
 '.c a.im{display:block;aspect-ratio:1;background:#17172a}.c img{width:100%;height:100%;object-fit:cover;display:block}'
 '.c .b{padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;flex:1}.c .n{font-size:.85rem;line-height:1.3;color:#f4f4fb;text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
 '.c .p{font-weight:800}.c .p s{color:#9a9ab5;font-weight:400;font-size:.8rem;margin-left:4px}.c .p em{font-style:normal;color:#3ee08f;font-size:.75rem;margin-left:4px}'
 '.c .by{margin-top:auto;display:block;text-align:center;padding:10px;border-radius:12px;background:linear-gradient(90deg,#00e5ff,#7c5cff,#ff3ec9);color:#07070d;font-weight:800;text-decoration:none}'
 '.no{text-align:center;color:#9a9ab5;padding:30px;display:none}.ft{text-align:center;color:#9a9ab5;font-size:.85rem;padding:26px 16px 60px;border-top:1px solid rgba(255,255,255,.1)}.ft a{color:#c9c9de;margin:0 8px}')
SJS = ('var D=JSON.parse(document.getElementById("pd").textContent),g=document.getElementById("g"),q=document.getElementById("q"),cur="",no=document.getElementById("no");'
 'var Q=location.search?location.search:"?utm_source=social&utm_medium=bio";'
 'function e(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;"}[c]})}'
 'function r(){var t=q.value.trim().toLowerCase(),h="",n=0;D.forEach(function(p){if(cur&&p.c!==cur)return;if(t&&p.n.toLowerCase().indexOf(t)<0)return;n++;'
 'var off=p.m>p.o?"<s>Rs "+p.m+"</s><em>"+Math.round((p.m-p.o)*100/p.m)+"% off</em>":"";'
 'h+=\'<div class="c"><a class="im" href="/p/\'+e(p.i)+\'.html"><img loading="lazy" src="\'+e(p.t)+\'" data-f="\'+e(p.f)+\'" alt="\'+e(p.n)+\'" onerror="if(this.dataset.f&&this.src!==this.dataset.f)this.src=this.dataset.f"></a><div class="b"><a class="n" href="/p/\'+e(p.i)+\'.html">\'+e(p.n)+\'</a><div class="p">Rs \'+p.o+off+\'</div><a class="by" href="/\'+Q+\'#buy-\'+e(p.i)+\'">Buy now</a></div></div>\'});'
 'g.innerHTML=h;no.style.display=n?"none":"block"}'
 'q.addEventListener("input",r);[].forEach.call(document.querySelectorAll(".ch"),function(b){b.onclick=function(){cur=cur===b.dataset.c?"":b.dataset.c;[].forEach.call(document.querySelectorAll(".ch"),function(x){x.classList.toggle("on",x.dataset.c===cur)});r()}});r();')
sp = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
 '<title>Shop ZELQIO | Tap, pay with UPI, done</title><meta name="description" content="Shop every ZELQIO design in one place: tees, hoodies, mugs, desk mats, cushions, totes and gifts. One-tap Buy now with UPI, cards or netbanking. Made to order in India.">'
 f'<link rel="canonical" href="{U}shop.html"><meta property="og:title" content="Shop ZELQIO"><meta property="og:image" content="{U}Gemini_Generated_Image_5d1f65d1f65d1f65.png"><meta property="og:url" content="{U}shop.html">'
 f'<link rel="icon" href="/logo-192.png"><script src="/track.js" async></script><style>{SCSS}</style></head><body>'
 '<div class="hd"><a class="lg" href="/">ZELQIO</a><div class="tl">Desi designs for your everyday. Tap <b>Buy now</b>, pay with UPI, done.</div>'
 '<div class="tr"><span>UPI · Cards · Netbanking</span><span>Sign in with Google</span><span>Ships pan-India</span><span>Free replacement if damaged</span></div>'
 '<div class="ql"><a class="hi" href="/trending.html">🔥 Trending now</a><a href="/">🛍️ Full store</a><a href="/orders.html">📦 Track my order</a><a href="mailto:hello@zelqio.in">✉️ hello@zelqio.in</a></div></div>'
 f'<div class="bar"><input id="q" type="search" placeholder="Search tees, mugs, desk mats…" aria-label="Search products"><div class="chs">{chips}</div></div>'
 '<div class="g" id="g"></div><div class="no" id="no">No match. Try another word.</div>'
 f'<div class="ft">Questions? Email <a href="mailto:hello@zelqio.in">hello@zelqio.in</a><br><br><a href="{FB}">Facebook</a><a href="{IG}">Instagram</a><a href="/shipping.html">Shipping</a><a href="/refund.html">Refunds</a><a href="/privacy.html">Privacy</a></div>'
 '<script type="application/json" id="pd">' + json.dumps(items, ensure_ascii=False).replace("</", "<\\/") + '</script><script>' + SJS + '</script></body></html>')
open(os.path.join(R, "shop.html"), "w", encoding="utf-8").write(sp)
# home page block
ix = open(os.path.join(R, "index.html"), encoding="utf-8").read()
blk = ('<!--SEO-START--><section class="rv" id="seo" style="max-width:1040px;margin:0 auto;padding:30px 22px"><style>#seo h2{margin:0 0 12px}#seo .ts{display:flex;flex-wrap:wrap;gap:8px 18px;color:#c9c9de;font-size:.88rem;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:10px 14px;margin:0 0 22px}'
       '#seo .cl{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}#seo .cl a{padding:8px 14px;border:1px solid rgba(255,255,255,.18);border-radius:999px;color:#f4f4fb;text-decoration:none;font-size:.9rem}'
       '#seo .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}#seo .c{display:block;text-decoration:none;color:#f4f4fb;border:1px solid rgba(255,255,255,.12);border-radius:12px;overflow:hidden}'
       '#seo .c img{width:100%;aspect-ratio:1;object-fit:cover;display:block}#seo .c span{display:block;padding:7px 9px;font-size:.82rem}#seo .c b{color:#00e5ff}</style>'
       + TRUST.replace('class="ts"', 'class="ts"') + '<h2>Shop by category</h2><div class="cl">' +
       "".join(f'<a href="/c/{k}.html">{E(LABEL.get(k, k))} ({len(v)})</a>' for k, v in sorted(cats.items(), key=lambda kv: -len(kv[1]))) +
       '</div><h2>New designs</h2><div class="g">' + "".join(card(p) for p in P[:12]) + '</div></section><!--SEO-END-->')
ix = re.sub(r"<!--SEO-START-->.*?<!--SEO-END-->", "", ix, flags=re.S)
ix = ix.replace('<section id="about"', blk + '\n<section id="about"', 1)
open(os.path.join(R, "index.html"), "w", encoding="utf-8").write(ix)
print("products", len(P), "categories", len(cats), "sitemap urls", len(urls))
