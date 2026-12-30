/* ============================================================
   KYKK Studio — True Hourly Rate Calculator
   Pure client-side. No network calls, no storage, no tracking.
   ============================================================ */
(function () {
  'use strict';

  var WEEKS_PER_MONTH = 52 / 12; // 4.333...

  var DEFAULTS = {
    mode: 'hourly',
    rate: 120,
    fee: 3600,
    billable: 30,
    nonBillable: 14,
    taxPct: 25,
    feePct: 5,
    overhead: 200,
    weeks: 4,
    target: 70
  };

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function toNum(v, fallback) {
    if (typeof v === 'number') return isFinite(v) ? v : fallback;
    if (v === null || v === undefined) return fallback;
    var n = parseFloat(String(v).replace(/,/g, '').trim());
    return isFinite(n) ? n : fallback;
  }

  function round2(v) {
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }

  /* ---------- the calculation ---------- */
  function compute(raw) {
    var i = raw || {};
    var mode = i.mode === 'project' ? 'project' : 'hourly';
    var rate = clamp(toNum(i.rate, DEFAULTS.rate), 0, 10000000);
    var fee = clamp(toNum(i.fee, DEFAULTS.fee), 0, 100000000);
    var billable = clamp(toNum(i.billable, DEFAULTS.billable), 1, 10000);
    var nonBillable = clamp(toNum(i.nonBillable, DEFAULTS.nonBillable), 0, 10000);
    var taxPct = clamp(toNum(i.taxPct, DEFAULTS.taxPct), 0, 80);
    var feePct = clamp(toNum(i.feePct, DEFAULTS.feePct), 0, 90);
    var overhead = clamp(toNum(i.overhead, DEFAULTS.overhead), 0, 10000000);
    var weeks = clamp(toNum(i.weeks, DEFAULTS.weeks), 0, 520);
    var target = clamp(toNum(i.target, DEFAULTS.target), 0, 100000);

    var revenue = mode === 'hourly' ? rate * billable : fee;
    var quotedRate = billable > 0 ? revenue / billable : 0; // effective quoted $/hr

    var overheadAllocated = overhead * (weeks / WEEKS_PER_MONTH);
    var feeAmount = revenue * (feePct / 100);
    var pretax = revenue - feeAmount - overheadAllocated;
    var taxAmount = Math.max(0, pretax) * (taxPct / 100);
    var takeHome = pretax - taxAmount;

    var totalHours = billable + nonBillable;
    var trueHourly = totalHours > 0 ? takeHome / totalHours : 0;
    var lossPerHour = quotedRate - trueHourly;
    var lossPct = quotedRate > 0 ? (lossPerHour / quotedRate) * 100 : 0;
    var hiddenSharePct = totalHours > 0 ? (nonBillable / totalHours) * 100 : 0;
    var unpaidValue = quotedRate * nonBillable;

    // Chart parts: what happens to the full value of your time at the quoted rate.
    var parts = {
      takeHome: Math.max(0, takeHome),
      tax: taxAmount,
      fees: feeAmount,
      overhead: overheadAllocated,
      unpaid: unpaidValue
    };
    var chartTotal = parts.takeHome + parts.tax + parts.fees + parts.overhead + parts.unpaid;
    if (!(chartTotal > 0)) chartTotal = 1;
    var shares = {};
    Object.keys(parts).forEach(function (k) {
      shares[k] = (parts[k] / chartTotal) * 100;
    });

    // Severity: emerald / amber / red
    var severity;
    if (takeHome <= 0) severity = 'severe';
    else if (lossPct < 15) severity = 'healthy';
    else if (lossPct < 40) severity = 'leaky';
    else severity = 'severe';

    // Target quote recommendation
    var targetInfo = null;
    var netKeep = 1 - taxPct / 100;
    var feeKeep = 1 - feePct / 100;
    if (target > 0 && totalHours > 0 && netKeep > 0.05 && feeKeep > 0.05) {
      var requiredPreTax = (target * totalHours) / netKeep;
      var requiredRevenue = (requiredPreTax + overheadAllocated) / feeKeep;
      var recommendedRate = billable > 0 ? requiredRevenue / billable : 0;
      var ahead = revenue - requiredRevenue;
      targetInfo = {
        target: target,
        requiredRevenue: requiredRevenue,
        recommendedRate: recommendedRate,
        onTarget: ahead >= -1e-9,
        aheadAmount: ahead,
        aheadPct: requiredRevenue > 0 ? (ahead / requiredRevenue) * 100 : 0
      };
    }

    return {
      mode: mode,
      rate: rate,
      fee: fee,
      billable: billable,
      nonBillable: nonBillable,
      taxPct: taxPct,
      feePct: feePct,
      overhead: overhead,
      weeks: weeks,
      target: target,
      revenue: revenue,
      quotedRate: quotedRate,
      overheadAllocated: overheadAllocated,
      feeAmount: feeAmount,
      pretax: pretax,
      taxAmount: taxAmount,
      takeHome: takeHome,
      totalHours: totalHours,
      trueHourly: trueHourly,
      lossPerHour: lossPerHour,
      lossPct: lossPct,
      hiddenSharePct: hiddenSharePct,
      unpaidValue: unpaidValue,
      parts: parts,
      shares: shares,
      chartTotal: chartTotal,
      severity: severity,
      targetInfo: targetInfo
    };
  }

  /* ---------- formatting ---------- */
  var usd2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var usd0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var pct1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function money2(v) {
    var n = round2(Math.abs(v));
    if (n < 0.005) n = 0;
    return (v < 0 && n !== 0 ? '-$' : '$') + usd2.format(n);
  }
  function money0(v) {
    var n = Math.round(Math.abs(v));
    return (v < 0 && n !== 0 ? '-$' : '$') + usd0.format(n);
  }
  function moneyRate(v) {
    return money2(v);
  }
  function pct(v) {
    return pct1.format(Math.abs(v) < 0.05 ? 0 : v) + '%';
  }
  function pctSigned(v) {
    var r = round2(v);
    if (Math.abs(r) < 0.005) r = 0;
    return (r > 0 ? '+' : r < 0 ? '-' : '') + pct1.format(Math.abs(r)) + '%';
  }
  function moneySigned(v) {
    var r = round2(v);
    if (Math.abs(r) < 0.005) r = 0;
    return (r > 0 ? '+' : r < 0 ? '-' : '') + '$' + usd2.format(Math.abs(r));
  }
  function hoursStr(v) {
    var r = Math.round(v * 10) / 10;
    return (Number.isInteger(r) ? r : r.toFixed(1)) + ' h';
  }
  function chartMoney(v) {
    return Math.abs(v) >= 1000 ? money0(v) : money2(v);
  }

  /* ---------- state + DOM ---------- */
  var state = {
    mode: DEFAULTS.mode,
    rate: DEFAULTS.rate,
    fee: DEFAULTS.fee,
    billable: DEFAULTS.billable,
    nonBillable: DEFAULTS.nonBillable,
    taxPct: DEFAULTS.taxPct,
    feePct: DEFAULTS.feePct,
    overhead: DEFAULTS.overhead,
    weeks: DEFAULTS.weeks,
    target: DEFAULTS.target
  };

  var el = {};
  var ids = [
    'modeHourly', 'modeProject', 'amountInput', 'amountLabel', 'amountSuffix', 'amountHint',
    'billableInput', 'nonBillableInput', 'taxInput', 'feeInput', 'overheadInput', 'weeksInput',
    'targetInput', 'timeShare', 'overheadShare', 'resetBtn',
    'severityBadge', 'quotedLabel', 'quotedValue', 'quotedNote', 'trueValue', 'trueNote', 'lossLine',
    'takeHomeStat', 'totalHoursStat', 'hiddenCostStat', 'chartSub',
    'targetMain', 'targetSub',
    'bdRevenue', 'bdFee', 'bdOverhead', 'bdPretax', 'bdTax', 'bdTakeHome', 'bdHours', 'bdTrue'
  ];

  function $(id) { return document.getElementById(id); }

  function readInputValue(input, fallback) {
    if (input.value === '' || input.value === '-') return fallback;
    var n = toNum(input.value, NaN);
    return isFinite(n) ? n : fallback;
  }

  function syncInputsFromState() {
    el.amountInput.value = state.mode === 'hourly' ? state.rate : state.fee;
    el.billableInput.value = state.billable;
    el.nonBillableInput.value = state.nonBillable;
    el.taxInput.value = state.taxPct;
    el.feeInput.value = state.feePct;
    el.overheadInput.value = state.overhead;
    el.weeksInput.value = state.weeks;
    el.targetInput.value = state.target;

    var hourly = state.mode === 'hourly';
    el.modeHourly.classList.toggle('is-active', hourly);
    el.modeProject.classList.toggle('is-active', !hourly);
    el.modeHourly.setAttribute('aria-pressed', hourly ? 'true' : 'false');
    el.modeProject.setAttribute('aria-pressed', hourly ? 'false' : 'true');
    el.amountLabel.textContent = hourly ? 'Quoted hourly rate' : 'Project fee';
    el.amountSuffix.textContent = hourly ? '/hr' : 'total';
    el.amountHint.textContent = hourly
      ? 'What a client sees on your quote.'
      : 'The fixed price on your proposal.';
  }

  function setBar(key, sharePct) {
    var row = document.querySelector('.chart-row[data-key="' + key + '"]');
    if (!row) return;
    var fill = row.querySelector('.bar-fill');
    var w = clamp(sharePct, 0, 100);
    // SVG rect has viewBox width 100 and preserveAspectRatio="none".
    fill.setAttribute('width', w <= 0 ? 0 : Math.max(w, 0.6).toFixed(2));
  }

  function render() {
    var r = compute(state);

    // --- headline comparison ---
    var hourly = r.mode === 'hourly';
    if (hourly) {
      el.quotedLabel.textContent = 'You quote';
      el.quotedValue.innerHTML = moneyRate(r.quotedRate) + '<span>/hr</span>';
      el.quotedNote.textContent = 'Billable hours only';
    } else {
      el.quotedLabel.textContent = 'Your project fee';
      el.quotedValue.innerHTML = money0(r.revenue) + '<span>/project</span>';
      el.quotedNote.textContent = '= ' + moneyRate(r.quotedRate) + '/hr across ' + hoursStr(r.billable) + ' billable';
    }
    el.trueValue.innerHTML = moneyRate(r.trueHourly) + '<span>/hr</span>';
    el.trueValue.classList.toggle('is-red', r.trueHourly < r.target && r.severity === 'severe');
    el.trueValue.classList.toggle('is-green', r.severity === 'healthy' || (r.targetInfo && r.targetInfo.onTarget));
    el.trueNote.textContent = 'after everything, per real hour';

    // --- severity badge ---
    var badgeText, badgeClass;
    if (r.takeHome <= 0) { badgeText = 'Losing money'; badgeClass = 'badge--severe'; }
    else if (r.severity === 'healthy') { badgeText = 'Healthy rate'; badgeClass = 'badge--healthy'; }
    else if (r.severity === 'leaky') { badgeText = 'Leaky rate'; badgeClass = 'badge--leaky'; }
    else { badgeText = 'Severe leak'; badgeClass = 'badge--severe'; }
    el.severityBadge.textContent = badgeText;
    el.severityBadge.className = 'badge ' + badgeClass;

    // --- loss line ---
    el.lossLine.className = 'loss-line is-' + r.severity;
    if (r.takeHome <= 0) {
      el.lossLine.innerHTML = 'This project loses money: fees and overhead exceed revenue by <strong>' +
        money2(Math.abs(r.pretax)) + '</strong>.';
    } else if (r.quotedRate <= 0) {
      el.lossLine.innerHTML = 'Enter a quote and your hours to see your true rate.';
    } else if (r.lossPct < 0.05) {
      el.lossLine.innerHTML = 'Nothing leaks — every dollar of your <strong>' + moneyRate(r.quotedRate) +
        '/hr</strong> quote reaches you.';
    } else if (hourly) {
      el.lossLine.innerHTML = 'You lose <strong>' + moneyRate(r.lossPerHour) + '/hr</strong> — <strong>' +
        pct(r.lossPct) + '</strong> of your quote evaporates.';
    } else {
      el.lossLine.innerHTML = 'Your fee works out to <strong>' + moneyRate(r.quotedRate) +
        '/hr</strong> on billable time — but you really keep <strong>' + moneyRate(r.trueHourly) +
        '/hr</strong> (' + pct(r.lossPct) + ' lost).';
    }

    // --- mini stats ---
    el.takeHomeStat.textContent = money0(r.takeHome);
    el.totalHoursStat.textContent = hoursStr(r.totalHours);
    el.hiddenCostStat.textContent = money0(r.unpaidValue);

    // --- chart ---
    var map = { takeHome: 'takeHome', tax: 'tax', fees: 'fees', overhead: 'overhead', unpaid: 'unpaid' };
    Object.keys(map).forEach(function (k) {
      var row = document.querySelector('.chart-row[data-key="' + k + '"]');
      if (!row) return;
      var valEl = row.querySelector('[data-val]');
      var pctEl = row.querySelector('[data-pct]');
      valEl.textContent = chartMoney(r.parts[k]);
      pctEl.textContent = Math.round(r.shares[k]) + '%';
      setBar(k, r.shares[k]);
    });
    el.chartSub.textContent = hourly
      ? 'Every dollar at your quoted rate, split into what you keep and what leaks away.'
      : 'Every dollar of your fee plus the unbilled time it really takes, split into what you keep and what leaks away.';

    // --- target recommendation ---
    var ti = r.targetInfo;
    if (!ti) {
      el.targetMain.innerHTML = 'Enter a target net rate to see the quote you need.';
      el.targetSub.textContent = 'Your target take-home rate per real hour drives this recommendation.';
    } else if (hourly) {
      el.targetMain.innerHTML = 'To actually take home ' + money0(ti.target) + '/hr, charge at least <strong>' +
        moneyRate(ti.recommendedRate) + '/hr</strong>.';
      if (ti.onTarget) {
        el.targetSub.textContent = 'Your quote already clears this target by ' +
          moneyRate(Math.max(0, ti.aheadAmount / r.billable)) + '/hr (' + pctSigned(ti.aheadPct) + '). Keep it there.';
      } else {
        var needRate = ti.recommendedRate - r.rate;
        var liftPct = r.rate > 0 ? (needRate / r.rate) * 100 : 0;
        el.targetSub.textContent = 'That is ' + moneyRate(needRate) + '/hr more than your current quote (' +
          pctSigned(liftPct) + '). Same hours, same fees, same tax reserve.';
      }
    } else {
      el.targetMain.innerHTML = 'To actually take home ' + money0(ti.target) + '/hr, charge at least <strong>' +
        money0(ti.requiredRevenue) + '</strong> for this project.';
      if (ti.onTarget) {
        el.targetSub.textContent = 'Your fee already clears this target by ' + money0(ti.aheadAmount) +
          ' (' + pctSigned(ti.aheadPct) + '). That is ' + moneyRate(ti.requiredRevenue / r.billable) + '/hr across billable hours.';
      } else {
        var lift = ti.requiredRevenue - r.revenue;
        var liftFeePct = r.revenue > 0 ? (lift / r.revenue) * 100 : 0;
        el.targetSub.textContent = 'That is ' + money0(lift) + ' more than your current fee (' +
          pctSigned(liftFeePct) + ') — about ' + moneyRate(ti.recommendedRate) + '/hr. Same hours, same fees, same tax reserve.';
      }
    }

    // --- derived lines in the form ---
    if (r.nonBillable <= 0) {
      el.timeShare.textContent = 'No non-billable time added — add admin, emails and revisions to see the real picture.';
    } else {
      el.timeShare.textContent = 'Unbilled time = ' + pct(r.hiddenSharePct) + ' of the ' + hoursStr(r.totalHours) + ' you will actually spend.';
    }
    if (r.weeks <= 0) {
      el.overheadShare.textContent = 'Project length is 0 weeks, so no overhead is allocated.';
    } else {
      el.overheadShare.textContent = 'Overhead charged to this project: ' + money2(r.overheadAllocated) +
        ' (' + money2(r.overhead) + '/mo × ' + (Math.round(r.weeks * 100) / 100) + ' wks ÷ 4.33 wks/mo).';
    }

    // --- breakdown table ---
    el.bdRevenue.textContent = money2(r.revenue);
    el.bdFee.textContent = '−' + money2(r.feeAmount);
    el.bdOverhead.textContent = '−' + money2(r.overheadAllocated);
    el.bdPretax.textContent = money2(r.pretax);
    el.bdTax.textContent = '−' + money2(r.taxAmount);
    el.bdTakeHome.textContent = money2(r.takeHome);
    el.bdHours.textContent = (Math.round(r.billable * 100) / 100) + ' + ' + (Math.round(r.nonBillable * 100) / 100) + ' = ' + (Math.round(r.totalHours * 100) / 100) + ' h';
    el.bdTrue.textContent = money2(r.trueHourly) + '/hr';
  }

  function updateFromField(key, input) {
    if (key === 'amount') {
      if (state.mode === 'hourly') state.rate = readInputValue(input, state.rate);
      else state.fee = readInputValue(input, state.fee);
    } else {
      state[key] = readInputValue(input, state[key]);
    }
    render();
  }

  function normalizeField(key, input) {
    var r = compute(state); // clamps a copy; mirror clamped values back into state where bounded
    var bounds = {
      billable: [1, 10000],
      nonBillable: [0, 10000],
      taxPct: [0, 80],
      feePct: [0, 90],
      overhead: [0, 10000000],
      weeks: [0, 520],
      target: [0, 100000]
    };
    if (key === 'amount') {
      if (state.mode === 'hourly') { state.rate = r.rate; input.value = state.rate; }
      else { state.fee = r.fee; input.value = state.fee; }
      return;
    }
    if (bounds[key]) {
      state[key] = clamp(toNum(state[key], DEFAULTS[key]), bounds[key][0], bounds[key][1]);
      input.value = state[key];
    }
  }

  function setMode(mode) {
    if (mode === state.mode) return;
    if (mode === 'project') {
      state.fee = round2(state.rate * state.billable);
    } else {
      state.rate = state.billable > 0 ? round2(state.fee / state.billable) : 0;
    }
    state.mode = mode;
    syncInputsFromState();
    render();
  }

  function reset() {
    state.mode = DEFAULTS.mode;
    state.rate = DEFAULTS.rate;
    state.fee = DEFAULTS.fee;
    state.billable = DEFAULTS.billable;
    state.nonBillable = DEFAULTS.nonBillable;
    state.taxPct = DEFAULTS.taxPct;
    state.feePct = DEFAULTS.feePct;
    state.overhead = DEFAULTS.overhead;
    state.weeks = DEFAULTS.weeks;
    state.target = DEFAULTS.target;
    syncInputsFromState();
    render();
  }

  function init() {
    ids.forEach(function (id) { el[id] = $(id); });
    if (!el.amountInput) return; // not on the calculator page

    var fieldMap = [
      ['amountInput', 'amount'],
      ['billableInput', 'billable'],
      ['nonBillableInput', 'nonBillable'],
      ['taxInput', 'taxPct'],
      ['feeInput', 'feePct'],
      ['overheadInput', 'overhead'],
      ['weeksInput', 'weeks'],
      ['targetInput', 'target']
    ];

    fieldMap.forEach(function (pair) {
      var input = el[pair[0]];
      var key = pair[1];
      input.addEventListener('input', function () { updateFromField(key, input); });
      input.addEventListener('blur', function () { normalizeField(key, input); render(); });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); input.blur(); }
      });
    });

    el.modeHourly.addEventListener('click', function () { setMode('hourly'); });
    el.modeProject.addEventListener('click', function () { setMode('project'); });
    el.resetBtn.addEventListener('click', reset);

    syncInputsFromState();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Exposed for automated tests and console checks (no side effects).
  window.__THR = {
    DEFAULTS: DEFAULTS,
    compute: compute,
    format: { money2: money2, money0: money0, pct: pct, pctSigned: pctSigned, moneySigned: moneySigned, hoursStr: hoursStr }
  };
})();
