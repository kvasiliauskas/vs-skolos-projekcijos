/* Lietuvos VS skolos projekcijų įrankio sąsaja */
{
  const D = window.DATA.static, G = window.DATA.sodra, E = window.DebtEngine;
  const DEF = Object.assign({}, E.DEFAULTS, { admBase: 'A', admPct: 0 });
  // Viešojo valdymo (COFOG 01) išlaidos 2024 m., % BVP: VDA, valdžios sektoriaus išlaidos pagal COFOG; BVP 79 792,5 mln. Eur
  const ADM = { A: 1120.9 / 79792.5 * 100, F: 2148.5 / 79792.5 * 100 };
  const run = (o) => E.project(D, G, Object.assign({}, o, { adm: ADM[o.admBase] * o.admPct / 100 }));
  const $ = id => document.getElementById(id);
  const nf = (v, d = 1) => v == null || !isFinite(v) ? '–' : v.toLocaleString('lt-LT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sg = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '±') + nf(Math.abs(v), d);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const RULES = [['A8', 'Dabartinė taisyklė (8 str.)'], ['FR', 'Dabartinė taisyklė, įšaldymas'], ['Y7', '7 metų vidurkis (indeksuojama visada)'], ['CPI', 'Pagal VKI'], ['MIX', '50 % DU ir 50 % VKI']];
  const RAS = [['65', '65 m. (pastovus)'], ['67', '67 m. iki 2037 m. (+3 mėn. per metus)'], ['68', '68 m. iki 2041 m. (+3 mėn. per metus)'], ['LE', 'Susietas su gyvenimo trukme']];
  // Valdikliai: [id, grupė, tipas, etiketė, min, max, žingsnis, vienetai] arba select su parinktimis
  const GROUPS = [
    ['Makroekonomika', true, [
      ['g', 'r', 'Realusis BVP augimas', 0, 4, 0.1, ' %'],
      ['gPath', 'c', 'Naudoti EK projekcijos augimo kelią'],
      ['defl', 'r', 'BVP defliatorius', 0, 5, 0.1, ' %'],
      ['deflPath', 'c', 'Naudoti EK projekcijos defliatoriaus kelią'],
      ['rate', 'r', 'Naujo skolinimosi palūkanų norma', 2, 8, 0.1, ' %']]],
    ['Rizikos premija', false, [
      ['premMode', 's', 'Premija naujai skolai nuo 2030 m.', [[0, 'Netaikoma'], [1, 'Pastovi'], [2, 'Priklauso nuo skolos lygio']]],
      ['premConst', 'r', 'Pastovi premija', 0, 3, 0.1, ' p. p.'],
      ['premBeta', 'r', 'Premija už 1 p. p. skolos virš slenksčio', 0, 0.1, 0.005, ' p. p.', 3],
      ['premThr', 'r', 'Skolos slenkstis', 40, 100, 1, ' % BVP', 0]]],
    ['Fiskalinė politika', true, [
      ['cons', 'r', 'Pirminio balanso pagerinimas, palyginti su 2029 m.', -3, 5, 0.1, ' p. p. BVP'],
      ['consYears', 'r', 'Per kiek metų įvedamas', 1, 10, 1, ' m.', 0],
      ['revShare', 'r', 'Dalis, įgyvendinama pajamų priemonėmis', 0, 100, 5, ' %', 0],
      ['defT', 'r', 'Gynybos išlaidų tikslas', 2, 6, 0.1, ' % BVP'],
      ['defStart', 'r', 'Tikslo siekiama nuo', 2030, 2040, 1, ' m.', 0],
      ['defYears', 'r', 'Per kiek metų pasiekiamas', 1, 10, 1, ' m.', 0],
      ['mult', 'c', 'Įskaičiuoti politikos poveikį BVP (multiplikatoriai)'],
      ['multExp', 'r', 'Išlaidų multiplikatorius', 0, 1.5, 0.05, '', 2],
      ['multRev', 'r', 'Pajamų multiplikatorius', 0, 1.5, 0.05, '', 2]]],
    ['Pajamos', false, [
      ['pitEl', 'r', 'GPM elastingumas DU fondui', 0.8, 1.4, 0.05, '', 2],
      ['citEl', 'r', 'Pelno mokesčio elastingumas BVP', 0.8, 1.4, 0.05, '', 2],
      ['consGap', 'r', 'Vartojimo augimas, palyginti su BVP', -1, 1, 0.05, ' p. p.', 2],
      ['excIdx', 's', 'Akcizų tarifai', [[1, 'Indeksuojami pagal defliatorių'], [0, 'Neindeksuojami']]]]],
    ['Senėjimas ir pensijos', true, [
      ['rule', 's', 'Pensijų indeksavimo taisyklė', RULES],
      ['ra', 's', 'Pensinis amžius nuo 2030 m.', RAS],
      ['ageing', 'c', 'Įskaičiuoti demografijos poveikį išlaidoms'],
      ['sodraMethod', 's', 'Pensijų išlaidos', [[2, '„Sodros“ modelis'], [1, 'EK 2024 m. senėjimo ataskaita'], [3, 'Pastovios % BVP']]],
      ['healthEl', 'r', 'Sveikatos išlaidų elastingumas BVP gyventojui', 0.8, 1.5, 0.05, '', 2]]],
    ['Viešasis valdymas (COFOG 01)', false, [
      ['admBase', 's', 'Kurios išlaidos mažinamos', [['A', 'Administravimas: 1,4 % BVP'], ['F', 'Visos be palūkanų: 2,7 % BVP']]],
      ['admPct', 'r', 'Kiek sumažinama nuo 2030 m.', 0, 100, 5, ' %', 0]]],
    ['„Sodros“ rezervas ir finansavimas', false, [
      ['resMode', 's', '„Sodros“ perteklius po 2029 m.', [[2, 'Investuojamas užsienyje (rezervas)'], [1, 'Finansuoja valdžią (rezervas nedidėja)'], [3, 'Kaupiamas iki tikslo, likutis – valdžiai']]],
      ['resTarget', 'r', 'Rezervo tikslas', 50, 300, 10, ' % metinių išlaidų', 0],
      ['resRet', 'r', 'Rezervo grąža', 0, 6, 0.1, ' %'],
      ['ltShare', 'r', 'Rezervo dalis Lietuvos VVP', 0, 50, 1, ' %', 0],
      ['prefund', 'c', '2029 m. iš anksto pasiskolintos lėšos naudojamos 2030 m.']]]
  ];
  const CTL = {}; GROUPS.forEach(g => g[2].forEach(c => CTL[c[0]] = c));
  const KEYS = Object.keys(CTL);
  const PRESETS = [
    ['Bazinis', {}],
    ['Palūkanos 5,6 %', { rate: 5.6 }],
    ['Lėtesnis augimas 1,5 %', { g: 1.5 }],
    ['Gynyba 3,5 % nuo 2032 m.', { defT: 3.5, defStart: 2032, defYears: 3 }],
    ['Konsolidavimas 2 p. p. per 5 m.', { cons: 2, consYears: 5 }],
    ['Pensinis amžius 67 m.', { ra: '67' }],
    ['Indeksuojama visada', { rule: 'Y7' }],
    ['Perteklius finansuoja valdžią', { resMode: 1 }],
    ['Be viešojo valdymo išlaidų', { admBase: 'F', admPct: 100 }]
  ];

  let S = Object.assign({}, DEF);
  const hist = [];
  const base = run(DEF);

  // ---------- Valdikliai ----------
  const ctlHtml = c => {
    const [id, t, lab] = c;
    if (t === 'c') return `<div class="ctl chk"><label><input type="checkbox" id="i-${id}"> ${lab}</label></div>`;
    if (t === 's') return `<div class="ctl"><label for="i-${id}">${lab}</label><select id="i-${id}">${c[3].map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>`;
    return `<div class="ctl"><label for="i-${id}">${lab}<output id="o-${id}"></output></label><input type="range" id="i-${id}" min="${c[3]}" max="${c[4]}" step="${c[5]}"></div>`;
  };
  $('controls').innerHTML = GROUPS.map(([name, open, cs]) => `<details class="grp"${open ? ' open' : ''}><summary>${name}</summary>${cs.map(ctlHtml).join('')}</details>`).join('');
  const typed = (id, v) => typeof DEF[id] === 'number' ? +v : typeof DEF[id] === 'boolean' ? !!v : String(v);
  KEYS.forEach(id => {
    const el = $('i-' + id), c = CTL[id];
    const ev = c[1] === 'r' ? 'input' : 'change';
    if (c[1] === 'r') el.addEventListener('pointerdown', () => push(), { passive: true });
    el.addEventListener(ev, () => { if (c[1] !== 'r') push(); S[id] = typed(id, c[1] === 'c' ? el.checked : el.value); update(); });
    if (c[1] === 'r') el.addEventListener('keydown', e => { if (/Arrow|Page|Home|End/.test(e.key)) push(); });
  });
  function push() { const last = hist[hist.length - 1]; if (!last || JSON.stringify(last) !== JSON.stringify(S)) { hist.push(Object.assign({}, S)); if (hist.length > 60) hist.shift(); } }
  function syncInputs() {
    KEYS.forEach(id => {
      const el = $('i-' + id), c = CTL[id];
      if (c[1] === 'c') el.checked = !!S[id]; else el.value = S[id];
      if (c[1] === 'r') $('o-' + id).textContent = nf(S[id], c[7] ?? 1) + c[6];
    });
    const dis = (id, off) => { const el = $('i-' + id); el.disabled = off; el.closest('.ctl').style.opacity = off ? .45 : 1; };
    dis('g', S.gPath); dis('defl', S.deflPath);
    dis('premConst', S.premMode !== 1); dis('premBeta', S.premMode !== 2); dis('premThr', S.premMode !== 2);
    dis('consYears', !S.cons && !S.admPct); dis('revShare', !S.mult); dis('multExp', !S.mult); dis('multRev', !S.mult);
    dis('defStart', S.defT === DEF.defT); dis('defYears', S.defT === DEF.defT);
    dis('resTarget', S.resMode !== 3); dis('ltShare', S.resMode === 1);
    dis('rule', S.sodraMethod !== 2); dis('ra', false);
  }
  $('presets').innerHTML = PRESETS.map(([n], i) => `<button type="button" data-p="${i}" aria-pressed="false">${n}</button>`).join('');
  $('presets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; push(); S = Object.assign({}, DEF, PRESETS[+b.dataset.p][1]); update(); });
  $('undo').addEventListener('click', () => { if (hist.length) { S = hist.pop(); update(); } });
  $('reset').addEventListener('click', () => { push(); S = Object.assign({}, DEF); update(); });

  // ---------- Būsena nuorodoje (#raktas-reikšmė-...) ----------
  const enc = v => typeof v === 'boolean' ? (v ? '1' : '0') : typeof v === 'number' ? (v < 0 ? 'n' : '') + String(+Math.abs(v).toFixed(4)).replace('.', 'p') : v;
  const dec = (id, s) => typeof DEF[id] === 'boolean' ? s === '1' : typeof DEF[id] === 'number' ? (s[0] === 'n' ? -1 : 1) * parseFloat(s.replace(/^n/, '').replace('p', '.')) : s;
  const toHash = () => KEYS.filter(k => S[k] !== DEF[k]).map(k => k + '-' + enc(S[k])).join('-');
  function fromHash(h) {
    const p = h.replace(/^#/, '').split('-'), o = {};
    for (let i = 0; i + 1 < p.length; i += 2) if (KEYS.includes(p[i])) { const v = dec(p[i], p[i + 1]); if (v === v) o[p[i]] = v; }
    return o;
  }
  $('share').addEventListener('click', async () => {
    const h = toHash(); try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) { }
    const url = location.href.split('#')[0] + (h ? '#' + h : '');
    try { await navigator.clipboard.writeText(url); $('shareMsg').textContent = 'Nuoroda nukopijuota.'; }
    catch (e) { $('shareMsg').textContent = url; }
  });
  window.addEventListener('hashchange', () => { const o = fromHash(location.hash); if (Object.keys(o).length) { push(); S = Object.assign({}, DEF, o); update(); } });

  // ---------- SVG grafikai ----------
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const charts = {};
  function chart(id, spec) { charts[id] = spec; draw(id); }
  function draw(id) {
    const svg = $(id), sp = charts[id]; if (!sp) return;
    const W = svg.clientWidth || 600, H = svg.clientHeight || 340, narrow = W < 520;
    const m = { l: 44, r: narrow ? 70 : 120, t: 14, b: 28 };
    const xs = sp.years, x0 = xs[0], x1 = xs[xs.length - 1];
    let lo = Infinity, hi = -Infinity;
    sp.series.forEach(s => s.data.forEach(v => { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
    (sp.refs || []).forEach(r => { lo = Math.min(lo, r.y); hi = Math.max(hi, r.y); });
    if (sp.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    const span = hi - lo || 1, stepRaw = span / 5, pw = Math.pow(10, Math.floor(Math.log10(stepRaw)));
    const step = [1, 2, 2.5, 5, 10].map(k => k * pw).find(k => k >= stepRaw);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Yp = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    let o = '';
    if (sp.shade) sp.shade.forEach(([a, b, l]) => { o += `<rect x="${X(a)}" y="${m.t}" width="${X(b) - X(a)}" height="${H - m.t - m.b}" fill="var(--soft)"/>`; o += `<text x="${(X(a) + X(b)) / 2}" y="${m.t + 14}" text-anchor="middle">${l}</text>`; });
    for (let v = lo; v <= hi + 1e-9; v += step) o += `<line x1="${m.l}" x2="${W - m.r}" y1="${Yp(v)}" y2="${Yp(v)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${Yp(v) + 4}" text-anchor="end">${nf(v, step < 1 ? 1 : 0)}</text>`;
    if (sp.zero && lo < 0) o += `<line x1="${m.l}" x2="${W - m.r}" y1="${Yp(0)}" y2="${Yp(0)}" stroke="var(--grey)"/>`;
    const tstep = narrow ? 10 : 5;
    xs.forEach(y => { if (y % tstep === 0) o += `<text x="${X(y)}" y="${H - 8}" text-anchor="middle">${y}</text>`; });
    (sp.refs || []).forEach(r => { o += `<line x1="${m.l}" x2="${W - m.r}" y1="${Yp(r.y)}" y2="${Yp(r.y)}" stroke="var(--grey)" stroke-dasharray="2 4"/><text x="${m.l + 4}" y="${Yp(r.y) - 5}">${r.l}</text>`; });
    const labs = [];
    sp.series.forEach(s => {
      let d = '', pen = false;
      s.data.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Yp(v).toFixed(1); pen = true; });
      o += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.5}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
      if (s.l) { const li = s.data.length - 1; if (s.data[li] != null) labs.push({ y: Yp(s.data[li]), t: s.l + ' ' + nf(s.data[li]), c: s.c, x: X(xs[li]) }); }
    });
    labs.sort((a, b) => a.y - b.y); for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 16) labs[i].y = labs[i - 1].y + 16;
    labs.forEach(l => { o += `<circle cx="${l.x}" cy="${l.y}" r="0"/><text class="lab" x="${l.x + 6}" y="${l.y + 4}" style="fill:${l.c}">${esc(narrow ? l.t.replace(/^.* (?=[-−\d])/, '') : l.t)}</text>`; });
    o += `<line id="${id}-h" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-opacity=".35" visibility="hidden"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = o;
    sp._geo = { X, m, W, H };
  }
  const tip = $('tip');
  function hover(id, e) {
    const sp = charts[id]; if (!sp || !sp._geo) return; const { X, m, W } = sp._geo, svg = $(id), r = svg.getBoundingClientRect();
    const px = (e.clientX - r.left) * (W / r.width); const xs = sp.years;
    let i = Math.round((px - m.l) / (X(xs[1]) - X(xs[0]))); i = Math.max(0, Math.min(xs.length - 1, i));
    const h = $(id + '-h'); h.setAttribute('x1', X(xs[i])); h.setAttribute('x2', X(xs[i])); h.setAttribute('visibility', 'visible');
    const rows = sp.series.filter(s => s.tip !== false && s.data[i] != null).map(s => `<div><span style="color:${s.c}">■</span> ${esc(s.name)}: <b>${nf(s.data[i], 1)}</b></div>`).join('');
    tip.innerHTML = `<b>${xs[i]} m.</b>${rows}`; tip.style.display = 'block';
    const tx = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8); tip.style.left = tx + 'px'; tip.style.top = (e.clientY - tip.offsetHeight - 12 < 0 ? e.clientY + 16 : e.clientY - tip.offsetHeight - 12) + 'px';
  }
  ['cDebt', 'cBal', 'cRev', 'cSodra'].forEach(id => {
    const svg = $(id);
    svg.addEventListener('pointermove', e => hover(id, e));
    svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; const h = $(id + '-h'); if (h) h.setAttribute('visibility', 'hidden'); });
  });
  const ro = new ResizeObserver(() => Object.keys(charts).forEach(draw)); ['cDebt', 'cBal', 'cRev', 'cSodra'].forEach(id => ro.observe($(id)));
  const mo = new MutationObserver(() => Object.keys(charts).forEach(draw)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Pagalbinės ----------
  const HY = D.hist.years, Y = D.years, A = Y.indexOf(D.anc), YE = Y.length - 1;
  const allYears = [...HY.filter(y => y < Y[0]), ...Y];
  const join = (h, r) => [...HY.filter(y => y < Y[0]).map(y => h[HY.indexOf(y)]), ...r];
  const only = (a, from, to) => a.map((v, i) => allYears[i] >= from && allYears[i] <= to ? v : null);
  const yi = y => Y.indexOf(y);

  function solve(target) {
    const f = d => { const r = run(Object.assign({}, S, { cons: S.cons + d })); return target(r); };
    let a = -10, b = 15, fa = f(a), fb = f(b);
    if (fa * fb > 0) return null;
    for (let k = 0; k < 50; k++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
    return (a + b) / 2;
  }

  // ---------- Atnaujinimas ----------
  let R = base;
  function update() {
    syncInputs();
    R = run(S);
    const same = (o) => KEYS.every(k => (k in o ? o[k] : DEF[k]) === S[k]);
    document.querySelectorAll('#presets button').forEach(b => b.setAttribute('aria-pressed', same(PRESETS[+b.dataset.p][1])));
    try { localStorage.setItem('vs-skola-busena', JSON.stringify(S)); } catch (e) { }
    const d45 = R.debt[YE], b45 = base.debt[YE], dd = d45 - b45, slope = R.debt[YE] - R.debt[YE - 1];
    const cross = Y.find((y, i) => i > A && R.debt[i] >= 60 && R.debt[i - 1] < 60);
    $('finding').textContent = (Math.abs(dd) < 0.05 ? `Baziniame scenarijuje skola 2045 m. pasiektų ${nf(d45)} % BVP` :
      `Pagal pasirinktas prielaidas skola 2045 m. pasiektų ${nf(d45)} % BVP – ${nf(Math.abs(dd))} p. p. ${dd > 0 ? 'daugiau' : 'mažiau'} nei baziniame scenarijuje`) +
      (slope > 0.15 ? `, ir vis dar didėtų (${sg(slope)} p. p. per metus)` : slope < -0.15 ? `, ir jau mažėtų (${sg(slope)} p. p. per metus)` : ', ir būtų beveik stabilizavusis') +
      (cross ? `. 60 % riba būtų peržengta ${cross} m.` : '.');
    const K = [
      ['Skola 2030 m.', R.debt[yi(2030)], base.debt[yi(2030)], '% BVP'],
      ['Skola 2035 m.', R.debt[yi(2035)], base.debt[yi(2035)], '% BVP'],
      ['Skola 2045 m.', d45, b45, '% BVP'],
      ['Balansas 2045 m.', R.bal[YE], base.bal[YE], '% BVP', true],
      ['Palūkanos 2045 m.', R.interest[YE], base.interest[YE], '% BVP'],
      ['Pakeitimo norma 2045 m.', R.rr[YE] * 100, base.rr[YE] * 100, '%', true],
      ['Rezervas 2045 m.', S.resMode === 1 ? null : R.reserveToSpending[YE] * 100, base.reserveToSpending[YE] * 100, '% išlaidų', true]
    ];
    $('kpis').innerHTML = K.map(([l, v, b, u, good]) => { const d = v - b, cls = Math.abs(d) < 0.05 ? '' : (d > 0) !== !!good ? 'up' : 'down';
      return `<div class="kpi"><span>${l}</span><b>${nf(v)}</b><span>${u}</span><i class="${cls}">${v == null ? 'netaikoma' : Math.abs(d) < 0.05 ? 'kaip bazinis' : sg(d) + ' p. p.'}</i></div>`; }).join('');

    const red = css('--red'), blue = css('--blue'), ink = css('--ink'), grey = css('--grey'), mut = css('--mut');
    const dAll = join(D.hist.debt, R.debt), bAll = join(D.hist.debt, base.debt);
    chart('cDebt', { years: allYears, shade: [[2025.5, 2029, 'FM prognozė']], refs: [{ y: 60, l: '60 % (ES taisyklė)' }],
      series: [
        { name: 'Bazinis', l: 'Bazinis', data: only(bAll, D.anc, 2045), c: grey, dash: '6 5', w: 2 },
        { name: 'Faktas', data: only(dAll, 2008, 2025), c: ink },
        { name: 'FM prognozė', data: only(dAll, 2025, D.anc), c: ink, dash: '2 4' },
        { name: 'Jūsų scenarijus', l: 'Jūsų', data: only(dAll, D.anc, 2045), c: red, w: 3.5 }] });
    chart('cBal', { years: allYears, zero: true, refs: [{ y: -3, l: '−3 %' }], shade: [[2025.5, 2029, '']],
      series: [
        { name: 'Balansas (bazinis)', data: only(join(D.hist.bal, base.bal), D.anc, 2045), c: grey, dash: '6 5', w: 2 },
        { name: 'Palūkanos', l: 'Palūkanos', data: join(D.hist.interest, R.interest), c: grey, w: 2 },
        { name: 'Pirminis balansas', l: 'Pirminis', data: join(D.hist.pb, R.pb), c: blue },
        { name: 'Balansas', l: 'Balansas', data: join(D.hist.bal, R.bal), c: red, w: 3 }] });
    const rs = S.revShare / 100, ry = Y.slice(A);
    const revA = c => c.vat + c.exc + c.oth_prod + c.pit + c.cit + c.oth_cur + c.ssc + c.oth_rev;
    const rev = ry.map((_, k) => k === 0 ? revA(D.c) : R.rev[A + k] + rs * (R.cons[A + k] - R.adm[A + k]));
    const exp = ry.map((_, k) => k === 0 ? D.c.prim_exp : R.exp[A + k] - (1 - rs) * (R.cons[A + k] - R.adm[A + k]) - R.adm[A + k]);
    chart('cRev', { years: ry, series: [{ name: 'Pajamos', l: 'Pajamos', data: rev, c: blue }, { name: 'Pirminės išlaidos', l: 'Išlaidos', data: exp, c: red }] });
    chart('cSodra', { years: Y, refs: [{ y: 100, l: 'Rezervas = metinės išlaidos' }],
      series: [
        { name: 'Pakeitimo norma (bazinis)', data: base.rr.map(v => v * 100), c: grey, dash: '6 5', w: 2 },
        { name: 'Pakeitimo norma', l: 'Pak. norma', data: R.rr.map(v => v * 100), c: red },
        { name: 'Rezervas, % išlaidų', l: 'Rezervas', data: S.resMode === 1 ? Y.map(() => null) : R.reserveToSpending.map(v => v == null ? null : v * 100), c: blue }] });

    // išskaidymas
    const sum = k => R.dec[k].slice(A + 1).reduce((a, b) => a + b, 0);
    const parts = [['Palūkanos', sum('interest')], ['BVP augimas', sum('growth')], ['Pirminis deficitas be „Sodros“', sum('cg')],
      ['„Sodros“ perteklius ir rezervo pajamos', sum('other')], ['Skolos ir deficito derinimas (rezervo kaupimas)', sum('sfa') + sum('mil')]];
    const tot = R.debt[YE] - R.debt[A], mx = Math.max(...parts.map(p => Math.abs(p[1])), Math.abs(tot));
    const bar = (l, v, cls = '') => { const w = Math.abs(v) / mx * 50; return `<div class="bar ${cls}"><span>${l}</span><div class="tr"><div class="f" style="left:${v < 0 ? 50 - w : 50}%;width:${w}%;background:${v < 0 ? 'var(--blue)' : 'var(--red)'}"></div></div><b>${sg(v)}</b></div>`; };
    $('decomp').innerHTML = parts.map(p => bar(p[0], p[1])).join('') + bar(`Skolos pokytis ${D.anc}–2045 m.`, tot, 'tot');

    // tikslų sprendimas
    $('solveYears').textContent = S.consYears + ' m.';
    const goals = [
      ['Stabilizuoti skolą', 'kad 2045 m. skola nebedidėtų', r => r.debt[YE] - r.debt[YE - 1]],
      [`Išlaikyti ${nf(R.debt[A])} % (${D.anc} m. lygį)`, 'kad 2045 m. skola grįžtų į 2029 m. lygį', r => r.debt[YE] - r.debt[A]],
      ['Pasiekti 60 % 2045 m.', 'kad 2045 m. skola būtų 60 % BVP', r => r.debt[YE] - 60]];
    const sol = goals.map(g => solve(g[2]));
    $('solve').innerHTML = goals.map((g, i) => `<div><span class="mut">${g[0]}</span><b>${sol[i] == null ? 'nepasiekiama' : sg(sol[i]) + ' p. p.'}</b><p>${g[1]}${sol[i] == null ? '' : ` (iš viso ${nf(S.cons + sol[i])} p. p. BVP)`}</p>${sol[i] == null ? '' : `<button class="btn" type="button" data-s="${i}">Taikyti</button>`}</div>`).join('');
    $('solve').onclick = e => { const b = e.target.closest('button'); if (!b) return; push(); S.cons = Math.round((S.cons + sol[+b.dataset.s]) * 100) / 100; update(); };

    // lentelė
    const cols = [['Metai', i => Y[i], 0], ['Skola', i => R.debt[i]], ['Balansas', i => R.bal[i]], ['Pirminis bal.', i => R.pb[i]], ['Palūkanos', i => R.interest[i]],
      ['Gynyba', i => i < A ? null : R.defence[i]], ['Nom. BVP, mlrd. Eur', i => R.gdp[i] / 1000], ['Naujos skolos norma, %', i => R.rate[i]],
      ['Pakeitimo norma, %', i => R.rr[i] * 100], ['Rezervas, % BVP', i => R.reserve[i]]];
    window._tbl = { cols, n: Y.length };
    $('tbl').innerHTML = `<thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${Y.map((y, i) => `<tr class="${i <= A ? 'fc' : 'proj'}">${cols.map(c => `<td>${c[2] === 0 ? y : nf(c[1](i))}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }
  const csv = () => { const { cols, n } = window._tbl; return [cols.map(c => c[0]).join(';'), ...Array.from({ length: n }, (_, i) => cols.map(c => { const v = c[1](i); return v == null ? '' : c[2] === 0 ? v : String(+v.toFixed(3)).replace('.', ','); }).join(';'))].join('\n'); };
  $('csv').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv()], { type: 'text/csv' })); a.download = 'vs_skolos_projekcija.csv'; document.body.appendChild(a); a.click(); a.remove(); });
  $('copyCsv').addEventListener('click', async e => { try { await navigator.clipboard.writeText(csv().replace(/;/g, '\t')); e.target.textContent = 'Nukopijuota'; } catch (err) { e.target.textContent = 'Nepavyko'; } setTimeout(() => e.target.textContent = 'Kopijuoti lentelę', 1600); });
  $('ver').textContent = 'FM 2027 m. biudžeto projektas (2026 m. spalis); Excel v6';

  // pradinė būsena: nuoroda > išsaugota > bazinis
  const fh = fromHash(location.hash);
  if (Object.keys(fh).length) S = Object.assign({}, DEF, fh);
  else { try { const s = JSON.parse(localStorage.getItem('vs-skola-busena') || 'null'); if (s) KEYS.forEach(k => { if (k in s && typeof s[k] === typeof DEF[k]) S[k] = s[k]; }); } catch (e) { } }
  update();
}
