/* ============================================================
   KYKK Studio — Free Discount & Free Shipping Profit Calculator
   /discount-margin/ · English · USD · Etsy / Shopify presets
   Every calculation runs in the browser. Nothing is stored or sent.

   TODO_PRODUCT_URL
   ------------------------------------------------------------------
   "Etsy & Shopify Seller Profit OS 2027" ($12.99) is not published yet.
   Change the single constant below to the live product URL when it is
   (for example "https://payhip.com/b/XXXXX"). It rewrites every link
   marked with data-todo-product-url in index.html at load time.
   ============================================================ */
(function () {
  "use strict";

  var TODO_PRODUCT_URL = "https://payhip.com/kykkstudio";

  var PRESETS = {
    etsy: { pct: 9.5, fixed: 0.45 },
    shopify: { pct: 2.9, fixed: 0.30 },
    custom: { pct: 8.0, fixed: 0.30 }
  };

  var DEFAULTS = {
    preset: "etsy",
    price: 38,
    cogs: 11.5,
    shipCost: 5.5,
    shipCharged: 5.5,
    adCost: 4,
    monthlyOrders: 150,
    discount: 20,
    freeShipping: true,
    feePct: 8.0,
    feeFixed: 0.30
  };

  var state = { preset: DEFAULTS.preset };

  function clamp(v, lo, hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  }

  function safeNum(v) {
    var n = typeof v === "number" ? v : parseFloat(v);
    if (!isFinite(n)) return 0;
    return n;
  }

  /* ---------- Pure calculation (exposed for tests) ---------- */
  function compute(raw) {
    var r = raw || {};
    var price = clamp(safeNum(r.price), 0, 1e9);
    var cogs = clamp(safeNum(r.cogs), 0, 1e9);
    var shipCost = clamp(safeNum(r.shipCost), 0, 1e9);
    var shipCharged = clamp(safeNum(r.shipCharged), 0, 1e9);
    var feePct = clamp(safeNum(r.feePct), 0, 100);
    var feeFixed = clamp(safeNum(r.feeFixed), 0, 1e6);
    var discount = clamp(safeNum(r.discount), 0, 50);
    var freeShipping = !!r.freeShipping;
    var adCost = clamp(safeNum(r.adCost), 0, 1e9);
    var monthlyOrders = Math.floor(clamp(safeNum(r.monthlyOrders), 0, 1e7));

    var regularShipCharged = shipCharged;
    var promoShipCharged = freeShipping ? 0 : shipCharged;
    var regularRevenue = price + regularShipCharged;
    var promoItemPrice = price * (100 - discount) / 100;
    var promoRevenue = promoItemPrice + promoShipCharged;

    var regularFee = regularRevenue * feePct / 100 + feeFixed;
    var promoFee = promoRevenue * feePct / 100 + feeFixed;

    var regularProfit = regularRevenue - cogs - shipCost - regularFee - adCost;
    var promoProfit = promoRevenue - cogs - shipCost - promoFee - adCost;

    var regularMarginPct = regularRevenue > 0 ? (regularProfit / regularRevenue) * 100 : 0;
    var promoMarginPct = promoRevenue > 0 ? (promoProfit / promoRevenue) * 100 : 0;

    var regularMonthly = regularProfit * monthlyOrders;
    var promoMonthly = promoProfit * monthlyOrders;

    var hasPromo = discount > 0 || freeShipping;
    var status;
    if (price <= 0) {
      status = "empty";
    } else if (promoProfit < -0.005) {
      status = "loss";
    } else if (Math.abs(promoProfit) <= 0.005) {
      status = "zero";
    } else if (!hasPromo) {
      status = "safe";
    } else if (promoMarginPct < 10) {
      status = "thin";
    } else if (promoMarginPct < 20 || promoProfit < regularProfit * 0.8) {
      status = "squeeze";
    } else {
      status = "safe";
    }

    var extraPct = null;
    var requiredOrders = null;
    var extraOrders = null;
    if (promoProfit > 0 && regularProfit > 0) {
      extraPct = (regularProfit / promoProfit - 1) * 100;
      requiredOrders = monthlyOrders > 0 ? Math.ceil((regularMonthly / promoProfit) - 1e-9) : 0;
      extraOrders = monthlyOrders > 0 ? Math.max(0, requiredOrders - monthlyOrders) : 0;
    }

    return {
      price: price,
      cogs: cogs,
      shipCost: shipCost,
      shipCharged: shipCharged,
      feePct: feePct,
      feeFixed: feeFixed,
      discount: discount,
      freeShipping: freeShipping,
      adCost: adCost,
      monthlyOrders: monthlyOrders,
      hasPromo: hasPromo,
      regularShipCharged: regularShipCharged,
      promoShipCharged: promoShipCharged,
      regularRevenue: regularRevenue,
      promoItemPrice: promoItemPrice,
      promoRevenue: promoRevenue,
      regularFee: regularFee,
      promoFee: promoFee,
      regularProfit: regularProfit,
      promoProfit: promoProfit,
      regularMarginPct: regularMarginPct,
      promoMarginPct: promoMarginPct,
      regularMonthly: regularMonthly,
      promoMonthly: promoMonthly,
      extraPct: extraPct,
      requiredOrders: requiredOrders,
      extraOrders: extraOrders,
      status: status
    };
  }

  /* ---------- Formatting (USD / en-US) ---------- */
  function roundTo(n, digits) {
    var f = Math.pow(10, digits);
    var sign = n < 0 ? -1 : 1;
    // +1e-9 absorbs binary floating-point ties (e.g. 1655.9249999999997 -> 1655.93)
    var r = Math.round(Math.abs(n) * f + 1e-9) / f;
    r = sign * r;
    if (Object.is(r, -0)) r = 0;
    return r;
  }

  function fmtMoney(n) {
    var r = roundTo(n, 2);
    var neg = r < 0;
    return (neg ? "-$" : "$") + Math.abs(r).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function fmtSignedMoney(n) {
    var r = roundTo(n, 2);
    return r > 0 ? "+" + fmtMoney(r) : fmtMoney(r);
  }

  function fmtPct(n, digits) {
    var d = digits == null ? 1 : digits;
    var v = roundTo(n, d);
    return v.toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    }) + "%";
  }

  function fmtSignedPct(n, digits) {
    var d = digits == null ? 1 : digits;
    var v = roundTo(n, d);
    return (v > 0 ? "+" : "") + fmtPct(v, d);
  }

  function fmtInt(n) {
    var r = Math.round(n);
    if (Object.is(r, -0)) r = 0;
    return r.toLocaleString("en-US");
  }

  /* ---------- DOM rendering ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var els = {};
  var presetBtns = [];

  function readInputs() {
    var preset = state.preset;
    var feePct = preset === "custom" ? els.feePct.value : PRESETS[preset].pct;
    var feeFixed = preset === "custom" ? els.feeFixed.value : PRESETS[preset].fixed;
    return {
      price: els.price.value,
      cogs: els.cogs.value,
      shipCost: els.shipCost.value,
      shipCharged: els.shipCharged.value,
      feePct: feePct,
      feeFixed: feeFixed,
      discount: els.discountNum.value,
      freeShipping: els.freeShip.checked,
      adCost: els.adCost.value,
      monthlyOrders: els.monthlyOrders.value
    };
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function badgeFor(status) {
    if (status === "safe") return { cls: "badge--safe", text: "MARGIN HEALTHY" };
    if (status === "squeeze") return { cls: "badge--squeeze", text: "MARGIN SQUEEZE" };
    if (status === "thin") return { cls: "badge--thin", text: "THIN MARGIN — DANGER" };
    if (status === "zero") return { cls: "badge--loss", text: "BREAKING EVEN — $0 PROFIT" };
    if (status === "empty") return { cls: "badge--empty", text: "WAITING FOR NUMBERS" };
    return { cls: "badge--loss", text: "LOSING MONEY ON EVERY SALE" };
  }

  function segColor(key) {
    switch (key) {
      case "cogs": return "#2f9484";
      case "ship": return "#7fc8bb";
      case "fee": return "#e3ab4b";
      case "ad": return "#d9774c";
      case "profit": return "#33b58a";
      case "loss": return "#e0503c";
      default: return "#888";
    }
  }

  function clsFor(n) {
    if (n < -0.0001) return "neg";
    if (n > 0.0001) return "pos";
    return "";
  }

  function promoTagText(m) {
    var parts = [];
    if (m.discount > 0) parts.push(Math.round(m.discount) + "% OFF");
    if (m.freeShipping) parts.push("FREE SHIPPING");
    return parts.length ? parts.join(" + ") : "NO PROMO";
  }

  function freeShipNoteText(m) {
    if (!m.freeShipping) {
      return m.shipCharged > 0
        ? "Free Shipping is OFF — the buyer still pays " + fmtMoney(m.shipCharged) + " shipping."
        : "Free Shipping is OFF — and you charge $0 shipping, so shipping is already on you.";
    }
    return m.shipCharged > 0
      ? "Free Shipping is ON — the " + fmtMoney(m.shipCharged) + " shipping you usually charge is waived in this promo."
      : "Free Shipping is ON, but you already charge $0 shipping — no extra effect.";
  }

  function updateFeeSummary(m) {
    var key = state.preset;
    if (key === "etsy") {
      els.feeSummary.innerHTML = "Etsy fees: 6.5% transaction + 3% + $0.25 payment processing + $0.20 listing = <strong>9.5% + $0.45 per order</strong>" +
        '<span class="fee-extra">Offsite Ads (15%) and taxes are not included — switch to Custom to add them.</span>';
    } else if (key === "shopify") {
      els.feeSummary.innerHTML = "Shopify fees: 2.9% + $0.30 per order <strong>(2.9% card rate + $0.30)</strong>" +
        '<span class="fee-extra">Shopify Basic with Shopify Payments (US). Other plans and regions differ — switch to Custom.</span>';
    } else {
      els.feeSummary.innerHTML = "Custom fees: <strong>" + esc(fmtPct(m.feePct)) + " + " + esc(fmtMoney(m.feeFixed)) + " per order</strong>" +
        '<span class="fee-extra">Applied to the item price plus any shipping the buyer pays.</span>';
    }
  }

  function buildChart(m) {
    var W = 660, X0 = 14, BAR_W = W - X0 * 2, H = 164, BH = 32;
    var rows = [
      { label: "Regular — " + fmtMoney(m.regularRevenue) + " revenue", y: 36, revenue: m.regularRevenue, fee: m.regularFee, profit: m.regularProfit },
      { label: "Promo — " + fmtMoney(m.promoRevenue) + " revenue", y: 118, revenue: m.promoRevenue, fee: m.promoFee, profit: m.promoProfit }
    ];
    var maxTotal = 1;
    rows.forEach(function (r) {
      r.total = r.revenue + Math.max(0, -r.profit);
      if (r.total > maxTotal) maxTotal = r.total;
    });

    function drawRow(r) {
      var out = "";
      out += '<text x="' + X0 + '" y="' + (r.y - 10) + '" fill="#f6e3bd" font-size="13" font-weight="700" font-family="inherit">' + esc(r.label) + "</text>";
      var segs = [
        { key: "cogs", val: m.cogs },
        { key: "ship", val: m.shipCost },
        { key: "fee", val: r.fee },
        { key: "ad", val: m.adCost }
      ];
      var x = X0;
      var xRevenueEnd = X0 + (r.revenue / maxTotal) * BAR_W;
      segs.forEach(function (s) {
        if (s.val <= 0.0001) return;
        var w = (s.val / maxTotal) * BAR_W;
        var col = segColor(s.key);
        var darkText = (s.key === "fee" || s.key === "ad" || s.key === "ship");
        out += '<rect x="' + x.toFixed(2) + '" y="' + r.y + '" width="' + w.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + col + '"/>';
        if (w >= 46 && (x + w) <= xRevenueEnd + 0.5) {
          out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (r.y + 20.5) + '" text-anchor="middle" fill="' + (darkText ? "#0b262c" : "#ffffff") + '" font-size="11.5" font-weight="700" font-family="inherit">' + esc(fmtMoney(s.val)) + "</text>";
        }
        x += w;
      });
      if (r.profit >= 0) {
        var pw = (r.profit / maxTotal) * BAR_W;
        if (pw > 0.0001) {
          out += '<rect x="' + x.toFixed(2) + '" y="' + r.y + '" width="' + pw.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + segColor("profit") + '"/>';
          if (pw >= 46) {
            out += '<text x="' + (x + pw / 2).toFixed(2) + '" y="' + (r.y + 20.5) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="inherit">' + esc(fmtMoney(r.profit)) + "</text>";
          }
        }
      } else {
        var lw = X0 + (r.total / maxTotal) * BAR_W - xRevenueEnd;
        if (lw > 0.5) {
          out += '<line x1="' + xRevenueEnd.toFixed(2) + '" y1="' + (r.y - 5) + '" x2="' + xRevenueEnd.toFixed(2) + '" y2="' + (r.y + BH + 5) + '" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>';
          out += '<rect x="' + xRevenueEnd.toFixed(2) + '" y="' + r.y + '" width="' + lw.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + segColor("loss") + '"/>';
          if (lw >= 44) {
            out += '<text x="' + (xRevenueEnd + lw / 2).toFixed(2) + '" y="' + (r.y + 20.5) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="inherit">' + esc(fmtMoney(r.profit)) + "</text>";
          }
        }
      }
      return out;
    }

    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Regular vs promo order cost breakdown">' +
      rows.map(drawRow).join("") + "</svg>";
  }

  function breakdownRows(m, isPromo) {
    var rows = [];
    rows.push({
      key: "price",
      k: isPromo ? "Discounted item price" : "Item price",
      v: isPromo ? m.promoItemPrice : m.price,
      plain: true
    });
    rows.push({
      key: "shipRev",
      k: (isPromo && m.freeShipping) ? "Shipping charged (free)" : "Shipping charged",
      v: isPromo ? m.promoShipCharged : m.regularShipCharged,
      plain: true
    });
    rows.push({
      key: "revenue",
      k: "Revenue",
      v: isPromo ? m.promoRevenue : m.regularRevenue,
      plain: true,
      sub: true
    });
    rows.push({ key: "cogs", k: "COGS", v: -m.cogs });
    rows.push({ key: "ship", k: "Actual shipping", v: -m.shipCost });
    rows.push({
      key: "fee",
      k: "Platform fee (" + fmtPct(m.feePct) + " + " + fmtMoney(m.feeFixed) + ")",
      v: -(isPromo ? m.promoFee : m.regularFee)
    });
    rows.push({ key: "ad", k: "Ad cost", v: -m.adCost });
    var profit = isPromo ? m.promoProfit : m.regularProfit;
    rows.push({ key: profit >= 0 ? "profit" : "loss", k: "Net profit", v: profit, isMargin: true });

    return rows.map(function (r) {
      var neg = r.v < -0.0001;
      var dotKey = r.isMargin ? (neg ? "loss" : "profit") : r.key;
      var dot = (r.key === "price" || r.key === "shipRev" || r.key === "revenue") ? "" : '<span class="bd-dot" style="background:' + segColor(dotKey) + '"></span>';
      var val = r.plain ? fmtMoney(r.v) : fmtSignedMoney(r.v);
      if (r.isMargin && r.v > 0) val = fmtMoney(r.v);
      return '<div class="bd-row' + (r.isMargin ? " is-margin" : "") + (r.sub ? " is-sub" : "") + (neg ? " neg" : "") + (r.isMargin && neg ? " neg" : "") + '">' +
        '<span class="k">' + dot + "<span>" + esc(r.k) + "</span></span>" +
        "<span>" + esc(val) + "</span></div>";
    }).join("");
  }

  function render() {
    var m = compute(readInputs());
    var panel = els.resultPanel;
    var badge = badgeFor(m.status);

    els.resultBadge.className = "badge " + badge.cls;
    els.badgeText.textContent = badge.text;
    panel.classList.toggle("is-empty", m.status === "empty");
    els.freeShipToggle.classList.toggle("is-on", m.freeShipping);
    els.freeShipNote.textContent = freeShipNoteText(m);
    els.promoTag.textContent = promoTagText(m);
    updateFeeSummary(m);

    if (m.status === "empty") {
      els.regularProfit.textContent = "—";
      els.regularProfit.className = "mcard-value num";
      els.regularPct.textContent = "—";
      els.promoProfit.textContent = "—";
      els.promoProfit.className = "mcard-value num";
      els.promoPct.textContent = "—";
      els.promoCard.className = "mcard is-event";
      els.deltaLine.textContent = "";
      els.shockBox.className = "shock";
      els.shockMain.textContent = "Enter a product price above $0 to start.";
      els.shockSub.textContent = "";
      els.miniRegularMonthly.textContent = "—";
      els.miniRegularMonthly.className = "mini-value num";
      els.miniPromoMonthly.textContent = "—";
      els.miniPromoMonthly.className = "mini-value num";
      els.miniNeed.textContent = "—";
      els.miniNeed.className = "mini-value num";
      els.chartSvg.innerHTML = "";
      els.bdRegular.innerHTML = "";
      els.bdPromo.innerHTML = "";
      return;
    }

    /* Per-order profit cards */
    els.regularProfit.textContent = fmtMoney(m.regularProfit);
    els.regularProfit.className = "mcard-value num " + clsFor(m.regularProfit);
    els.regularPct.textContent = "Margin " + fmtPct(m.regularMarginPct);

    els.promoProfit.textContent = fmtMoney(m.promoProfit);
    els.promoProfit.className = "mcard-value num " + clsFor(m.promoProfit);
    els.promoPct.textContent = "Margin " + fmtPct(m.promoMarginPct);
    els.promoCard.className = "mcard is-event" + (m.status === "loss" ? " is-loss" : (m.status === "thin" ? " is-thin" : ""));

    /* Change vs regular */
    if (Math.abs(m.regularProfit) > 0.0001) {
      var diff = m.promoProfit - m.regularProfit;
      if (Math.abs(diff) < 0.005) {
        els.deltaLine.textContent = "Profit per order: same as regular (" + fmtMoney(m.promoProfit) + ")";
      } else {
        var diffPct = (diff / Math.abs(m.regularProfit)) * 100;
        els.deltaLine.textContent = "Profit per order: " + fmtSignedMoney(diff) + " (" + fmtSignedPct(diffPct) + ") vs regular";
      }
    } else {
      els.deltaLine.textContent = "";
    }

    /* Shock diagnosis */
    els.shockBox.className = "shock" +
      (m.status === "loss" ? " shock--loss" : (m.status === "thin" ? " shock--thin" : (m.status === "squeeze" ? " shock--squeeze" : "")));

    if (m.status === "loss") {
      if (m.regularProfit <= 0.0001) {
        els.shockMain.innerHTML = "Every sale already loses <span class=\"em\">" + esc(fmtMoney(Math.abs(m.promoProfit))) + "</span> — your price is below cost before any promo.";
        els.shockSub.textContent = "COGS, shipping, fees and ad cost add up to " + fmtMoney(m.promoRevenue + Math.abs(m.promoProfit)) + " per order.";
      } else {
        els.shockMain.innerHTML = "Every sale now loses <span class=\"em\">" + esc(fmtMoney(Math.abs(m.promoProfit))) + "</span> — you can't sell your way out of a negative margin.";
        els.shockSub.textContent = "Regular net profit was " + fmtMoney(m.regularProfit) + " per order. At " + fmtInt(m.monthlyOrders) + " orders/month this promo loses " + fmtMoney(Math.abs(m.promoMonthly)) + " every month.";
      }
    } else if (m.status === "zero") {
      els.shockMain.innerHTML = "Every sale now breaks even — <span class=\"em\">$0.00 profit</span> per order.";
      els.shockSub.textContent = "Selling more won't add a single dollar to monthly profit. Regular net profit was " + fmtMoney(m.regularProfit) + " per order.";
    } else if (!m.hasPromo) {
      els.shockMain.innerHTML = "No promo applied yet — your regular margin is <span class=\"em\">" + esc(fmtPct(m.regularMarginPct)) + "</span>.";
      els.shockSub.textContent = "Move the discount slider or turn on Offer Free Shipping to see how fast the margin drops.";
    } else if (m.extraPct == null) {
      els.shockMain.innerHTML = "This promo can't match your regular profit at any order volume.";
      els.shockSub.textContent = "Regular net profit was " + fmtMoney(m.regularProfit) + " per order.";
    } else if (m.monthlyOrders > 0) {
      els.shockMain.innerHTML = "To make the SAME monthly profit, you must sell <span class=\"em\">+" + esc(fmtPct(m.extraPct)) + "</span> more orders <span class=\"em\">(+" + esc(fmtInt(m.extraOrders)) + " extra orders/mo)</span>.";
      els.shockSub.textContent = "Same " + fmtMoney(m.regularMonthly) + " monthly profit now takes " + fmtInt(m.requiredOrders) + " orders/month instead of " + fmtInt(m.monthlyOrders) + ". Every promo order keeps " + fmtMoney(m.promoProfit) + " instead of " + fmtMoney(m.regularProfit) + ".";
    } else {
      els.shockMain.innerHTML = "To make the SAME monthly profit, you must sell <span class=\"em\">+" + esc(fmtPct(m.extraPct)) + "</span> more orders.";
      els.shockSub.textContent = "Enter your monthly orders above to see how many extra orders that is. Every promo order keeps " + fmtMoney(m.promoProfit) + " instead of " + fmtMoney(m.regularProfit) + ".";
    }

    /* Monthly summary */
    els.miniRegularMonthly.textContent = fmtMoney(m.regularMonthly);
    els.miniRegularMonthly.className = "mini-value num " + clsFor(m.regularMonthly);
    els.miniPromoMonthly.textContent = fmtMoney(m.promoMonthly);
    els.miniPromoMonthly.className = "mini-value num " + clsFor(m.promoMonthly);

    if (m.status === "loss" || m.status === "zero") {
      els.miniNeed.textContent = "Not possible";
      els.miniNeed.className = "mini-value num neg";
    } else if (!m.hasPromo) {
      els.miniNeed.textContent = fmtInt(m.monthlyOrders) + " orders";
      els.miniNeed.className = "mini-value num";
    } else if (m.monthlyOrders <= 0 || m.requiredOrders == null) {
      els.miniNeed.textContent = "—";
      els.miniNeed.className = "mini-value num";
    } else {
      els.miniNeed.textContent = fmtInt(m.requiredOrders) + " orders";
      els.miniNeed.className = "mini-value num";
    }

    /* Chart + breakdown */
    els.chartSvg.innerHTML = buildChart(m);
    els.bdRegular.innerHTML = breakdownRows(m, false);
    els.bdPromo.innerHTML = breakdownRows(m, true);
  }

  /* ---------- Init ---------- */
  function setDiscount(v) {
    var d = clamp(Math.round(safeNum(v)), 0, 50);
    els.discountRange.value = String(d);
    els.discountNum.value = String(d);
  }

  function setPreset(key) {
    if (!PRESETS[key]) return;
    state.preset = key;
    presetBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-preset") === key ? "true" : "false");
    });
    els.customFeeRow.hidden = key !== "custom";
    render();
  }

  function resetToDefaults() {
    els.price.value = String(DEFAULTS.price);
    els.cogs.value = DEFAULTS.cogs.toFixed(2);
    els.shipCost.value = DEFAULTS.shipCost.toFixed(2);
    els.shipCharged.value = DEFAULTS.shipCharged.toFixed(2);
    els.adCost.value = DEFAULTS.adCost.toFixed(2);
    els.monthlyOrders.value = String(DEFAULTS.monthlyOrders);
    els.feePct.value = DEFAULTS.feePct.toFixed(1);
    els.feeFixed.value = DEFAULTS.feeFixed.toFixed(2);
    els.freeShip.checked = DEFAULTS.freeShipping;
    setDiscount(DEFAULTS.discount);
    setPreset(DEFAULTS.preset);
  }

  function wireProductLinks() {
    var links = document.querySelectorAll("a[data-todo-product-url]");
    Array.prototype.forEach.call(links, function (a) {
      var content = a.getAttribute("data-todo-product-url") || "cta";
      a.setAttribute("href", TODO_PRODUCT_URL +
        "?utm_source=discount_margin_calc&utm_medium=free_calculator&utm_campaign=profit_os_2027&utm_content=" + content);
    });
  }

  function init() {
    els = {
      price: $("price"),
      cogs: $("cogs"),
      shipCost: $("shipCost"),
      shipCharged: $("shipCharged"),
      adCost: $("adCost"),
      monthlyOrders: $("monthlyOrders"),
      feePct: $("feePct"),
      feeFixed: $("feeFixed"),
      feeSummary: $("feeSummary"),
      customFeeRow: $("customFeeRow"),
      discountRange: $("discountRange"),
      discountNum: $("discountNum"),
      freeShip: $("freeShip"),
      freeShipToggle: $("freeShipToggle"),
      freeShipNote: $("freeShipNote"),
      exampleBtn: $("exampleBtn"),
      resultPanel: $("resultPanel"),
      resultBadge: $("resultBadge"),
      badgeText: $("badgeText"),
      regularProfit: $("regularProfit"),
      regularPct: $("regularPct"),
      promoCard: $("promoCard"),
      promoTag: $("promoTag"),
      promoProfit: $("promoProfit"),
      promoPct: $("promoPct"),
      deltaLine: $("deltaLine"),
      shockBox: $("shockBox"),
      shockMain: $("shockMain"),
      shockSub: $("shockSub"),
      miniRegularMonthly: $("miniRegularMonthly"),
      miniPromoMonthly: $("miniPromoMonthly"),
      miniNeed: $("miniNeed"),
      chartSvg: $("chartSvg"),
      bdRegular: $("bdRegular"),
      bdPromo: $("bdPromo")
    };

    presetBtns = Array.prototype.slice.call(document.querySelectorAll(".preset-btn"));

    ["price", "cogs", "shipCost", "shipCharged", "adCost", "monthlyOrders", "discountNum", "feePct", "feeFixed"].forEach(function (id) {
      els[id].addEventListener("input", function () {
        if (id === "discountNum") {
          var raw = clamp(safeNum(els.discountNum.value), 0, 50);
          els.discountRange.value = String(raw);
        }
        render();
      });
    });

    els.discountNum.addEventListener("blur", function () {
      setDiscount(els.discountNum.value);
      render();
    });

    els.discountRange.addEventListener("input", function () {
      els.discountNum.value = els.discountRange.value;
      render();
    });

    presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setPreset(btn.getAttribute("data-preset"));
      });
    });

    els.freeShip.addEventListener("change", function () {
      render();
    });

    els.exampleBtn.addEventListener("click", function () {
      resetToDefaults();
      var target = document.getElementById("calculator");
      if (target && target.scrollIntoView) {
        try { target.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { target.scrollIntoView(); }
      }
    });

    wireProductLinks();
    setPreset(DEFAULTS.preset);
  }

  /* Public API (tests / debugging) */
  if (typeof window !== "undefined") {
    window.DiscountMargin = {
      PRESETS: PRESETS,
      DEFAULTS: DEFAULTS,
      TODO_PRODUCT_URL: TODO_PRODUCT_URL,
      compute: compute,
      fmtMoney: fmtMoney,
      fmtPct: fmtPct
    };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
