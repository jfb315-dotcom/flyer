/* Offer Check math. No page code here, so it can be tested on its own (node).
   Every program figure below is an estimate the loan officer should keep
   current; the page shows them as assumptions, never as a quote. */
(function (root) {
  'use strict';

  // Program rules. Verify against current guidelines before relying on them.
  const PROGRAMS = {
    conv: { label: 'Conventional', minDown: 3 },
    fha:  { label: 'FHA', minDown: 3.5 },
    va:   { label: 'VA', minDown: 0 },
    usda: { label: 'USDA', minDown: 0 }
  };

  function pi(loan, ratePct, years) {
    const n = (years || 30) * 12, r = ratePct / 100 / 12;
    if (loan <= 0) return 0;
    if (r <= 0) return loan / n;
    return loan * r / (1 - Math.pow(1 + r, -n));
  }

  // Loan amount (with any financed upfront fee) and yearly mortgage insurance rate.
  function loanFor(price, s) {
    const base = price * (1 - s.downPct / 100);
    const ltv = price > 0 ? base / price : 0;
    let upfront = 0, miYearly = 0;
    if (s.type === 'conv') {
      if (ltv > 0.95) miYearly = 0.0055;
      else if (ltv > 0.90) miYearly = 0.0045;
      else if (ltv > 0.85) miYearly = 0.0030;
      else if (ltv > 0.80) miYearly = 0.0020;
    } else if (s.type === 'fha') {
      upfront = 0.0175;
      miYearly = ltv > 0.95 ? 0.0055 : 0.0050;
    } else if (s.type === 'va') {
      if (!s.vaExempt) upfront = s.downPct >= 10 ? 0.0125 : s.downPct >= 5 ? 0.015 : 0.0215;
    } else if (s.type === 'usda') {
      upfront = 0.01;
      miYearly = 0.0035;
    }
    return { base, loan: base * (1 + upfront), down: price - base, ltv, miMonthly: base * miYearly / 12 };
  }

  // Most the seller can pay toward this buyer's costs. VA: closing costs don't
  // count; buydowns and other concessions are capped at 4%.
  function concessionLimit(price, s, use) {
    if (s.type === 'va') return use === 'closing' ? Infinity : price * 0.04;
    if (s.type === 'fha' || s.type === 'usda') return price * 0.06;
    const ltv = 1 - s.downPct / 100;
    return price * (ltv > 0.90 ? 0.03 : ltv > 0.75 ? 0.06 : 0.09);
  }

  function monthly(price, rate, s, L) {
    const p = pi(L.loan, rate, s.years);
    const tax = (s.taxYearly || 0) / 12, ins = (s.insYearly || 0) / 12, hoa = s.hoaMonthly || 0;
    return { pi: p, mi: L.miMonthly, tax, ins, hoa, total: p + L.miMonthly + tax + ins + hoa };
  }

  // s: { price, give, type, downPct, rate, years, taxYearly, insYearly, hoaMonthly,
  //      closingCosts, vaExempt, rateDropPerPoint, maxPoints }
  function compare(s) {
    const P = s.price, X = Math.max(0, s.give || 0), CC = Math.max(0, s.closingCosts || 0);
    const out = {};

    // Full price, nothing from the seller.
    const L0 = loanFor(P, s);
    out.base = { price: P, rate: s.rate, loan: L0.loan, pay: monthly(P, s.rate, s, L0), cash: L0.down + CC };

    // A. Price cut.
    const PA = Math.max(0, P - X), LA = loanFor(PA, s);
    out.cut = { price: PA, rate: s.rate, loan: LA.loan, pay: monthly(PA, s.rate, s, LA), cash: LA.down + CC, used: X, lost: 0, overLimit: false };

    // B. Credit toward closing costs and prepaids.
    const limB = concessionLimit(P, s, 'closing');
    const allowedB = Math.min(X, limB), usedB = Math.min(allowedB, CC);
    out.credit = { price: P, rate: s.rate, loan: L0.loan, pay: out.base.pay, cash: L0.down + CC - usedB,
      used: usedB, lost: X - usedB, overLimit: X > limB, overCosts: allowedB > CC, limit: limB };

    // C. Permanent rate buydown with discount points.
    const limC = concessionLimit(P, s, 'buydown');
    const maxPts = s.maxPoints == null ? 4 : s.maxPoints, drop = s.rateDropPerPoint == null ? 0.25 : s.rateDropPerPoint;
    const allowedC = Math.min(X, limC);
    const points = Math.min(L0.loan > 0 ? allowedC / L0.loan * 100 : 0, maxPts);
    const spentC = points / 100 * L0.loan;
    const rateC = Math.max(0, s.rate - points * drop);
    // Whatever the points don't use goes to closing costs (within the same limit for VA too).
    const leftC = Math.min(allowedC - spentC, CC);
    out.points = { price: P, rate: rateC, points, loan: L0.loan, pay: monthly(P, rateC, s, L0), cash: L0.down + CC - leftC,
      used: spentC + leftC, lost: X - spentC - leftC, overLimit: X > limC, limit: limC, pointsCost: spentC };

    // D. 2-1 temporary buydown: 2 points lower in year 1, 1 lower in year 2.
    const limD = limC, allowedD = Math.min(X, limD);
    const full = pi(L0.loan, s.rate, s.years);
    const y1 = pi(L0.loan, Math.max(0, s.rate - 2), s.years), y2 = pi(L0.loan, Math.max(0, s.rate - 1), s.years);
    const cost21 = 12 * (full - y1) + 12 * (full - y2);
    const fits = allowedD >= cost21;
    const leftD = fits ? Math.min(allowedD - cost21, CC) : Math.min(allowedD, CC);
    const payFull = out.base.pay;
    out.temp = { price: P, rate: s.rate, loan: L0.loan, fits, cost: cost21,
      year1: fits ? payFull.total - (full - y1) : payFull.total,
      year2: fits ? payFull.total - (full - y2) : payFull.total,
      pay: payFull, cash: L0.down + CC - leftD,
      used: (fits ? cost21 : 0) + leftD, lost: X - (fits ? cost21 : 0) - leftD, overLimit: X > limD, limit: limD };

    return out;
  }

  const api = { PROGRAMS, pi, loanFor, concessionLimit, compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OfferMath = api;
})(this);
