/* ============================================================
   KYKK 스튜디오 — 할인·무료배송 손익분기 계산기
   모든 계산은 브라우저 안에서만 실행됩니다. (서버 전송·저장 없음)
   ============================================================ */
(function () {
  "use strict";

  var DEFAULTS = {
    price: 15000,
    cost: 5000,
    pack: 800,
    feeRate: 6.5,
    qty: 200,
    discount: 20,
    ship: 3000
  };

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

  /* ---------- 순수 계산 함수 (단위 테스트용으로 외부 노출) ---------- */
  function compute(raw) {
    var r = raw || {};
    var price = clamp(safeNum(r.price), 0, 1e12);
    var cost = clamp(safeNum(r.cost), 0, 1e12);
    var pack = clamp(safeNum(r.pack), 0, 1e12);
    var feeRate = clamp(safeNum(r.feeRate), 0, 100);
    var qty = Math.floor(clamp(safeNum(r.qty), 0, 1e9));
    var discount = clamp(safeNum(r.discount), 0, 50);
    var ship = clamp(safeNum(r.ship), 0, 1e12);

    var salePrice = Math.round(price * (100 - discount) / 100);
    var feeNormal = price * feeRate / 100;
    var feeEvent = salePrice * feeRate / 100;
    var marginNormal = price - cost - pack - feeNormal;
    var marginEvent = salePrice - cost - pack - feeEvent - ship;
    var marginNormalPct = price > 0 ? (marginNormal / price) * 100 : 0;
    var marginEventPct = salePrice > 0 ? (marginEvent / salePrice) * 100 : 0;
    var monthlyNormal = marginNormal * qty;
    var monthlyEvent = marginEvent * qty;

    var status;
    if (price <= 0) {
      status = "empty";
    } else if (marginEvent < 0) {
      status = "loss";
    } else if (marginEvent === 0) {
      status = "zero";
    } else if (discount === 0 && ship === 0) {
      status = "safe";
    } else if (marginEvent >= marginNormal - 0.005) {
      status = "safe";
    } else if (marginEventPct < 15 || marginEvent < marginNormal * 0.5) {
      status = "drop";
    } else {
      status = "safe";
    }

    var extraPct = null;
    var requiredQty = null;
    var extraQty = null;
    if (marginEvent > 0 && marginNormal > 0) {
      extraPct = (marginNormal / marginEvent - 1) * 100;
      requiredQty = Math.ceil((monthlyNormal / marginEvent) - 1e-9);
      extraQty = Math.max(0, requiredQty - qty);
    }

    return {
      price: price,
      cost: cost,
      pack: pack,
      feeRate: feeRate,
      qty: qty,
      discount: discount,
      ship: ship,
      salePrice: salePrice,
      feeNormal: feeNormal,
      feeEvent: feeEvent,
      marginNormal: marginNormal,
      marginEvent: marginEvent,
      marginNormalPct: marginNormalPct,
      marginEventPct: marginEventPct,
      monthlyNormal: monthlyNormal,
      monthlyEvent: monthlyEvent,
      extraPct: extraPct,
      requiredQty: requiredQty,
      extraQty: extraQty,
      status: status
    };
  }

  /* ---------- 숫자 포맷 (원화·한국어 기준) ---------- */
  function roundWon(n) {
    var r = Math.round(n);
    if (Object.is(r, -0)) r = 0;
    return r;
  }

  function fmtNum(n, digits) {
    var d = digits == null ? 0 : digits;
    return roundWonOrFixed(n, d).toLocaleString("ko-KR", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function roundWonOrFixed(n, d) {
    if (d === 0) return roundWon(n);
    var f = Math.pow(10, d);
    return Math.round(n * f) / f;
  }

  function fmtWon(n) {
    var r = roundWon(n);
    return (r < 0 ? "-" : "") + Math.abs(r).toLocaleString("ko-KR") + "원";
  }

  function fmtPct(n, digits) {
    var d = digits == null ? 1 : digits;
    var v = roundWonOrFixed(n, d);
    return v.toLocaleString("ko-KR", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    }) + "%";
  }

  function fmtSignedPct(n, digits) {
    var d = digits == null ? 1 : digits;
    var v = roundWonOrFixed(n, d);
    return (v > 0 ? "+" : "") + fmtPct(v, d);
  }

  function fmtSignedWon(n) {
    var r = roundWon(n);
    return (r > 0 ? "+" : "") + fmtWon(r);
  }

  /* ---------- DOM 렌더링 ---------- */
  var $ = function (id) { return document.getElementById(id); };

  var els = {};
  var shipPresets = [];

  function readInputs() {
    return {
      price: els.price.value,
      cost: els.cost.value,
      pack: els.pack.value,
      feeRate: els.feeRate.value,
      qty: els.qty.value,
      discount: els.discountNum.value,
      ship: els.shipInput.value
    };
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function badgeFor(status) {
    if (status === "safe") return { cls: "badge--safe", text: "안전" };
    if (status === "drop") return { cls: "badge--drop", text: "마진 급락" };
    if (status === "zero") return { cls: "badge--loss", text: "🚨 마진 0원" };
    return { cls: "badge--loss", text: "🚨 팔수록 손해!" };
  }

  function segColor(key) {
    switch (key) {
      case "cost": return "#2f9484";
      case "pack": return "#7fc8bb";
      case "fee": return "#e3ab4b";
      case "ship": return "#d9774c";
      case "margin": return "#33b58a";
      case "loss": return "#e0503c";
      default: return "#888";
    }
  }

  function segLabel(key) {
    switch (key) {
      case "cost": return "원가";
      case "pack": return "포장";
      case "fee": return "수수료";
      case "ship": return "배송부담";
      case "margin": return "순마진";
      case "loss": return "손해";
      default: return "";
    }
  }

  function buildChart(m) {
    var W = 640, X0 = 14, BAR_W = W - X0 * 2, H = 148;
    var row1 = { label: "정상 판매가 " + fmtWon(m.price), y: 24, base: m.price, segs: [] };
    var row2 = { label: "이벤트 후 " + fmtWon(m.salePrice), y: 100, base: m.salePrice, segs: [] };

    var normalSegs = [
      { key: "cost", val: m.cost },
      { key: "pack", val: m.pack },
      { key: "fee", val: m.feeNormal },
      { key: "ship", val: 0 }
    ];
    var eventSegs = [
      { key: "cost", val: m.cost },
      { key: "pack", val: m.pack },
      { key: "fee", val: m.feeEvent },
      { key: "ship", val: m.ship }
    ];

    var totalNormal, totalEvent;
    if (m.marginNormal >= 0) {
      normalSegs.push({ key: "margin", val: m.marginNormal });
      totalNormal = m.price;
    } else {
      normalSegs.push({ key: "loss", val: -m.marginNormal });
      totalNormal = m.price + Math.abs(m.marginNormal);
      row1.lossOverlay = { from: m.price, width: Math.abs(m.marginNormal) };
    }
    if (m.marginEvent >= 0) {
      eventSegs.push({ key: "margin", val: m.marginEvent });
      totalEvent = m.salePrice;
    } else {
      eventSegs.push({ key: "loss", val: -m.marginEvent });
      totalEvent = m.salePrice + Math.abs(m.marginEvent);
      row2.lossOverlay = { from: m.salePrice, width: Math.abs(m.marginEvent) };
    }

    row1.segs = normalSegs;
    row2.segs = eventSegs;
    var scaleMax = Math.max(totalNormal, totalEvent, 1);

    function drawRow(row) {
      var out = "";
      var yBar = row.y;
      var yTxt = row.y - 8;
      out += '<text x="' + X0 + '" y="' + yTxt + '" fill="#f6e3bd" font-size="13" font-weight="700" font-family="inherit">' + esc(row.label) + "</text>";
      var x = X0;
      row.segs.forEach(function (s) {
        if (s.val <= 0.0001) return;
        var w = (s.val / scaleMax) * BAR_W;
        var col = segColor(s.key);
        var isDarkText = (s.key === "pack" || s.key === "fee" || s.key === "ship");
        out += '<rect x="' + x.toFixed(2) + '" y="' + yBar + '" width="' + Math.max(w, 0).toFixed(2) + '" height="30" rx="4" fill="' + col + '"/>';
        if (w >= 46) {
          var txt = fmtNum(s.val) + (s.key === "loss" ? " 손해" : "");
          out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (yBar + 19.5) + '" text-anchor="middle" fill="' + (isDarkText ? "#0b262c" : "#ffffff") + '" font-size="11.5" font-weight="700" font-family="inherit">' + esc(txt) + "</text>";
        }
        x += w;
      });
      // 판매가를 넘어선 손해 구간 표시선
      if (row.lossOverlay) {
        var lx1 = X0 + (row.lossOverlay.from / scaleMax) * BAR_W;
        var lx2 = X0 + ((row.lossOverlay.from + row.lossOverlay.width) / scaleMax) * BAR_W;
        out += '<line x1="' + lx1.toFixed(2) + '" y1="' + (yBar - 4) + '" x2="' + lx1.toFixed(2) + '" y2="' + (yBar + 34) + '" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>';
        out += '<rect x="' + lx1.toFixed(2) + '" y="' + yBar + '" width="' + (lx2 - lx1).toFixed(2) + '" height="30" rx="4" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.9"/>';
        if (lx2 - lx1 >= 54) {
          out += '<text x="' + ((lx1 + lx2) / 2).toFixed(2) + '" y="' + (yBar + 19.5) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" font-family="inherit">' + esc("−" + fmtNum(row.lossOverlay.width) + "원 손해") + "</text>";
        }
      }
      return out;
    }

    var svg = '<svg class="chart-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="정상 판매가와 이벤트 후 판매가의 구성 비중 비교">' +
      drawRow(row1) + drawRow(row2) + "</svg>";
    return svg;
  }

  function breakdownRows(m, isEvent) {
    var rows = [
      { key: "cost", k: "원가", v: m.cost },
      { key: "pack", k: "포장·부자재", v: m.pack },
      { key: "fee", k: "수수료 (" + fmtPct(m.feeRate, 1) + ")", v: isEvent ? m.feeEvent : m.feeNormal }
    ];
    if (isEvent) rows.push({ key: "ship", k: "무료배송 부담", v: m.ship });
    var mg = isEvent ? m.marginEvent : m.marginNormal;
    rows.push({ key: mg >= 0 ? "margin" : "loss", k: "순마진", v: mg, isMargin: true });
    return rows.map(function (r) {
      var neg = r.v < 0;
      var dot = segColor(neg ? "loss" : r.key);
      return '<div class="bd-row' + (r.isMargin ? " is-margin" : "") + (neg ? " neg" : "") + '">' +
        '<span class="k"><span class="bd-dot" style="background:' + dot + '"></span>' + esc(r.k) + "</span>" +
        "<span>" + esc(fmtWon(r.v)) + "</span></div>";
    }).join("");
  }

  function render() {
    var m = compute(readInputs());
    var panel = els.resultPanel;
    var badge = badgeFor(m.status);

    els.resultBadge.className = "badge " + badge.cls;
    els.badgeText.textContent = badge.text;

    panel.classList.toggle("is-empty", m.status === "empty");

    if (m.status === "empty") {
      els.normalMargin.textContent = "—";
      els.normalPct.textContent = "—";
      els.eventMargin.textContent = "—";
      els.eventPct.textContent = "—";
      els.deltaLine.textContent = "";
      els.shockMain.textContent = "정상 판매가를 입력해 주세요.";
      els.shockSub.textContent = "";
      els.miniNormal.textContent = "—";
      els.miniEvent.textContent = "—";
      els.miniNeed.textContent = "—";
      els.chartSvg.innerHTML = "";
      els.bdNormal.innerHTML = "";
      els.bdEvent.innerHTML = "";
      return;
    }

    /* 개당 마진 카드 */
    els.normalMargin.textContent = fmtWon(m.marginNormal);
    els.normalMargin.className = "mcard-value num " + (m.marginNormal < 0 ? "neg" : "pos");
    els.normalPct.textContent = "판매가의 " + fmtPct(m.marginNormalPct, 1);

    els.eventMargin.textContent = fmtWon(m.marginEvent);
    els.eventMargin.className = "mcard-value num " + (m.marginEvent < 0 ? "neg" : (m.marginEvent === 0 ? "" : "pos"));
    els.eventPct.textContent = "판매가의 " + fmtPct(m.marginEventPct, 1);
    els.eventCard.className = "mcard is-event" + (m.marginEvent < 0 ? " is-loss" : "");

    /* 마진 변화 */
    if (m.marginNormal > 0) {
      var diff = m.marginEvent - m.marginNormal;
      var diffPct = (diff / m.marginNormal) * 100;
      els.deltaLine.textContent = "개당 마진 변화 " + fmtSignedWon(diff) + " (" + fmtSignedPct(diffPct, 1) + ")";
    } else {
      els.deltaLine.textContent = "";
    }

    /* 경고 배지 + 충격 문장 */
    var shockBox = els.shockBox;
    shockBox.className = "shock" + (m.status === "loss" || m.status === "zero" ? " shock--loss" : (m.status === "drop" ? " shock--drop" : ""));

    if (m.status === "loss") {
      els.shockMain.innerHTML = "지금 팔수록 개당 <span class=\"em\">" + esc(fmtWon(Math.abs(m.marginEvent))) + "</span>씩 손해입니다!";
      if (m.marginNormal < 0) {
        els.shockSub.textContent = "할인 전 정상 판매가에서도 이미 개당 " + fmtWon(Math.abs(m.marginNormal)) + " 손해예요. 원가·수수료·배송부담을 다시 점검해 보세요.";
      } else {
        els.shockSub.textContent = "할인 전 개당 순마진은 " + fmtWon(m.marginNormal) + "이었어요. 이 조건으로 한 달 팔면 " + fmtWon(Math.abs(m.monthlyEvent)) + " 손해가 쌓여요.";
      }
    } else if (m.status === "zero") {
      els.shockMain.innerHTML = "개당 남는 돈이 <span class=\"em\">0원</span>이에요. 아무리 팔아도 월 순이익이 늘지 않아요!";
      els.shockSub.textContent = "할인 전 개당 순마진은 " + fmtWon(m.marginNormal) + "이었어요. 조건을 조금만 낮춰 보세요.";
    } else if (m.discount === 0 && m.ship === 0) {
      els.shockMain.innerHTML = "이벤트 조건이 없어서 정상 마진이 <span class=\"em\">그대로</span> 유지돼요.";
      els.shockSub.textContent = "할인율이나 무료배송 부담액을 올리면 어떤 조건부터 마진이 위험해지는지 바로 볼 수 있어요.";
    } else {
      var pctText = "+" + fmtPct(m.extraPct, 1);
      var qtyText = m.qty > 0 ? " (월 +" + fmtNum(m.extraQty) + "건 추가 필요)" : "";
      els.shockMain.innerHTML = "기존 월 순이익을 유지하려면 판매량을 <span class=\"em\">" + esc(pctText) + "</span> 더 팔아야 해요!" + esc(qtyText);
      if (m.qty > 0) {
        els.shockSub.textContent = "같은 월 순이익 " + fmtWon(m.monthlyNormal) + "을 만들려면 월 " + fmtNum(m.requiredQty) + "건(지금 " + fmtNum(m.qty) + "건)을 팔아야 해요.";
      } else {
        els.shockSub.textContent = "현재 월 판매량을 입력하면 추가로 팔아야 할 건수도 함께 알려드려요.";
      }
    }

    /* 월간 요약 */
    if (m.extraPct === null) {
      if (m.status === "loss" || m.status === "zero") {
        els.miniNeed.textContent = "회복 불가";
        els.miniNeed.className = "mini-value num neg";
      } else {
        els.miniNeed.textContent = "—";
        els.miniNeed.className = "mini-value num";
      }
    } else if (m.discount === 0 && m.ship === 0) {
      els.miniNeed.textContent = fmtNum(m.qty) + "건 (그대로)";
      els.miniNeed.className = "mini-value num";
    } else {
      els.miniNeed.textContent = fmtNum(m.requiredQty) + "건";
      els.miniNeed.className = "mini-value num";
    }

    els.miniNormal.textContent = fmtWon(m.monthlyNormal);
    els.miniNormal.className = "mini-value num " + (m.monthlyNormal < 0 ? "neg" : "pos");
    els.miniEvent.textContent = fmtWon(m.monthlyEvent);
    els.miniEvent.className = "mini-value num " + (m.monthlyEvent < 0 ? "neg" : (m.monthlyEvent === 0 ? "" : "pos"));

    /* 차트 */
    els.chartSvg.innerHTML = buildChart(m);
    els.bdNormal.innerHTML = breakdownRows(m, false);
    els.bdEvent.innerHTML = breakdownRows(m, true);
  }

  /* ---------- 초기화 ---------- */
  function syncShipPresets() {
    var val = clamp(safeNum(els.shipInput.value), 0, 1e12);
    shipPresets.forEach(function (b) {
      var target = safeNum(b.getAttribute("data-ship"));
      b.setAttribute("aria-pressed", target === val ? "true" : "false");
    });
  }

  function setDiscount(v) {
    var d = clamp(Math.round(safeNum(v)), 0, 50);
    els.discountRange.value = String(d);
    els.discountNum.value = String(d);
  }

  function init() {
    els = {
      price: $("price"),
      cost: $("cost"),
      pack: $("pack"),
      feeRate: $("feeRate"),
      qty: $("qty"),
      discountRange: $("discountRange"),
      discountNum: $("discountNum"),
      shipInput: $("shipInput"),
      resultPanel: $("resultPanel"),
      resultBadge: $("resultBadge"),
      badgeText: $("badgeText"),
      normalMargin: $("normalMargin"),
      normalPct: $("normalPct"),
      eventMargin: $("eventMargin"),
      eventPct: $("eventPct"),
      eventCard: $("eventCard"),
      deltaLine: $("deltaLine"),
      shockBox: $("shockBox"),
      shockMain: $("shockMain"),
      shockSub: $("shockSub"),
      miniNormal: $("miniNormal"),
      miniEvent: $("miniEvent"),
      miniNeed: $("miniNeed"),
      chartSvg: $("chartSvg"),
      bdNormal: $("bdNormal"),
      bdEvent: $("bdEvent"),
      exampleBtn: $("exampleBtn")
    };

    shipPresets = Array.prototype.slice.call(document.querySelectorAll(".ship-btn"));

    ["price", "cost", "pack", "feeRate", "qty", "discountNum", "shipInput"].forEach(function (id) {
      els[id].addEventListener("input", function () {
        if (id === "discountNum") {
          var raw = clamp(safeNum(els.discountNum.value), 0, 50);
          els.discountRange.value = String(raw);
        }
        if (id === "shipInput") syncShipPresets();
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

    shipPresets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        els.shipInput.value = btn.getAttribute("data-ship");
        syncShipPresets();
        render();
      });
    });

    els.exampleBtn.addEventListener("click", function () {
      els.price.value = String(DEFAULTS.price);
      els.cost.value = String(DEFAULTS.cost);
      els.pack.value = String(DEFAULTS.pack);
      els.feeRate.value = String(DEFAULTS.feeRate);
      els.qty.value = String(DEFAULTS.qty);
      setDiscount(DEFAULTS.discount);
      els.shipInput.value = String(DEFAULTS.ship);
      syncShipPresets();
      render();
      var target = document.getElementById("calculator");
      if (target && target.scrollIntoView) {
        try { target.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { target.scrollIntoView(); }
      }
    });

    syncShipPresets();
    render();
  }

  /* 공개 API (테스트·디버깅용) */
  if (typeof window !== "undefined") {
    window.KRMargin = {
      DEFAULTS: DEFAULTS,
      compute: compute,
      fmtWon: fmtWon,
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
