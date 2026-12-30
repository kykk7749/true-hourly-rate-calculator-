/* ============================================================
   KYKK Studio — Free Airbnb & STR Host Profit Calculator
   /airbnb-profit/ · English · USD · Airbnb / Vrbo presets
   Every calculation runs in the browser. Nothing is stored or sent.

   PRODUCT_URL (launching today on Payhip)
   ------------------------------------------------------------------
   "Airbnb & STR Host Profit OS 2027" ($19.99, regular $24.00) is
   launching today on Payhip. Until its own product page is published,
   the single constant below points at the KYKK Studio Payhip store.
   It rewrites every a[data-todo-product-url] link in index.html at
   load time, keeping its UTM content tag. Once the product page is
   live, swap this URL and the fallback hrefs in index.html.
   ============================================================ */
(function () {
  "use strict";

  var PRODUCT_URL = "https://payhip.com/kykkstudio";
  var UTM_SOURCE = "airbnb_profit_calc";
  var UTM_MEDIUM = "free_calculator";
  var UTM_CAMPAIGN = "str_profit_os_2027";
  var DAYS_PER_MONTH = 30;

  var PRESETS = {
    airbnb_split: { pct: 3.0 },
    airbnb_host: { pct: 15.0 },
    vrbo: { pct: 8.0 },
    custom: { pct: 8.0 }
  };

  var DEFAULTS = {
    preset: "airbnb_split",
    rate: 180,
    nights: 18,
    stayLen: 3,
    occ: 60,
    cleanFee: 75,
    cleanCost: 90,
    reservePct: 5,
    fixedRent: 1600,
    fixedUtil: 260,
    fixedIns: 130,
    fixedOther: 110,
    target: 1500,
    hours: 20,
    customFeePct: 8.0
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
    var rate = clamp(safeNum(r.rate), 0, 1e9);
    var nights = clamp(safeNum(r.nights), 0, 31);
    var stayLen = clamp(safeNum(r.stayLen), 1, 60);
    var occPct = nights / DAYS_PER_MONTH * 100;
    var feePct = clamp(safeNum(r.feePct), 0, 100);
    var f = feePct / 100;
    var cleanFee = clamp(safeNum(r.cleanFee), 0, 1e9);
    var cleanCost = clamp(safeNum(r.cleanCost), 0, 1e9);
    var reservePct = clamp(safeNum(r.reservePct), 0, 100);
    var rs = reservePct / 100;
    var fixedRent = clamp(safeNum(r.fixedRent), 0, 1e9);
    var fixedUtil = clamp(safeNum(r.fixedUtil), 0, 1e9);
    var fixedIns = clamp(safeNum(r.fixedIns), 0, 1e9);
    var fixedOther = clamp(safeNum(r.fixedOther), 0, 1e9);
    var fixed = fixedRent + fixedUtil + fixedIns + fixedOther;
    var target = clamp(safeNum(r.target), 0, 1e9);
    var hours = clamp(safeNum(r.hours), 0, 10000);

    var turnovers = stayLen > 0 ? nights / stayLen : 0;
    var nightlyRev = rate * nights;
    var cleaningRev = cleanFee * turnovers;
    var gross = nightlyRev + cleaningRev;

    var hostFee = gross * f;
    var cleaningCost = cleanCost * turnovers;
    var reserveAmt = gross * rs;
    var deductions = hostFee + cleaningCost + reserveAmt + fixed;
    var net = gross - deductions;

    var netMarginPct = gross > 0 ? (net / gross) * 100 : 0;
    var grossPerNight = nights > 0 ? gross / nights : 0;
    var perNight = nights > 0 ? net / nights : null;
    var hourly = hours > 0 ? net / hours : null;

    var hostFeePerNight = nights > 0 ? hostFee / nights : 0;
    var cleanCostPerNight = nights > 0 ? cleaningCost / nights : 0;
    var reservePerNight = nights > 0 ? reserveAmt / nights : 0;
    var fixedPerNight = nights > 0 ? fixed / nights : 0;
    var cleanFeePerNight = nights > 0 ? cleaningRev / nights : 0;

    /* Contribution each booked night adds toward fixed costs (after fees, reserve, cleaning) */
    var keepRate = 1 - f - rs;
    var contribution = keepRate * rate + ((keepRate * cleanFee) - cleanCost) / stayLen;

    var breakEvenNights;
    if (fixed <= 0.0000001) {
      breakEvenNights = 0;
    } else if (contribution > 0.0000001) {
      breakEvenNights = fixed / contribution;
    } else {
      breakEvenNights = Infinity;
    }
    var breakEvenOccPct = breakEvenNights / DAYS_PER_MONTH * 100;
    var breakEvenReachable = isFinite(breakEvenNights) && breakEvenNights <= DAYS_PER_MONTH;

    var breakEvenRate = null;
    if (nights > 0 && keepRate > 0.0000001) {
      breakEvenRate = (fixed + cleaningCost - keepRate * cleaningRev) / (keepRate * nights);
    }

    var targetNights;
    if (contribution > 0.0000001) {
      targetNights = (fixed + target) / contribution;
    } else {
      targetNights = (fixed + target) <= 0.0000001 ? 0 : Infinity;
    }
    var targetOccPct = targetNights / DAYS_PER_MONTH * 100;
    var targetReachable = isFinite(targetNights) && targetNights <= DAYS_PER_MONTH;

    var targetRate = null;
    if (nights > 0 && keepRate > 0.0000001) {
      targetRate = (fixed + target + cleaningCost - keepRate * cleaningRev) / (keepRate * nights);
    }

    var shortfall = target - net;

    var status;
    if (rate <= 0) {
      status = "empty";
    } else if (net < -0.005) {
      status = "loss";
    } else if (net + 0.005 < target) {
      status = "short";
    } else {
      status = "ontrack";
    }

    return {
      rate: rate,
      nights: nights,
      stayLen: stayLen,
      occPct: occPct,
      feePct: feePct,
      cleanFee: cleanFee,
      cleanCost: cleanCost,
      reservePct: reservePct,
      fixedRent: fixedRent,
      fixedUtil: fixedUtil,
      fixedIns: fixedIns,
      fixedOther: fixedOther,
      fixed: fixed,
      target: target,
      hours: hours,
      turnovers: turnovers,
      nightlyRev: nightlyRev,
      cleaningRev: cleaningRev,
      gross: gross,
      hostFee: hostFee,
      cleaningCost: cleaningCost,
      reserveAmt: reserveAmt,
      deductions: deductions,
      net: net,
      netMarginPct: netMarginPct,
      grossPerNight: grossPerNight,
      perNight: perNight,
      hourly: hourly,
      hostFeePerNight: hostFeePerNight,
      cleanCostPerNight: cleanCostPerNight,
      reservePerNight: reservePerNight,
      fixedPerNight: fixedPerNight,
      cleanFeePerNight: cleanFeePerNight,
      contribution: contribution,
      breakEvenNights: breakEvenNights,
      breakEvenOccPct: breakEvenOccPct,
      breakEvenReachable: breakEvenReachable,
      breakEvenRate: breakEvenRate,
      targetNights: targetNights,
      targetOccPct: targetOccPct,
      targetReachable: targetReachable,
      targetRate: targetRate,
      shortfall: shortfall,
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
    if (!isFinite(n)) return "—";
    var r = roundTo(n, 2);
    var neg = r < 0;
    return (neg ? "-$" : "$") + Math.abs(r).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function fmtSignedMoney(n) {
    if (!isFinite(n)) return "—";
    var r = roundTo(n, 2);
    return r > 0 ? "+" + fmtMoney(r) : fmtMoney(r);
  }

  function fmtPct(n, digits) {
    if (!isFinite(n)) return "—";
    var d = digits == null ? 1 : digits;
    var v = roundTo(n, d);
    return v.toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    }) + "%";
  }

  function fmtNum(n, digits) {
    if (!isFinite(n)) return "—";
    var d = digits == null ? 1 : digits;
    return roundTo(n, d).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtTrim(n, digits) {
    if (!isFinite(n)) return "—";
    var d = digits == null ? 1 : digits;
    return String(parseFloat(roundTo(n, d).toFixed(d)));
  }

  function fmtInt(n) {
    if (!isFinite(n)) return "—";
    var r = Math.round(n);
    if (Object.is(r, -0)) r = 0;
    return r.toLocaleString("en-US");
  }

  /* ---------- DOM rendering ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var els = {};
  var presetBtns = [];
  var lastRaw = null;
  var lastModel = null;
  var lastSummary = "";
  var copyTimer = null;

  function readInputs() {
    var preset = state.preset;
    var feePct = preset === "custom" ? els.customFeePct.value : PRESETS[preset].pct;
    return {
      rate: els.rate.value,
      nights: els.nights.value,
      stayLen: els.stayLen.value,
      feePct: feePct,
      cleanFee: els.cleanFee.value,
      cleanCost: els.cleanCost.value,
      reservePct: els.reservePct.value,
      fixedRent: els.fixedRent.value,
      fixedUtil: els.fixedUtil.value,
      fixedIns: els.fixedIns.value,
      fixedOther: els.fixedOther.value,
      target: els.target.value,
      hours: els.hoursNum.value
    };
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function clsFor(n) {
    if (n < -0.0001) return "neg";
    if (n > 0.0001) return "pos";
    return "";
  }

  function badgeFor(status) {
    if (status === "loss") return { cls: "badge--loss", text: "LOSING MONEY EVERY MONTH" };
    if (status === "short") return { cls: "badge--squeeze", text: "BELOW YOUR TARGET" };
    if (status === "ontrack") return { cls: "badge--safe", text: "HITTING YOUR TARGET" };
    return { cls: "badge--empty", text: "WAITING FOR NUMBERS" };
  }

  function segColor(key) {
    switch (key) {
      case "fee": return "#e3ab4b";
      case "clean": return "#7fc8bb";
      case "reserve": return "#d9774c";
      case "fixed": return "#2f9484";
      case "profit": return "#33b58a";
      case "loss": return "#e0503c";
      default: return "#888";
    }
  }

  function updateFeeSummary(m) {
    var key = state.preset;
    if (key === "airbnb_split") {
      els.feeSummary.innerHTML = "Airbnb split-fee: <strong>3% host service fee</strong> on your booking subtotal" +
        '<span class="fee-extra">The guest pays a separate guest service fee on top of your nightly rate — that is not your cost. Regional rates differ; switch to Custom for your exact fee.</span>';
    } else if (key === "airbnb_host") {
      els.feeSummary.innerHTML = "Airbnb host-only: <strong>15% host service fee</strong> on your booking subtotal" +
        '<span class="fee-extra">Guests see no separate service fee. Simplified Pricing hosts pay 15% (roughly 14–16% by region) — switch to Custom for your exact fee.</span>';
    } else if (key === "vrbo") {
      els.feeSummary.innerHTML = "Vrbo: <strong>8% host fee</strong> on the booking total" +
        '<span class="fee-extra">Annual subscription listings pay no per-booking fee — switch to Custom and enter 0% if you are on a subscription plan.</span>';
    } else {
      els.feeSummary.innerHTML = "Custom host fee: <strong>" + esc(fmtPct(m.feePct)) + " of gross booking revenue</strong>" +
        '<span class="fee-extra">Applied to nightly revenue plus cleaning fees collected.</span>';
    }
  }

  /* ---------- Chart: stacked horizontal bars ---------- */
  function buildChart(m) {
    var W = 660, X0 = 14, BAR_W = W - X0 * 2, BH = 32, GAP = 82;
    var rows = [];
    if (m.nights > 0) {
      rows.push({
        label: "Per booked night — " + fmtMoney(m.grossPerNight) + " gross",
        gross: m.grossPerNight, fee: m.hostFeePerNight, clean: m.cleanCostPerNight,
        reserve: m.reservePerNight, fixed: m.fixedPerNight,
        profit: m.perNight == null ? 0 : m.perNight
      });
    }
    rows.push({
      label: "Per month — " + fmtMoney(m.gross) + " gross",
      gross: m.gross, fee: m.hostFee, clean: m.cleaningCost,
      reserve: m.reserveAmt, fixed: m.fixed, profit: m.net
    });

    var H = 36 + (rows.length - 1) * GAP + BH + 16;

    function drawRow(r, idx) {
      var y = 36 + idx * GAP;
      var out = "";
      out += '<text x="' + X0 + '" y="' + (y - 10) + '" fill="#f6e3bd" font-size="13" font-weight="700" font-family="inherit">' + esc(r.label) + "</text>";
      var loss = r.profit < 0 ? -r.profit : 0;
      var total = r.gross + loss;
      if (total <= 0.0000001) {
        out += '<rect x="' + X0 + '" y="' + y + '" width="' + BAR_W + '" height="' + BH + '" rx="3" fill="rgba(255,255,255,.08)"/>';
        return out;
      }
      var scale = BAR_W / total;
      var x = X0;
      var segs = [
        { key: "fee", val: r.fee, dark: true },
        { key: "clean", val: r.clean, dark: true },
        { key: "reserve", val: r.reserve, dark: true },
        { key: "fixed", val: r.fixed, dark: false }
      ];
      segs.forEach(function (s) {
        if (s.val <= 0.0001) return;
        var w = s.val * scale;
        var col = segColor(s.key);
        out += '<rect x="' + x.toFixed(2) + '" y="' + y + '" width="' + w.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + col + '"/>';
        if (w >= 46 && x + w <= X0 + r.gross * scale + 0.5) {
          out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (y + 20.5) + '" text-anchor="middle" fill="' + (s.dark ? "#0b262c" : "#ffffff") + '" font-size="11.5" font-weight="700" font-family="inherit">' + esc(fmtMoney(s.val)) + "</text>";
        }
        x += w;
      });
      var xGrossEnd = X0 + r.gross * scale;
      if (r.profit >= 0) {
        var pw = r.profit * scale;
        if (pw > 0.0001) {
          out += '<rect x="' + x.toFixed(2) + '" y="' + y + '" width="' + pw.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + segColor("profit") + '"/>';
          if (pw >= 46) {
            out += '<text x="' + (x + pw / 2).toFixed(2) + '" y="' + (y + 20.5) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="inherit">' + esc(fmtMoney(r.profit)) + "</text>";
          }
        }
      } else {
        var lw = loss * scale;
        if (lw > 0.5) {
          out += '<line x1="' + xGrossEnd.toFixed(2) + '" y1="' + (y - 5) + '" x2="' + xGrossEnd.toFixed(2) + '" y2="' + (y + BH + 5) + '" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>';
          out += '<rect x="' + xGrossEnd.toFixed(2) + '" y="' + y + '" width="' + lw.toFixed(2) + '" height="' + BH + '" rx="3" fill="' + segColor("loss") + '"/>';
          if (lw >= 44) {
            out += '<text x="' + (xGrossEnd + lw / 2).toFixed(2) + '" y="' + (y + 20.5) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="inherit">' + esc(fmtMoney(r.profit)) + "</text>";
          }
        }
      }
      return out;
    }

    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Gross booking revenue split into platform host fee, cleaning cost, reserve, fixed costs and net profit per booked night and per month">' +
      rows.map(drawRow).join("") + "</svg>";
  }

  function bdRow(o) {
    var neg = o.v < -0.0001;
    var dotKey = o.dot || (o.margin ? (neg ? "loss" : "profit") : "fee");
    var dot = o.noDot ? "" : '<span class="bd-dot" style="background:' + segColor(dotKey) + '"></span>';
    var val = o.plain ? fmtMoney(o.v) : fmtSignedMoney(o.v);
    if (o.margin && o.v > 0) val = fmtMoney(o.v);
    var cls = "bd-row" + (o.margin ? " is-margin" : "") + (o.sub ? " is-sub" : "") + ((neg || (o.margin && o.v < 0)) ? " neg" : "");
    return '<div class="' + cls + '"><span class="k">' + dot + "<span>" + esc(o.k) + "</span></span>" +
      "<span>" + esc(val) + "</span></div>";
  }

  function breakdownMonthly(m) {
    var rows = [];
    rows.push({ k: "Nightly revenue (" + fmtNum(m.nights, 1) + " nights)", v: m.nightlyRev, plain: true, noDot: true });
    rows.push({ k: "Cleaning fees collected (" + fmtTrim(m.turnovers, 1) + " turnovers)", v: m.cleaningRev, plain: true, noDot: true });
    rows.push({ k: "Gross booking revenue", v: m.gross, plain: true, noDot: true, sub: true });
    rows.push({ k: "Platform host fee (" + fmtPct(m.feePct, 1) + ")", v: -m.hostFee, dot: "fee" });
    rows.push({ k: "Cleaning cost (" + fmtTrim(m.turnovers, 1) + " × " + fmtMoney(m.cleanCost) + ")", v: -m.cleaningCost, dot: "clean" });
    rows.push({ k: "Maintenance & tax reserve (" + fmtPct(m.reservePct, 1) + ")", v: -m.reserveAmt, dot: "reserve" });
    rows.push({ k: "Fixed costs (rent, utilities, insurance, HOA)", v: -m.fixed, dot: "fixed" });
    rows.push({ k: "Net profit · " + fmtPct(m.netMarginPct, 1) + " of gross", v: m.net, margin: true });
    return rows.map(bdRow).join("");
  }

  function breakdownNightly(m) {
    if (m.nights <= 0) {
      return '<p class="bd-empty">Enter booked nights above to see per-night numbers.</p>';
    }
    var rows = [];
    rows.push({ k: "Nightly rate", v: m.rate, plain: true, noDot: true });
    rows.push({ k: "Cleaning fees collected", v: m.cleanFeePerNight, plain: true, noDot: true });
    rows.push({ k: "Gross per booked night", v: m.grossPerNight, plain: true, noDot: true, sub: true });
    rows.push({ k: "Platform host fee (" + fmtPct(m.feePct, 1) + ")", v: -m.hostFeePerNight, dot: "fee" });
    rows.push({ k: "Cleaning cost (per turnover ÷ " + fmtTrim(m.stayLen, 1) + ")", v: -m.cleanCostPerNight, dot: "clean" });
    rows.push({ k: "Maintenance & tax reserve (" + fmtPct(m.reservePct, 1) + ")", v: -m.reservePerNight, dot: "reserve" });
    rows.push({ k: "Fixed costs (share of " + fmtMoney(m.fixed) + ")", v: -m.fixedPerNight, dot: "fixed" });
    rows.push({ k: "Net profit per booked night", v: m.perNight == null ? 0 : m.perNight, margin: true });
    return rows.map(bdRow).join("");
  }

  /* ---------- Summary text ---------- */
  function buildSummary(m) {
    var lines = [];
    lines.push("Airbnb & STR Host Profit Calculator — KYKK STUDIO");
    lines.push("Nightly rate " + fmtMoney(m.rate) + " · " + fmtNum(m.nights, 1) + " booked nights/mo (" + fmtPct(m.occPct, 1) + " occupancy) · " + fmtTrim(m.stayLen, 1) + "-night avg stay (" + fmtTrim(m.turnovers, 1) + " turnovers)");
    lines.push("Gross booking revenue: " + fmtMoney(m.gross) + "/mo");
    lines.push("- Platform host fee (" + fmtPct(m.feePct, 1) + "): " + fmtMoney(-m.hostFee));
    lines.push("- Cleaning (" + fmtTrim(m.turnovers, 1) + " turnovers x " + fmtMoney(m.cleanCost) + "): " + fmtMoney(-m.cleaningCost));
    lines.push("- Maintenance & tax reserve (" + fmtPct(m.reservePct, 1) + "): " + fmtMoney(-m.reserveAmt));
    lines.push("- Fixed costs: " + fmtMoney(-m.fixed));
    lines.push("Net profit: " + fmtMoney(m.net) + "/mo · " + (m.perNight == null ? "—" : fmtMoney(m.perNight)) + " per booked night" + (m.hourly != null ? " · " + fmtMoney(m.hourly) + "/hr at " + fmtTrim(m.hours, 0) + " hrs/mo" : ""));
    var be = isFinite(m.breakEvenNights)
      ? fmtNum(m.breakEvenNights, 1) + " booked nights/mo (" + fmtPct(m.breakEvenOccPct, 1) + " occupancy)"
      : "not reachable at current rate and costs";
    lines.push("Break-even: " + be + (m.breakEvenRate == null ? "" : " · " + fmtMoney(Math.max(0, m.breakEvenRate)) + "/night at current nights"));
    lines.push("Target " + fmtMoney(m.target) + ": " + (m.net + 0.005 >= m.target ? "met (+" + fmtMoney(m.net - m.target) + ")" : "short by " + fmtMoney(m.target - m.net)));
    lines.push("Free calculator: https://kykk7749.github.io/true-hourly-rate-calculator-/airbnb-profit/");
    return lines.join("\n");
  }

  /* ---------- Main render ---------- */
  function setText(el, text) { el.textContent = text; }

  function render() {
    var raw = readInputs();
    var m = compute(raw);
    lastRaw = raw;
    lastModel = m;
    lastSummary = buildSummary(m);

    var panel = els.resultPanel;
    var badge = badgeFor(m.status);

    els.resultBadge.className = "badge " + badge.cls;
    setText(els.badgeText, badge.text);
    panel.classList.toggle("is-empty", m.status === "empty");
    updateFeeSummary(m);
    setText(els.fixedTotal, fmtMoney(m.fixed) + " / mo");

    /* Occupancy note */
    if (m.nights <= 0) {
      setText(els.occNote, "0 booked nights — 0% occupancy.");
    } else {
      setText(els.occNote, fmtNum(m.nights, 1) + " booked nights = " + fmtPct(m.occPct, 1) + " occupancy (30-night month) · " + fmtTrim(m.turnovers, 1) + " turnovers at a " + fmtTrim(m.stayLen, 1) + "-night average stay");
    }

    if (m.status === "empty") {
      setText(els.netProfit, "—");
      els.netProfit.className = "hero-stat-value num";
      setText(els.netSub, "Enter a nightly rate above $0 to start.");
      setText(els.perNight, "—");
      els.perNight.className = "mcard-value num";
      setText(els.perNightSub, "—");
      setText(els.hourlyRate, "—");
      els.hourlyRate.className = "mcard-value num";
      setText(els.hourlySub, "—");
      setText(els.hoursTag, fmtTrim(m.hours, 0) + " HRS/MO");
      els.hourlyCard.className = "mcard is-event";
      els.shockBox.className = "shock";
      setText(els.shockMain, "Enter a nightly rate above $0 to start.");
      setText(els.shockSub, "");
      els.warnBanner.hidden = true;
      els.warnBanner.className = "warn-banner";
      setText(els.warnText, "");
      setText(els.miniGross, "—");
      setText(els.miniGrossSub, "—");
      setText(els.miniDeductions, "—");
      setText(els.miniDedSub, "—");
      setText(els.miniBeOcc, "—");
      setText(els.miniBeOccSub, "—");
      setText(els.miniBeRate, "—");
      setText(els.miniBeRateSub, "—");
      els.chartSvg.innerHTML = "";
      els.bdNight.innerHTML = "";
      els.bdMonth.innerHTML = "";
      els.copyBtn.disabled = true;
      return;
    }
    els.copyBtn.disabled = false;

    /* Headline net profit */
    setText(els.netProfit, fmtMoney(m.net));
    els.netProfit.className = "hero-stat-value num " + clsFor(m.net);
    if (m.target > 0) {
      var diff = m.net - m.target;
      setText(els.netSub, "Target " + fmtMoney(m.target) + (diff >= -0.005 ? " · " + fmtMoney(diff) + " above target" : " · short by " + fmtMoney(-diff)));
    } else {
      setText(els.netSub, "No monthly target set");
    }

    /* Per booked night */
    if (m.nights > 0) {
      setText(els.perNight, fmtMoney(m.perNight));
      els.perNight.className = "mcard-value num " + clsFor(m.perNight);
      if (m.rate > 0) {
        setText(els.perNightSub, "from your " + fmtMoney(m.rate) + "/night rate · " + fmtPct((m.perNight / m.rate) * 100, 1) + " of it");
      } else {
        setText(els.perNightSub, "per booked night");
      }
    } else {
      setText(els.perNight, "—");
      els.perNight.className = "mcard-value num";
      setText(els.perNightSub, "no booked nights this month");
    }

    /* Effective hourly */
    setText(els.hoursTag, fmtTrim(m.hours, 0) + " HRS/MO");
    if (m.hourly != null) {
      setText(els.hourlyRate, fmtMoney(m.hourly));
      els.hourlyRate.className = "mcard-value num " + clsFor(m.hourly);
      setText(els.hourlySub, "net profit ÷ " + fmtTrim(m.hours, 0) + " hrs of hosting work");
      els.hourlyCard.className = "mcard is-event" + (m.hourly < 0 ? " is-loss" : "");
    } else {
      setText(els.hourlyRate, "—");
      els.hourlyRate.className = "mcard-value num";
      setText(els.hourlySub, "add monthly hours above to see your hourly rate");
      els.hourlyCard.className = "mcard is-event";
    }

    /* Shock diagnosis */
    els.shockBox.className = "shock" + (m.status === "loss" ? " shock--loss" : (m.status === "short" ? " shock--squeeze" : ""));
    var beNightsTxt = isFinite(m.breakEvenNights) ? fmtNum(m.breakEvenNights, 1) : null;
    var beOccTxt = isFinite(m.breakEvenOccPct) ? fmtPct(m.breakEvenOccPct, 1) : null;

    if (m.status === "loss") {
      if (m.nights <= 0) {
        els.shockMain.innerHTML = "With no booked nights this month you lose <span class=\"em\">" + esc(fmtMoney(Math.abs(m.net))) + "</span>.";
      } else {
        els.shockMain.innerHTML = "At " + esc(fmtNum(m.nights, 1)) + " booked nights you lose <span class=\"em\">" + esc(fmtMoney(Math.abs(m.net))) + "</span> every month.";
      }
      if (m.contribution <= 0.0000001) {
        setText(els.shockSub, "Every booked night costs you " + fmtMoney(Math.abs(m.contribution)) + " before fixed costs — no occupancy level breaks even at this rate and cost structure.");
      } else if (!m.breakEvenReachable) {
        setText(els.shockSub, "Break-even needs " + beNightsTxt + " booked nights (" + beOccTxt + " occupancy) — more than a 30-night month. Raise your nightly rate or cut fixed costs.");
      } else {
        setText(els.shockSub, "You need " + beNightsTxt + " booked nights (" + beOccTxt + " occupancy) just to break even. Every booked night adds " + fmtMoney(m.contribution) + " toward your " + fmtMoney(m.fixed) + " fixed costs.");
      }
    } else if (m.status === "short") {
      if (m.nights > 0) {
        els.shockMain.innerHTML = "You charge <span class=\"em\">" + esc(fmtMoney(m.rate)) + "</span> a night — you actually keep <span class=\"em\">" + esc(fmtMoney(m.perNight)) + "</span> per booked night.";
      } else {
        els.shockMain.innerHTML = "You're not booked this month — <span class=\"em\">" + esc(fmtMoney(m.net)) + "</span> net against your " + esc(fmtMoney(m.target)) + " target.";
      }
      setText(els.shockSub, "Gross booking revenue is " + fmtMoney(m.gross) + " a month, but " + fmtMoney(m.deductions) + " goes to fees, cleaning, reserve and fixed costs. Net profit: " + fmtMoney(m.net) + " — " + fmtMoney(Math.max(0, m.shortfall)) + " short of your " + fmtMoney(m.target) + " target.");
    } else {
      if (m.nights > 0) {
        els.shockMain.innerHTML = "You keep <span class=\"em\">" + esc(fmtMoney(m.perNight)) + "</span> per booked night — and clear your target.";
      } else {
        els.shockMain.innerHTML = "You clear your target with <span class=\"em\">" + esc(fmtMoney(m.net)) + "</span> net this month.";
      }
      setText(els.shockSub, "Gross booking revenue is " + fmtMoney(m.gross) + " a month; after " + fmtMoney(m.deductions) + " in fees, cleaning, reserve and fixed costs you keep " + fmtMoney(m.net) + ".");
    }

    /* Warning banner */
    els.warnBanner.hidden = false;
    var rateAdvice = "";
    if (m.breakEvenRate != null) {
      rateAdvice = " At your current " + fmtNum(m.nights, 1) + " booked nights, break-even is a nightly rate of " + fmtMoney(Math.max(0, m.breakEvenRate)) + ".";
    }
    var targetRateAdvice = "";
    if (m.targetRate != null) {
      targetRateAdvice = " Or raise your nightly rate to " + fmtMoney(Math.max(0, m.targetRate)) + " at your current " + fmtNum(m.nights, 1) + " booked nights.";
    }
    if (m.status === "loss") {
      els.warnBanner.className = "warn-banner is-loss";
      setText(els.warnIcon, "⚠");
      var lossTxt = "Below break-even. At " + fmtNum(m.nights, 1) + " booked nights your net is " + fmtMoney(m.net) + ".";
      if (isFinite(m.breakEvenNights)) {
        lossTxt += " Break-even needs " + beNightsTxt + " booked nights/mo (" + beOccTxt + " occupancy)" + (m.breakEvenReachable ? "." : " — more than a 30-night month.");
      } else {
        lossTxt += " Even at 100% occupancy your booked nights never cover your fixed costs.";
      }
      lossTxt += rateAdvice;
      els.warnText.innerHTML = "<strong>Warning:</strong> " + esc(lossTxt);
    } else if (m.status === "short") {
      els.warnBanner.className = "warn-banner";
      setText(els.warnIcon, "⚠");
      var shortTxt = "Below your target: " + fmtMoney(m.net) + " is " + fmtMoney(Math.max(0, m.shortfall)) + " short of " + fmtMoney(m.target) + ". ";
      if (isFinite(m.targetNights) && m.targetNights > 0) {
        shortTxt += "To hit it you'd need " + fmtNum(m.targetNights, 1) + " booked nights/mo (" + fmtPct(m.targetOccPct, 1) + " occupancy)" + (m.targetReachable ? "." : " — more than a 30-night month.");
      } else {
        shortTxt += "Even at 100% occupancy this rate and cost structure cannot reach that target.";
      }
      shortTxt += targetRateAdvice;
      els.warnText.innerHTML = "<strong>Warning:</strong> " + esc(shortTxt);
    } else {
      els.warnBanner.className = "warn-banner is-ok";
      setText(els.warnIcon, "✓");
      var onTxt = "On target. You're " + fmtMoney(Math.max(0, m.net - m.target)) + " above your " + fmtMoney(m.target) + " monthly goal.";
      if (isFinite(m.breakEvenNights)) {
        onTxt += " Break-even sits at " + beNightsTxt + " nights (" + beOccTxt + " occupancy)";
        if (m.breakEvenRate != null) onTxt += " or " + fmtMoney(Math.max(0, m.breakEvenRate)) + "/night";
        onTxt += ".";
      }
      els.warnText.innerHTML = "<strong>On target:</strong> " + esc(onTxt);
    }

    /* Mini stats */
    setText(els.miniGross, fmtMoney(m.gross));
    setText(els.miniGrossSub, fmtNum(m.nights, 1) + " nights + " + fmtTrim(m.turnovers, 1) + " turnovers");
    setText(els.miniDeductions, fmtMoney(m.deductions));
    setText(els.miniDedSub, m.gross > 0 ? fmtPct((m.deductions / m.gross) * 100, 1) + " of gross revenue" : "—");
    if (m.fixed <= 0.0000001) {
      els.miniBeOcc.className = "mini-value num";
      setText(els.miniBeOcc, "0.0%");
      setText(els.miniBeOccSub, "no fixed costs to cover");
    } else if (!isFinite(m.breakEvenNights)) {
      setText(els.miniBeOcc, "Not reachable");
      els.miniBeOcc.className = "mini-value num neg";
      setText(els.miniBeOccSub, "fixed costs never get covered");
    } else {
      els.miniBeOcc.className = "mini-value num";
      setText(els.miniBeOcc, fmtPct(m.breakEvenOccPct, 1));
      setText(els.miniBeOccSub, fmtNum(m.breakEvenNights, 1) + " booked nights/mo" + (m.breakEvenNights > DAYS_PER_MONTH ? " (over 100%)" : ""));
    }
    if (m.breakEvenRate == null) {
      setText(els.miniBeRate, "—");
      setText(els.miniBeRateSub, "add booked nights to see it");
    } else {
      setText(els.miniBeRate, fmtMoney(Math.max(0, m.breakEvenRate)));
      setText(els.miniBeRateSub, "at your current " + fmtNum(m.nights, 1) + " booked nights");
    }

    /* Chart + breakdown */
    els.chartSvg.innerHTML = buildChart(m);
    els.bdNight.innerHTML = breakdownNightly(m);
    els.bdMonth.innerHTML = breakdownMonthly(m);
  }

  /* ---------- Inputs / sync ---------- */
  function normOccupancy(v) {
    var occ = clamp(safeNum(v), 0, 100);
    return occ;
  }

  function setNightsFromOcc(occ) {
    var nights = roundTo(occ * DAYS_PER_MONTH / 100, 1);
    els.nights.value = String(nights);
  }

  function setOccFromNights(nights) {
    var occ = roundTo(nights / DAYS_PER_MONTH * 100, 1);
    els.occNum.value = fmtTrim(occ, 1);
    els.occRange.value = String(Math.round(occ));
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
    els.rate.value = String(DEFAULTS.rate);
    els.nights.value = String(DEFAULTS.nights);
    els.stayLen.value = String(DEFAULTS.stayLen);
    els.occRange.value = String(DEFAULTS.occ);
    els.occNum.value = String(DEFAULTS.occ);
    els.cleanFee.value = String(DEFAULTS.cleanFee);
    els.cleanCost.value = String(DEFAULTS.cleanCost);
    els.reservePct.value = String(DEFAULTS.reservePct);
    els.fixedRent.value = String(DEFAULTS.fixedRent);
    els.fixedUtil.value = String(DEFAULTS.fixedUtil);
    els.fixedIns.value = String(DEFAULTS.fixedIns);
    els.fixedOther.value = String(DEFAULTS.fixedOther);
    els.target.value = String(DEFAULTS.target);
    els.hoursRange.value = String(DEFAULTS.hours);
    els.hoursNum.value = String(DEFAULTS.hours);
    els.customFeePct.value = DEFAULTS.customFeePct.toFixed(1);
    setPreset(DEFAULTS.preset);
    els.copyNote.textContent = "";
    els.copyNote.classList.remove("is-err");
  }

  /* ---------- Copy summary ---------- */
  function copySummary() {
    var text = lastSummary;
    if (!text) return;

    function done(ok) {
      els.copyNote.textContent = ok ? "Summary copied ✓" : "Copy blocked — select and copy manually";
      els.copyNote.classList.toggle("is-err", !ok);
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(function () {
        els.copyNote.textContent = "";
        els.copyNote.classList.remove("is-err");
      }, 2600);
    }

    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        done(ok);
      } catch (e) {
        done(false);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function wireProductLinks() {
    var links = document.querySelectorAll("a[data-todo-product-url]");
    Array.prototype.forEach.call(links, function (a) {
      var content = a.getAttribute("data-todo-product-url") || "main_cta";
      if (content === "true") content = a.getAttribute("data-utm-content") || "main_cta";
      a.setAttribute("href", PRODUCT_URL +
        "?utm_source=" + UTM_SOURCE +
        "&utm_medium=" + UTM_MEDIUM +
        "&utm_campaign=" + UTM_CAMPAIGN +
        "&utm_content=" + content);
    });
  }

  function init() {
    els = {
      rate: $("rate"),
      nights: $("nights"),
      stayLen: $("stayLen"),
      occRange: $("occRange"),
      occNum: $("occNum"),
      occNote: $("occNote"),
      customFeePct: $("customFeePct"),
      customFeeRow: $("customFeeRow"),
      feeSummary: $("feeSummary"),
      cleanFee: $("cleanFee"),
      cleanCost: $("cleanCost"),
      reservePct: $("reservePct"),
      fixedRent: $("fixedRent"),
      fixedUtil: $("fixedUtil"),
      fixedIns: $("fixedIns"),
      fixedOther: $("fixedOther"),
      fixedTotal: $("fixedTotal"),
      target: $("target"),
      hoursRange: $("hoursRange"),
      hoursNum: $("hoursNum"),
      resultPanel: $("resultPanel"),
      resultBadge: $("resultBadge"),
      badgeText: $("badgeText"),
      netProfit: $("netProfit"),
      netSub: $("netSub"),
      perNight: $("perNight"),
      perNightSub: $("perNightSub"),
      hourlyCard: $("hourlyCard"),
      hoursTag: $("hoursTag"),
      hourlyRate: $("hourlyRate"),
      hourlySub: $("hourlySub"),
      shockBox: $("shockBox"),
      shockMain: $("shockMain"),
      shockSub: $("shockSub"),
      warnBanner: $("warnBanner"),
      warnIcon: document.querySelector("#warnBanner .warn-icon"),
      warnText: $("warnText"),
      miniGross: $("miniGross"),
      miniGrossSub: $("miniGrossSub"),
      miniDeductions: $("miniDeductions"),
      miniDedSub: $("miniDedSub"),
      miniBeOcc: $("miniBeOcc"),
      miniBeOccSub: $("miniBeOccSub"),
      miniBeRate: $("miniBeRate"),
      miniBeRateSub: $("miniBeRateSub"),
      chartSvg: $("chartSvg"),
      bdNight: $("bdNight"),
      bdMonth: $("bdMonth"),
      copyBtn: $("copyBtn"),
      resetBtn: $("resetBtn"),
      copyNote: $("copyNote")
    };

    presetBtns = Array.prototype.slice.call(document.querySelectorAll(".preset-btn"));

    /* Plain numeric fields re-render live */
    ["rate", "stayLen", "cleanFee", "cleanCost", "reservePct", "fixedRent", "fixedUtil", "fixedIns", "fixedOther", "target", "customFeePct"].forEach(function (id) {
      els[id].addEventListener("input", render);
    });

    /* Nights <-> occupancy stay in sync */
    els.nights.addEventListener("input", function () {
      var n = clamp(safeNum(els.nights.value), 0, 31);
      setOccFromNights(n);
      render();
    });
    els.nights.addEventListener("blur", function () {
      var n = clamp(roundTo(safeNum(els.nights.value), 1), 0, 30);
      els.nights.value = fmtTrim(n, 1);
      setOccFromNights(n);
      render();
    });
    els.occRange.addEventListener("input", function () {
      var occ = normOccupancy(els.occRange.value);
      els.occNum.value = String(Math.round(occ));
      setNightsFromOcc(occ);
      render();
    });
    els.occNum.addEventListener("input", function () {
      var occ = normOccupancy(els.occNum.value);
      els.occRange.value = String(Math.round(occ));
      setNightsFromOcc(occ);
      render();
    });
    els.occNum.addEventListener("blur", function () {
      var occ = roundTo(normOccupancy(els.occNum.value), 1);
      els.occNum.value = fmtTrim(occ, 1);
      els.occRange.value = String(Math.round(occ));
      setNightsFromOcc(occ);
      render();
    });

    /* Hours slider <-> number */
    els.hoursRange.addEventListener("input", function () {
      els.hoursNum.value = els.hoursRange.value;
      render();
    });
    els.hoursNum.addEventListener("input", function () {
      var h = clamp(safeNum(els.hoursNum.value), 0, 200);
      els.hoursRange.value = String(Math.round(clamp(h, 0, 100)));
      render();
    });
    els.hoursNum.addEventListener("blur", function () {
      var h = clamp(roundTo(safeNum(els.hoursNum.value), 0), 0, 200);
      els.hoursNum.value = String(h);
      els.hoursRange.value = String(Math.round(clamp(h, 0, 100)));
      render();
    });

    presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setPreset(btn.getAttribute("data-preset"));
      });
    });

    els.copyBtn.addEventListener("click", copySummary);
    els.resetBtn.addEventListener("click", resetToDefaults);

    wireProductLinks();
    setPreset(DEFAULTS.preset);
  }

  /* Public API (tests / debugging) */
  if (typeof window !== "undefined") {
    window.AirbnbProfit = {
      PRESETS: PRESETS,
      DEFAULTS: DEFAULTS,
      PRODUCT_URL: PRODUCT_URL,
      DAYS_PER_MONTH: DAYS_PER_MONTH,
      compute: compute,
      fmtMoney: fmtMoney,
      fmtPct: fmtPct,
      fmtNum: fmtNum,
      summary: function () { return lastSummary; },
      model: function () { return lastModel; }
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
