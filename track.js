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

  var META = { view_item: "ViewContent", add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", purchase: "Purchase" };

  /* zt("purchase", {value: 705, currency: "INR", transaction_id: "...", items: [{item_id, item_name, price, quantity}]}) */
  window.zt = function (ev, p) {
    p = p || {};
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
    window.zt("view_item", { value: price, currency: "INR", items: [{ item_id: m[1], item_name: name.trim(), price: price, quantity: 1 }] });
  }
})();
