/* Lietuvos VS skolos projekcijų variklis – Excel failo „VS_deficitai_ir_skola_prognozes_v6.xlsm“ (lapas „Variklis“) atkartojimas. */
(function (root) {
  'use strict';
  const LTC_W = [0.05, 0.05, 0.05, 0.05, 0.05, 0.2, 1, 2.5, 5, 9];
  const DEFAULTS = {
    g: 2.5, gPath: false, defl: 2.5, deflPath: false, rate: 4.6,
    premMode: 0, premConst: 0.5, premBase: 0, premBeta: 0.03, premThr: 60, premDef: 0,
    cons: 0, consYears: 1, mult: false, multExp: 0.75, multRev: 0.75, multFade: 3, semiEl: 0.399, revShare: 50,
    pitEl: 1, citEl: 1, consGap: 0, excIdx: 1,
    defT: 4.5, defStart: 2030, defYears: 1,
    ageing: true, sodraMethod: 2, healthEl: 1,
    rule: 'A8', ra: '65',
    resMode: 2, resRet: 3.4, ltShare: 14, resTarget: 100, prefund: true,
    liq: 0, milGap: 0, netLend: 0, adm: 0
  };
  // „Sodros“ modelio rezultatai suskaičiuoti Excel'yje kelioms nominaliojo BVP augimo reikšmėms;
  // tarpinėms reikšmėms interpoliuojama pagal vidutinį nominalųjį augimą nuo atspirties metų.
  function interpCombo(G, key, xs, A) {
    const recs = G.combos[key]; if (!recs) throw new Error('Nėra „Sodros“ derinio ' + key);
    const grid = G.grid, out = {};
    const w = x => { x = Math.min(Math.max(x, grid[0]), grid[grid.length - 1]); let k = 0; while (k < grid.length - 2 && x > grid[k + 1]) k++; const t = (x - grid[k]) / (grid[k + 1] - grid[k]); return [k, t]; };
    for (const f of ['r22', 'ck', 'cj', 'rr', 'idx', 'cn', 'gdp']) out[f] = recs[0][f].map((_, i) => {
      const [k, t] = w(xs[Math.max(i, A + 1)]); const a = recs[k][f][i], b = recs[k + 1][f][i];
      return a == null || b == null ? (a ?? b) : a + (b - a) * t; });
    const [k, t] = w(xs[A + 1]); out.cm_anc = recs[k].cm_anc + (recs[k + 1].cm_anc - recs[k].cm_anc) * t;
    // GDP of the grid run is only used to express the anchor reserve in % GDP: anchor GDP is the same in every run
    return out;
  }
  function project(D, G, o) {
    o = Object.assign({}, DEFAULTS, o || {});
    const Y = D.years, n = Y.length, A = D.years.indexOf(D.anc), c = D.c, fc = D.fc;
    const gS = Y.map((_, i) => i <= A ? null : (o.gArr ? o.gArr[i] : o.gPath ? D.path_g[i] : o.g)), pS = Y.map((_, i) => i <= A ? null : (o.deflPath ? D.path_defl[i] : o.defl));
    const xs = Y.map(() => null); let acc = 0;
    for (let i = A + 1; i < n; i++) { acc += ((1 + gS[i] / 100) * (1 + pS[i] / 100) - 1) * 100; xs[i] = acc / (i - A); }
    const combo = interpCombo(G, o.rule + '|' + o.ra, xs, A), demo = G.demo[o.ra];
    if (!demo) throw new Error('Nėra demografijos duomenų ' + o.ra);
    const s = o.ltShare / 100, r = o.resRet / 100;
    const arr = () => new Array(n).fill(null);
    const gdp = arr(), g = arr(), pi = arr(), nom = arr(), B = arr(), rP = arr(), PB = arr(), SFA = arr(), INT = arr(), BAL = arr(), DEBT = arr();
    const rev = arr(), exp = arr(), dfc = arr(), ageing = arr(), cons = arr(), m232 = arr(), R = arr(), r26 = arr(), prem = arr();
    const gnm = arr(), vat = arr(), exc = arr(), pit = arr(), cit = arr(), d95 = arr(), resInc = arr(), cj = arr(), res = arr();
    const dec = { interest: arr(), growth: arr(), cg: arr(), other: arr(), mil: arr(), sfa: arr() };
    for (let i = 0; i <= A; i++) {
      gdp[i] = fc.gdp[i]; g[i] = fc.rg[i]; pi[i] = fc.defl[i]; PB[i] = fc.pb[i]; SFA[i] = fc.sfa[i]; INT[i] = fc.interest[i];
      BAL[i] = fc.bal[i]; DEBT[i] = fc.debt[i]; B[i] = fc.borrow[i]; rP[i] = fc.rateP[i];
    }
    const gA = gdp[A];
    // anchor-year levels
    for (let i = 0; i <= A; i++) gnm[i] = gdp[i];
    vat[A] = c.vat; exc[A] = c.exc; pit[A] = c.pit; cit[A] = c.cit; dfc[A] = c.defence; m232[A] = 0; cons[A] = 0;
    R[A] = combo.cm_anc; r26[A] = combo.cm_anc / combo.gdp[A] * 100 * (1 - s);
    const p = k => demo[String(k)];
    const pop = i => { let t = 0; for (let k = 58; k <= 67; k++) t += p(k)[i]; return t; };
    const ltc = i => { let t = 0; for (let k = 0; k < 10; k++) t += LTC_W[k] * p(58 + k)[i]; return t; };
    const emp = i => p(69)[i];
    let hmul = 1;
    const red = (i) => { let t = 0; D.tranches.forEach(([m, sh]) => { for (let j = 1; j < i; j++) if (Y[j] === Y[i] - m) t += sh / 100 * B[j]; }); return t; };
    const intNew = (i) => { let t = 0; D.tranches.forEach(([m, sh]) => { for (let j = 1; j < i; j++) { if (Y[j] > Y[i] - m) t += sh / 100 * B[j] * rP[j] / 100; else if (Y[j] === Y[i] - m) t += 0.5 * sh / 100 * B[j] * rP[j] / 100; } }); return t; };
    const st230 = arr(), st231 = arr(), admC = arr(); admC[A] = 0;
    const ekA = D.ek_pens[A], r22A = combo.r22[A];
    for (let i = A + 1; i < n; i++) {
      const t = Y[i];
      g[i] = gS[i]; pi[i] = pS[i];
      nom[i] = ((1 + g[i] / 100) * (1 + pi[i] / 100) - 1) * 100;
      // fiscal measures and multipliers
      const ramp = Math.min(1, (t - D.anc) / o.consYears);
      admC[i] = o.adm * ramp;                     // viešojo valdymo išlaidų sumažinimas (išlaidų priemonė)
      cons[i] = (o.consArr ? o.consArr[i] : o.cons * ramp) + admC[i];   // consArr: metinis kelias (žaidimui)
      dfc[i] = o.defArr ? o.defArr[i] : c.defence + (o.defT - c.defence) * Math.min(1, Math.max(0, (t - o.defStart + 1) / o.defYears));
      const da = admC[i] - admC[i - 1], dc = cons[i] - (cons[i - 1] || 0) - da;
      st230[i] = o.revShare / 100 * dc; st231[i] = (1 - o.revShare / 100) * dc + da - (dfc[i] - dfc[i - 1]);
      let m = 0;
      if (o.mult) for (let j = A + 1; j <= i; j++) { const w = 1 - (t - Y[j]) / o.multFade; if (w > 0) m += (st230[j] * o.multRev + st231[j] * o.multExp) * w; }
      m232[i] = -m;
      gdp[i] = gdp[i - 1] * (1 + g[i] / 100) * (1 + pi[i] / 100) * (1 + m232[i] / 100) / (1 + m232[i - 1] / 100);
      gnm[i] = gnm[i - 1] * (1 + g[i] / 100) * (1 + pi[i] / 100);   // BVP be multiplikatorių poveikio: „Sodros“ eurai nuo jo nepriklauso
      const sc = gnm[i] / gdp[i];
      // revenue
      const cg = o.consGap;
      vat[i] = vat[i - 1] * (1 + (g[i] + cg) / 100) * (1 + pi[i] / 100) / (1 + nom[i] / 100);
      exc[i] = exc[i - 1] * (1 + (g[i] + cg) / 100) * (1 + o.excIdx * pi[i] / 100) / (1 + nom[i] / 100);
      pit[i] = pit[i - 1] * (1 + o.pitEl * nom[i] / 100) / (1 + nom[i] / 100);
      cit[i] = cit[i - 1] * (1 + o.citEl * nom[i] / 100) / (1 + nom[i] / 100);
      rev[i] = vat[i] + exc[i] + c.oth_prod + pit[i] + cit[i] + c.oth_cur + c.ssc + c.oth_rev;
      // demography
      hmul = hmul * Math.pow((1 + g[i] / 100) / (pop(i) / pop(i - 1)), o.healthEl - 1);
      const i73 = p(70)[i] / p(70)[A] / (pop(i) / pop(A)) * hmul;
      const i74 = ltc(i) / ltc(A) / (emp(i) / emp(A));
      const i75 = p(71)[i] / p(71)[A] / (emp(i) / emp(A));
      const i76 = pop(i) / pop(A) / (emp(i) / emp(A));
      d95[i] = o.sodraMethod === 1 ? D.ek_pens[i] - ekA : o.sodraMethod === 2 ? -(combo.r22[i] * sc - r22A) : 0;
      ageing[i] = (c.health * i73 - c.health) + (c.ltc * i74 - c.ltc) + (c.edu * i75 - c.edu) + (c.comp * i76 - c.comp) + d95[i];
      exp[i] = c.prim_exp + (dfc[i] - c.defence) + (o.ageing ? ageing[i] : 0);
      const pb99 = rev[i] - (c.prim_exp + dfc[i] - c.defence);
      // Sodra reserve
      const CK = combo.ck[i] * gnm[i] / 100; cj[i] = combo.cj[i] * gnm[i] / 100;
      let CW = R[i - 1] > 0 ? R[i - 1] * (1 + r) + CK : R[i - 1] + CK, CV = 0;
      if (o.resMode === 1) CV = CW - R[i - 1];
      else if (o.resMode === 3 && CW > 0) { const cj3 = cj[i - 3] != null ? cj[i - 3] : combo.cj[i - 3] * gnm[i - 3] / 100; CV = Math.max(0, CW - o.resTarget / 100 * cj[i] * Math.pow(cj[i] / cj3, 1 / 3)); }
      R[i] = CW - CV;
      r26[i] = o.resMode >= 2 ? Math.max(0, R[i]) / gdp[i] * 100 * (1 - s) : r26[A] * gA / gdp[i];
      resInc[i] = o.resRet * Math.max(0, r26[i - 1]) * gdp[i - 1] / gdp[i] / 100;
      const pbPct = pb99 - (o.ageing ? ageing[i] : 0) + cons[i] + o.semiEl * m232[i] + resInc[i]
        - c.res_inc * (1 - s) / gA * 100 - c.oneoff / gA * 100;
      PB[i] = pbPct * gdp[i] / 100;
      let sfaRes = 0;
      if (o.resMode >= 2) sfaRes = (1 - s) * (R[i - 1] > 0 ? Math.max(-R[i - 1], CK + R[i - 1] * r - CV) : Math.max(0, R[i]));
      SFA[i] = c.assets_grow * c.assets / 100 * (gdp[i] - gdp[i - 1]) - (i === A + 1 && o.prefund ? c.prefund : 0)
        + o.liq / 100 * (gdp[i] - gdp[i - 1]) + (o.milGap + o.netLend) / 100 * gdp[i] + sfaRes;
      // premium and borrowing
      const dPrev = DEBT[i - 1] / gdp[i - 1] * 100, bPrev = BAL[i - 1] / gdp[i - 1] * 100;
      prem[i] = o.premMode === 1 ? o.premConst : o.premMode === 2 ? o.premBase + o.premBeta * Math.max(0, dPrev - o.premThr) + o.premDef * Math.max(0, -bPrev - D.c275) : 0;
      rP[i] = (o.rateArr ? o.rateArr[i] : o.rate) + prem[i];
      const oldInt = fc.old_int[i], newInt = intNew(i), redAll = fc.old_red[i] + red(i);
      B[i] = (-PB[i] + (oldInt + newInt + c.calib) + SFA[i] + redAll) / (1 - 0.5 * rP[i] / 100);
      INT[i] = oldInt + newInt + c.calib + 0.5 * rP[i] / 100 * B[i];
      BAL[i] = PB[i] - INT[i];
      DEBT[i] = DEBT[i - 1] - BAL[i] + SFA[i];
      // decomposition (p. p. BVP)
      const gr = (gdp[i] / gdp[i - 1] - 1) * 100;
      dec.interest[i] = INT[i] / gdp[i] * 100; dec.growth[i] = -dPrev * gr / (100 + gr);
      dec.other[i] = -(D.other_anc / gA * 100 + (combo.ck[i] * sc - combo.ck[A]) + resInc[i] - c.res_inc * (1 - s) / gA * 100);
      dec.cg[i] = -pbPct - dec.other[i]; dec.mil[i] = o.milGap; dec.sfa[i] = SFA[i] / gdp[i] * 100 - o.milGap;
      res[i] = R[i] / cj[i];
    }
    const pct = a => a.map((v, i) => v == null ? null : v / gdp[i] * 100);
    return {
      years: Y, anc: D.anc, gdp, g, defl: pi, debt: pct(DEBT), bal: pct(BAL), pb: pct(PB), interest: pct(INT), sfa: pct(SFA),
      debtEur: DEBT, rev, exp, defence: dfc, ageing, sodra: d95, cons, adm: admC, rate: rP, prem, borrow: pct(B),
      implicitRate: INT.map((v, i) => i > 0 && v != null ? v / DEBT[i - 1] * 100 : null),
      reserve: R.map((v, i) => v == null ? null : v / gdp[i] * 100), reserveToSpending: res,
      rr: combo.rr, idx: combo.idx, dec, mult: m232, opt: o
    };
  }
  const api = { project, DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DebtEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
