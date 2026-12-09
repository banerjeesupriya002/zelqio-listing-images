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
E = lambda s: html.escape(str(s or ""), quote=True)
ab = lambda s: s if re.match(r"^https?:", s or "") else U + (s or "")
def prices(p):
    m = float(p.get("mrp") or p.get("price") or 0)
    o = float(p["offerPrice"]) if p.get("offerPrice") else round(m * (1 - disc / 100))
    return int(m), int(o)
P = [p for p in d["products"] if not p.get("hidden") and p.get("id") and p.get("name")]
for p in P:
    p["_imgs"] = [ab(x) for x in ([p.get("image")] + (p.get("images") or [])) if x][:8]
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
FOOT = ('<div class="ft"><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="/refund.html">Refund &amp; Cancellation</a><a href="/shipping.html">Shipping</a><a href="/orders.html">My orders</a><a href="/contact.html">Contact</a>'
 '<div style="margin-top:10px">&copy; ZELQIO. A brand operated by Monamaa Ventures LLP, Kolkata, West Bengal, India.</div></div>'
 '<a id="wa" href="#" rel="noopener" target="_blank">Chat on WhatsApp</a><script src="/config.js"></script><script>var C=window.ZCFG||{},n=String(C.supportPhone||"").replace(/\\D/g,"");if(n){var a=document.getElementById("wa");a.href="https://wa.me/"+(n.length==10?"91"+n:n)+"?text="+encodeURIComponent("Hi ZELQIO, I have a question"+(document.title?" about: "+document.title.split("|")[0].trim():""));a.style.display="block"}</script>')
def head(title, desc, canon, img, extra=""):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
     f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{canon}"><meta name="robots" content="index,follow,max-image-preview:large">'
     f'<meta property="og:type" content="website"><meta property="og:site_name" content="ZELQIO"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{E(img)}">'
     f'<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/logo-192.png">{extra}<style>{CSS}</style></head><body>'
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
      f'<a class="btn" href="/#{E(p["id"])}">Buy now</a>{TRUST}<p>{E(short(p.get("description") or p["name"], 1200))}</p></div></div>'
      f'<h2>More {E(cl)}</h2><div class="g">{"".join(card(q) for q in rel)}</div></div>' + FOOT + '</body></html>')
    open(os.path.join(R, "p", p["id"] + ".html"), "w", encoding="utf-8").write(body)
# category pages
for k, lst in cats.items():
    cl = LABEL.get(k, k.title()); canon = f"{U}c/{k}.html"
    desc = f"Shop {cl.lower()} by ZELQIO: bold, India-inspired designs, printed on demand and shipped across India. {len(lst)} designs."
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": f"{cl} | ZELQIO", "url": canon,
          "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f'{U}p/{q["id"]}.html'} for i, q in enumerate(lst[:50])]}}
    body = (head(f"{cl} | ZELQIO - Made in India", desc, canon, lst[0]["_imgs"][0], f'<script type="application/ld+json">{json.dumps(ld)}</script>') +
      f'<div class="w"><h1>{E(cl)}</h1><p>{E(desc)}</p>{TRUST}<div class="g">{"".join(card(q) for q in lst)}</div></div>' + FOOT + '</body></html>')
    open(os.path.join(R, "c", k + ".html"), "w", encoding="utf-8").write(body)
# sitemap
urls = [(U, today, None), (U + "trending.html", today, None)] + [(U + f, "2026-11-17", None) for f in ("contact.html", "terms.html", "privacy.html", "refund.html", "shipping.html")]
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
