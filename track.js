/* ZELQIO tracking: one file, loaded by every page.
   Fill an ID below to switch that platform on. Leave it "" to keep it off.
   Events sent: page_view, view_item (product pages), add_to_cart, begin_checkout, purchase. */
(function () {
  var Z = window.ZT_IDS = {
    googleAds: "AW-386474502",                              // Google Ads account tag
    googleAdsPurchase: "AW-386474502/DyVwCNbhuc8dEIbEpLgB", // "ZELQIO Purchase" conversion
    ga4: "G-086GSCVMPB", // Google Analytics 4 (property ZELQIO.in)
    metaPixel: "2256627245259016", // Meta pixel "ZELQIO website" (business Zelqio)
    clarity: ""     // Microsoft Clarity project ID (heatmaps, visitor behaviour)
  };

  function load(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }

  /* Google (Ads + Analytics share one gtag) */
  var gid = Z.ga4 || Z.googleAds;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (gid) {
    load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gid));
    gtag("js", new Date());
    if (Z.googleAds) gtag("config", Z.googleAds);
    if (Z.ga4) gtag("config", Z.ga4);
  }

  /* Meta pixel */
  if (Z.metaPixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", Z.metaPixel);
    fbq("track", "PageView");
  }

  /* Microsoft Clarity */
  if (Z.clarity) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y) })(window, document, "clarity", "script", Z.clarity);
  }


  /* Own analytics: anonymous events into the "ZELQIO site events" Google Sheet (via a Google Form).
     No names, emails, phone numbers or addresses are ever sent. Owner can opt out once with ?zq_ignore=1 */
  var ZF = "https://docs.google.com/forms/d/e/1FAIpQLSfUZQGfeUnBa316z9fh7wTX7wyRDOmYCtEhAn44B043FcNAtw/formResponse", ZE = "entry.1998388976";
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };
  var SS = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch (e) { return null } };
  var rid = function () { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4) };
  var q = new URLSearchParams(location.search);
  if (q.get("zq_ignore") === "1") LS("zq_ignore", "1");
  if (q.get("zq_ignore") === "0") LS("zq_ignore", "0");
  var OFF = LS("zq_ignore") === "1" || navigator.webdriver || /bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent) || /^\/(admin|publish)\.html/.test(location.pathname);
  var vid = LS("zq_vid"), isNew = 0;
  if (!vid) { vid = rid(); LS("zq_vid", vid); isNew = 1 }
  var sid = SS("zq_sid"), src = SS("zq_src");
  if (!sid) {
    sid = rid(); SS("zq_sid", sid);
    var ref = "", rh = ""; try { if (document.referrer) { rh = new URL(document.referrer).hostname; ref = rh.indexOf("zelqio.in") >= 0 ? "" : rh } } catch (e) {}
    var s = q.get("utm_source") || ((q.get("gclid") || q.get("gbraid") || q.get("wbraid") || q.get("gad_source")) ? "google" : q.get("fbclid") ? "facebook" : "") || (ref ? ref.replace(/^www\.|^l\.|^m\.|^lm\./, "") : "direct");
    var m = q.get("utm_medium") || ((q.get("gclid") || q.get("gbraid") || q.get("wbraid") || q.get("gad_source")) ? "cpc" : q.get("fbclid") ? "social" : ref ? (/google|bing|yahoo|duckduckgo/.test(ref) ? "organic" : "referral") : "none");
    src = JSON.stringify({ s: s, m: m, c: q.get("utm_campaign") || "", l: location.pathname });
    SS("zq_src", src); SS("zq_new", String(isNew));
  }
  var SRC = {}; try { SRC = JSON.parse(src || "{}") } catch (e) {}
  var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : /iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : "desktop";
  function send(ev, p) {
    if (OFF) return;
    p = p || {};
    var o = { t: new Date().toISOString(), v: vid, s: sid, n: +(SS("zq_new") || 0), e: ev, p: location.pathname, src: SRC.s || "", med: SRC.m || "", cmp: SRC.c || "", land: SRC.l || "", d: dev };
    if (p.items && p.items.length) o.i = p.items.map(function (x) { return String(x.item_id) + "x" + (x.quantity || 1) }).join(",");
    if (p.value != null) o.val = Math.round(+p.value || 0);
    if (p.transaction_id) o.oid = String(p.transaction_id);
    if (p.sec != null) o.sec = p.sec; if (p.sc != null) o.sc = p.sc;
    var body = new URLSearchParams(); body.append(ZE, JSON.stringify(o));
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(ZF, body))) fetch(ZF, { method: "POST", mode: "no-cors", body: body, keepalive: true }) } catch (e) {}
  }
  window.ztLog = send;
  /* If Chrome pre-loads the page before the visitor opens it, wait until it is actually shown */
  function whenShown(fn) { if (document.prerendering) document.addEventListener("prerenderingchange", fn, { once: true }); else fn() }
  whenShown(function () { send("page_view") });
  /* time on page (visible seconds) and scroll depth, sent once when the visitor leaves */
  var vis = 0, last = document.visibilityState === "visible" ? Date.now() : 0, maxSc = 0, sentLeave = false;
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") last = Date.now(); else { if (last) vis += Date.now() - last; last = 0; leave() } });
  addEventListener("scroll", function () { var h = document.documentElement; var sc = Math.round((h.scrollTop + innerHeight) / Math.max(1, h.scrollHeight) * 100); if (sc > maxSc) maxSc = Math.min(100, sc) }, { passive: true });
  addEventListener("pagehide", leave);
  function leave() { if (sentLeave) return; if (last) { vis += Date.now() - last; last = Date.now() } sentLeave = true; send("page_leave", { sec: Math.round(vis / 1000), sc: maxSc }) }

  var META = { view_item: "ViewContent", add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", purchase: "Purchase" };

  /* zt("purchase", {value: 705, currency: "INR", transaction_id: "...", items: [{item_id, item_name, price, quantity}]}) */
  window.zt = function (ev, p) {
    p = p || {};
    try { send(ev, p) } catch (e) {}
    try {
      if (gid) gtag("event", ev, p);
      if (ev === "purchase" && Z.googleAdsPurchase) {
        gtag("event", "conversion", { send_to: Z.googleAdsPurchase, value: p.value || 0, currency: p.currency || "INR", transaction_id: p.transaction_id || "" });
      }
      if (Z.metaPixel && window.fbq && META[ev]) {
        var ids = (p.items || []).map(function (i) { return String(i.item_id); });
        fbq("track", META[ev], { value: p.value || 0, currency: p.currency || "INR", content_ids: ids, content_type: "product", num_items: (p.items || []).length || undefined },
          ev === "purchase" && p.transaction_id ? { eventID: String(p.transaction_id) } : undefined);
      }
    } catch (e) {}
  };

  /* Product pages (/p/<slug>.html): send view_item automatically */
  var m = location.pathname.match(/^\/p\/([^\/]+)\.html$/);
  if (m) {
    var price = 0;
    try { var ld = document.querySelector('script[type="application/ld+json"]'); var j = ld && JSON.parse(ld.textContent); var o = j && (j.offers || (j["@graph"] || []).map(function (x) { return x.offers }).filter(Boolean)[0]); price = +(o && (o.price || (o[0] && o[0].price))) || 0 } catch (e) {}
    var name = (document.querySelector("h1") || {}).textContent || m[1];
    whenShown(function () { window.zt("view_item", { value: price, currency: "INR", items: [{ item_id: m[1], item_name: name.trim(), price: price, quantity: 1 }] }) });
  }
})();
