/* Offer Check math. No page code here, so it can be tested on its own (node).
   Payments are principal, interest and mortgage insurance only. Program
   figures are estimates the loan officer should keep current; the page shows
   them as assumptions, never as a quote. */
(function (root) {
  'use strict';

  const PROGRAMS = {
    conv: { label: 'Conventional', minDown: 3, terms: [30, 20, 15] },
    fha:  { label: 'FHA', minDown: 3.5, terms: [30, 20, 15] },
    va:   { label: 'VA', minDown: 0, terms: [30, 20, 15] },
    usda: { label: 'USDA', minDown: 0, terms: [30] }
  };

  function pi(loan, ratePct, years) {
    const n = (years || 30) * 12, r = ratePct / 100 / 12;
    if (loan <= 0) return 0;
    if (r <= 0) return loan / n;
    return loan * r / (1 - Math.pow(1 + r, -n));
  }

  // Yearly mortgage insurance rate (share of the base loan) and upfront fee.
  function miFor(type, ltv, term, downPct, vaExempt) {
    if (type === 'conv') {
      // Estimate; actual PMI depends on credit score and the insurer.
      return { upfront: 0, yearly: ltv > 0.95 ? 0.0055 : ltv > 0.90 ? 0.0045 : ltv > 0.85 ? 0.0030 : ltv > 0.80 ? 0.0020 : 0 };
    }
    if (type === 'fha') {
      // HUD annual MIP, loans at or under the standard limit.
      const y = term <= 15 ? (ltv > 0.90 ? 0.0040 : 0.0015) : (ltv > 0.95 ? 0.0055 : 0.0050);
      return { upfront: 0.0175, yearly: y };
    }
    if (type === 'va') return { upfront: vaExempt ? 0 : downPct >= 10 ? 0.0125 : downPct >= 5 ? 0.015 : 0.0215, yearly: 0 };
    if (type === 'usda') return { upfront: 0.01, yearly: 0.0035 };
    return { upfront: 0, yearly: 0 };
  }

  function loanFor(price, s, downPct) {
    const dp = downPct == null ? s.downPct : downPct;
    const base = price * (1 - dp / 100);
    const ltv = price > 0 ? base / price : 0;
    const mi = miFor(s.type, ltv, s.term || 30, dp, s.vaExempt);
    return { base, loan: base * (1 + mi.upfront), down: price - base, ltv, miMonthly: base * mi.yearly / 12, miYearly: mi.yearly };
  }

  function payment(L, rate, term) {
    const p = pi(L.loan, rate, term);
    return { pi: p, mi: L.miMonthly, total: p + L.miMonthly };
  }

  // Most the seller may put toward rate buydowns and other concessions, and
  // the most the seller may give in all (what the slider stops at).
  function limits(price, s, closingCosts) {
    if (s.type === 'va') return { buydown: price * 0.04, total: closingCosts + price * 0.04, closingUnlimited: true };
    let pct;
    if (s.type === 'fha' || s.type === 'usda') pct = 0.06;
    else { const ltv = 1 - s.downPct / 100; pct = ltv > 0.90 ? 0.03 : ltv > 0.75 ? 0.06 : 0.09; }
    return { buydown: price * pct, total: price * pct, pct, closingUnlimited: false };
  }

  // s: { price, give, type, downPct, term, rate, closingCosts, vaExempt, rateDropPerPoint, maxPoints }
  function compare(s) {
    const P = s.price, CC = Math.max(0, s.closingCosts || 0), T = s.term || 30;
    const lim = limits(P, s, CC);
    const X = Math.max(0, Math.min(s.give || 0, lim.total));
    const drop = s.rateDropPerPoint == null ? 0.25 : s.rateDropPerPoint, maxPts = s.maxPoints == null ? 4 : s.maxPoints;
    const L0 = loanFor(P, s);
    const base = payment(L0, s.rate, T);
    const out = { limit: lim, give: X, base: { price: P, rate: s.rate, loan: L0.loan, down: L0.down, pay: base, cash: L0.down + CC, mi: L0.miYearly } };
    const bdRoom = Math.min(lim.buydown, X);

    // Spend dollars on points; returns what was spent and the new rate.
    const buyPoints = dollars => {
      const pts = Math.min(L0.loan > 0 ? dollars / L0.loan * 100 : 0, maxPts);
      return { pts, spent: pts / 100 * L0.loan, rate: Math.max(0, s.rate - pts * drop) };
    };
    const benefit = (o, monthsOfSavings) => (out.base.cash - o.cash) + (base.total - o.pay.total) * (monthsOfSavings == null ? 60 : monthsOfSavings);

    // 1. Lower the price.
    const PA = P - X, LA = loanFor(PA, s), payA = payment(LA, s.rate, T);
    out.cut = { price: PA, rate: s.rate, pay: payA, cash: LA.down + CC };
    out.cut.fiveYear = benefit(out.cut);

    // 2. Seller pays closing costs; anything past the closing costs lowers the rate.
    const toCC = Math.min(X, CC);
    const extra = Math.min(X - toCC, lim.closingUnlimited ? lim.buydown : Math.max(0, lim.total - toCC));
    const bpB = buyPoints(extra);
    out.credit = { price: P, rate: bpB.rate, points: bpB.pts, toCC, toRate: bpB.spent, pay: payment(L0, bpB.rate, T), cash: L0.down + CC - toCC, unused: X - toCC - bpB.spent };
    out.credit.fiveYear = benefit(out.credit);

    // 3. Seller lowers the rate for good (discount points); the rest goes to closing costs.
    const bpC = buyPoints(bdRoom);
    const ccC = Math.min(X - bpC.spent, CC);
    out.points = { price: P, rate: bpC.rate, points: bpC.pts, toRate: bpC.spent, toCC: ccC, pay: payment(L0, bpC.rate, T), cash: L0.down + CC - ccC, unused: X - bpC.spent - ccC };
    out.points.fiveYear = benefit(out.points);

    // 4. 2-1 buydown: rate 2 lower in year 1, 1 lower in year 2. The rest goes to closing costs.
    const full = pi(L0.loan, s.rate, T);
    const y1 = full - pi(L0.loan, Math.max(0, s.rate - 2), T), y2 = full - pi(L0.loan, Math.max(0, s.rate - 1), T);
    const cost = 12 * y1 + 12 * y2, fits = cost <= bdRoom;
    const ccD = Math.min(X - (fits ? cost : 0), CC);
    out.temp = { price: P, rate: s.rate, fits, cost, pay: base, year1: base.total - (fits ? y1 : 0), year2: base.total - (fits ? y2 : 0),
      toCC: ccD, cash: L0.down + CC - ccD, unused: X - (fits ? cost : 0) - ccD };
    out.temp.fiveYear = (out.base.cash - out.temp.cash) + (fits ? cost : 0);

    return out;
  }

  // What putting more money down does to the payment.
  function extraDown(s, extraDollars) {
    const P = s.price, T = s.term || 30;
    const a = loanFor(P, s), dp2 = Math.min(100, s.downPct + extraDollars / P * 100), b = loanFor(P, s, dp2);
    const pa = payment(a, s.rate, T).total, pb = payment(b, s.rate, T).total;
    const saves = pa - pb;
    return { extra: extraDollars, saves, months: saves > 0 ? extraDollars / saves : Infinity, newDownPct: dp2, miGone: a.miMonthly > 0 && b.miMonthly === 0 };
  }

  // Full-price payment and total interest for each loan length.
  function terms(s, rates) {
    return PROGRAMS[s.type].terms.map(t => {
      const L = loanFor(s.price, Object.assign({}, s, { term: t }));
      const r = rates[t], p = payment(L, r, t);
      return { term: t, rate: r, pay: p, interest: p.pi * t * 12 - L.loan };
    });
  }

  const api = { PROGRAMS, pi, loanFor, limits, compare, extraDown, terms };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OfferMath = api;
})(this);
