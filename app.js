{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const GROUND = { celadon: '#a5c9bb', tenmoku: '#dfa35c', cobalt: '#9db1e3', copper: '#de9a90' };
const CHIP = { celadon: '#8fbcab', tenmoku: '#3a1a0a', cobalt: '#1d3a94', copper: '#8c1622' };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('bozhan.' + k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem('bozhan.' + k, JSON.stringify(v)); } catch {} };

let lang = load('lang', /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en');
let cur = load('cur', lang === 'zh' ? 'cny' : 'gbp');
let glaze = load('glaze', 'celadon'); if (!GLAZES[glaze]) glaze = 'celadon';
let basket = load('basket', {}), sold = load('sold', {}), order = load('order', null);
let draft = { region: '', pay: 'ok' }, qty = 1, undo = null, toastTimer;

const t = (k, v = {}) => TEXT[k][lang].replace(/\{(\w)\}/g, (_, x) => v[x]);
const L = o => o[lang];
const money = n => (cur === 'gbp' ? '£' : '¥') + n.toLocaleString('en-GB');
const split = id => id.split('-');
const price = id => { const [p, g] = split(id); return POTS[p][cur] + GLAZES[g].extra[cur]; };
const stock = id => Math.max(0, STOCK[id] - (sold[id] || 0));
const lines = () => Object.entries(basket).filter(([id, n]) => id in STOCK && n > 0);
const count = () => lines().reduce((a, [, n]) => a + n, 0);
const subtotal = () => lines().reduce((a, [id, n]) => a + price(id) * n, 0);
const shipCost = r => { const s = SHIPPING[r]; return !s ? null : subtotal() >= (cur === 'gbp' ? s.freeGbp : s.freeCny) ? 0 : s[cur]; };
const label = id => { const [p, g] = split(id); return lang === 'zh' ? GLAZES[g].zh + POTS[p].zh : POTS[p].en + ', ' + GLAZES[g].en.toLowerCase(); };
const stockText = id => { const n = stock(id); return n === 0 ? t('sold') : n === 1 ? t('last') : t('left', { n }); };
const pic = (id, cls = '', size = 760, lazy = true) => `<img class="${cls}" src="assets/${id}.webp" width="${size}" height="${size}" alt="${esc(label(id))}"${lazy ? ' loading="lazy"' : ''}>`;

const rack = name => `<fieldset class="rack" role="radiogroup" aria-label="${t('rack')}">${Object.entries(GLAZES).map(([g, o]) =>
  `<label><input type="radio" name="${name}" value="${g}"${g === glaze ? ' checked' : ''}><img src="assets/tile-${g}.webp" width="360" height="460" alt=""><span>${L(o)}</span></label>`).join('')}</fieldset>`;
const steps = (n, max, attr) => `<div class="step" role="group" aria-label="${t('qty')}"><button type="button" ${attr} data-by="-1" aria-label="${t('less')}"${n <= 1 ? ' disabled' : ''}>−</button><output>${n}</output><button type="button" ${attr} data-by="1" aria-label="${t('more')}"${n >= max ? ' disabled' : ''}>+</button></div>`;
const totals = r => { const s = shipCost(r); return `<div class="sum"><div><span>${t('subtotal')}</span><span>${money(subtotal())}</span></div>${s === null ? '' : `<div><span>${t('ship')}</span><span>${s ? money(s) : t('free')}</span></div><div class="tot"><span>${t('total')}</span><span>${money(subtotal() + s)}</span></div>`}</div>`; };

const views = {
  shop() {
    const card = p => { const id = p + '-' + glaze; return `<a class="pot" data-pot="${p}" href="#${id}" style="--span:${POTS[p].span}"><div class="pic">${pic(id)}</div><div class="txt"><h3>${L(POTS[p])}</h3><p class="row"><span>${money(price(id))}</span>${stock(id) < 3 ? `<small>${stockText(id)}</small>` : ''}</p></div></a>`; };
    const [a, b, c, ...rest] = Object.keys(POTS);
    return `<section class="hero wrap"><div class="say"><h1>${t('hero')}</h1><p>${t('heroSub')}</p></div>
<img class="family" src="assets/group-${glaze}.webp" width="1500" height="1050" alt="${esc(L(GLAZES[glaze]))}" fetchpriority="high">
<div class="pick"><p class="rack-title">${t('rack')}</p>${rack('glaze-hero')}</div></section>
<section class="shelf wrap" id="shelf"><h2>${t('shelf')}</h2><p>${t('shelfIn')} <strong>${L(GLAZES[glaze])}</strong></p>
<div class="pots">${[a, b, c].map(card).join('')}<p class="scale">${t('scale')}</p>${rest.map(card).join('')}</div></section>
<section class="metals"><div class="wrap"><h2>${t('science')}</h2><ul>${Object.entries(GLAZES).map(([g, o]) => `<li><img src="assets/tile-${g}.webp" width="360" height="460" alt="" loading="lazy"><div><h3>${L(o)}</h3><strong>${L(o.metal)}</strong><p>${L(o.note)}</p></div></li>`).join('')}</ul></div></section>
<section class="facts wrap"><div><h2>${t('delivery')}</h2><p>${t('deliveryP')}</p></div><div><h2>${lang === 'zh' ? '30天退换' : '30 days to change your mind'}</h2><p>${t('returnsP')}</p></div><div><h2>${lang === 'zh' ? '日常使用' : 'Everyday use'}</h2><p>${t('careP')}</p></div></section>`;
  },
  product(id) {
    const [p, g] = split(id), o = POTS[p], n = stock(id), inB = basket[id] || 0, room = n - inB; qty = Math.max(1, Math.min(qty, room || 1));
    const spec = [['height', o.h / 10 + ' cm'], ['width', o.d / 10 + ' cm'], o.ml && ['holds', o.ml + ' ml'], ['weight', o.g + ' g']].filter(Boolean);
    return `<article class="product wrap"><a class="back" href="#shop">${t('back')}</a>${pic(id, 'big', 760, false)}
<div class="info"><h1>${L(o)}</h1><p class="price">${money(price(id))}</p><p>${L(o.use)}</p>${rack('glaze-product')}
<p class="stock">${n === 0 ? t('soldTry') : room <= 0 ? t('maxed', { n }) : stockText(id)}</p>
<div class="buy">${room > 0 ? steps(qty, room, 'data-step') : ''}<button type="button" class="btn" data-add="${id}"${room > 0 ? '' : ' disabled'}>${n === 0 ? t('sold') : t('add')}</button></div>
<dl class="spec">${spec.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${t('careP')}</p>${g === 'copper' ? `<p>${t('extraNote')}</p>` : ''}</div></article>
<section class="others wrap"><h2>${t('others')}</h2><ul>${Object.keys(POTS).filter(x => x !== p).map(x => `<li><a href="#${x}-${g}">${pic(x + '-' + g)}<span>${L(POTS[x])}</span></a></li>`).join('')}</ul></section>`;
  },
  checkout() {
    if (!count()) return `<section class="done wrap"><h1>${t('checkout')}</h1><p>${t('empty')}</p><a class="btn" href="#shop">${t('browse')}</a></section>`;
    const r = draft.region;
    const f = (k, type, auto, help = '', mode = '') => `<div class="field"><label for="f-${k}">${t(k)}${help ? `<small>${help}</small>` : ''}</label><input id="f-${k}" name="${k}" type="${type}" autocomplete="${auto}"${mode} value="${esc(draft[k] || '')}" aria-describedby="e-${k}"><p class="err" id="e-${k}"></p></div>`;
    return `<section class="pay wrap"><h1>${t('checkout')}</h1><form novalidate id="form"><p class="alert" id="alert" role="alert" tabindex="-1" hidden></p><h2>${t('where')}</h2>
<div class="field"><label for="f-region">${t('region')}</label><select id="f-region" name="region">${Object.entries(SHIPPING).map(([k, s]) => `<option value="${k}"${k === r ? ' selected' : ''}>${L(s)}</option>`).join('')}</select></div>
${r === 'other' ? f('country', 'text', 'country-name') : ''}<div class="two">${f('name', 'text', 'name')}${f('email', 'email', 'email')}</div>${r === 'cn' ? f('phone', 'tel', 'tel', t('phoneHelp'), ' inputmode="numeric"') : ''}${f('address', 'text', 'street-address')}<div class="two">${f('city', 'text', 'address-level2')}${f('post', 'text', 'postal-code')}</div>
<fieldset><legend><h2>${t('pay')}</h2></legend><p>${t('payHelp')}</p><div class="opts">${[['ok', 'payOk'], ['no', 'payNo']].map(([v, k]) => `<label><input type="radio" name="pay" id="pay-${v}" value="${v}"${draft.pay === v ? ' checked' : ''}>${t(k)}</label>`).join('')}</div></fieldset>
<button class="btn" id="place">${t('place')} · ${money(subtotal() + shipCost(r))}</button></form>
<aside class="order"><h2>${t('basket')}</h2><ul>${lines().map(([id, n]) => `<li>${pic(id)}<span>${esc(label(id))} × ${n}</span><b>${money(price(id) * n)}</b></li>`).join('')}</ul><div id="sum">${totals(r)}</div><p>${L(SHIPPING[r].days)}</p></aside></section>`;
  },
  thanks() {
    if (!order) return views.checkout();
    return `<section class="done wrap"><h1>${t('thanks')}</h1><p>${t('orderNo')}</p><p class="no">${esc(order.no)}</p><p>${t('thanksP', { e: esc(order.email), d: L(SHIPPING[order.region].days) })}</p><div class="order"><ul>${order.lines.map(([id, n]) => `<li>${pic(id)}<span>${esc(label(id))} × ${n}</span></li>`).join('')}</ul><div class="sum"><div class="tot"><span>${t('total')}</span><span>${esc(order.total)}</span></div></div></div><a class="btn" href="#shop">${t('again')}</a></section>`;
  }
};

const route = () => { const h = location.hash.slice(1); return h in STOCK ? h : ['checkout', 'thanks'].includes(h) ? h : 'shop'; };
const dockAction = r => { // on a pot's own page the thumb-reach button adds it
  const left = r in STOCK ? stock(r) - (basket[r] || 0) : 0;
  return left > 0 ? `<button type="button" class="btn" data-add="${r}">${t('add')}</button>` : `<button type="button" class="btn" data-basket>${t('basket')} ${count()}</button>`;
};
let shown = null;
function draw() {
  const r = route();
  if (r in STOCK && split(r)[1] !== glaze) setGlaze(split(r)[1], false);
  if (!draft.region) draft.region = cur === 'gbp' ? 'uk' : 'cn';
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en-GB'; document.documentElement.dataset.glaze = glaze;
  $('#main').innerHTML = r in STOCK ? views.product(r) : views[r]();
  document.title = (r in STOCK ? label(r) + ' · ' : r === 'checkout' ? t('checkout') + ' · ' : '') + t('title');
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('.skip').textContent = t('skip'); $('#reset').textContent = t('reset');
  $('#lang').textContent = t('lang'); $('#lang').lang = lang === 'zh' ? 'en' : 'zh-Hans'; $('#cur').textContent = cur === 'gbp' ? '£ GBP' : '¥ CNY'; $('#cur').setAttribute('aria-label', t('currency') + ' ' + $('#cur').textContent);
  $('#bag-word').textContent = t('basket'); $('#count').textContent = count(); $('#open-basket').setAttribute('aria-label', `${t('basket')}, ${count()}`);
  const dock = $('#dock'); dock.hidden = r === 'checkout'; dock.setAttribute('aria-label', t('glaze'));
  dock.innerHTML = `<div>${Object.entries(GLAZES).map(([g, o]) => `<button type="button" class="chip" style="--c:${CHIP[g]}" data-glaze="${g}" aria-pressed="${g === glaze}" aria-label="${L(o)}"></button>`).join('')}</div>${dockAction(r)}`;
  drawBasket();
  if (shown !== null && shown !== r) { const samePot = split(shown)[0] === split(r)[0] && r in STOCK; if (!samePot) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } }
  shown = r;
}
function drawBasket() {
  const d = $('#basket'); d.setAttribute('aria-label', t('basket')); const top = $('.blist', d)?.scrollTop || 0;
  d.innerHTML = `<div class="bhead"><h2>${t('basket')}</h2><button type="button" class="plain" data-close>${t('close')}</button></div>` + (count() ? `<ul class="blist">${lines().map(([id, n]) => `<li class="bline"><a class="th" href="#${id}" data-close style="--g:${GROUND[split(id)[1]]}" tabindex="-1" aria-hidden="true">${pic(id)}</a><div><strong>${esc(label(id))}</strong>${steps(n, stock(id), `data-line="${id}"`)}<button type="button" class="plain" data-remove="${id}">${t('remove')}</button></div><span class="num">${money(price(id) * n)}</span></li>`).join('')}</ul><div class="bfoot">${totals(draft.region)}<a class="btn" href="#checkout" data-close>${t('toCheckout')}</a></div>` : `<div class="none"><p>${t('empty')}</p><a class="btn" href="#shop" data-close>${t('browse')}</a></div>`);
  if ($('.blist', d)) $('.blist', d).scrollTop = top;
}
const toastEl = $('#toast'); // kept, because redrawing the basket empties the dialog it may sit in
function toast(msg, action) { const e = toastEl; e.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button" class="plain" data-undo>${t('undo')}</button>` : ''}`; ($('#basket').open ? $('#basket') : document.body).append(e); e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), action ? 6000 : 2600); }

/* The dip: the new colour rises up the page, then the pots change behind it. */
function setGlaze(g, animate = true) {
  if (g === glaze) return;
  const apply = () => { glaze = g; keep('glaze', g); const r = route(); if (r in STOCK && split(r)[1] !== g) { history.replaceState(null, '', '#' + split(r)[0] + '-' + g); shown = route(); } };
  if (!animate) return apply();
  const focus = document.activeElement, sel = focus?.name ? `[name="${focus.name}"][value="${g}"]` : focus?.dataset?.glaze ? `.chip[data-glaze="${g}"]` : null;
  const finish = () => { apply(); draw(); if (sel) $(sel)?.focus({ preventScroll: true }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
  const d = $('#dip'); d.className = ''; d.style.setProperty('--next', GROUND[g]); void d.offsetWidth; d.classList.add('go');
  const pre = [`group-${g}`, ...Object.keys(POTS).map(p => p + '-' + g)].map(n => { const i = new Image(); i.src = `assets/${n}.webp`; return i; });
  clearTimeout(setGlaze.a); clearTimeout(setGlaze.b);
  setGlaze.a = setTimeout(async () => { const main = route() === 'shop' ? pre[0] : pre.find(i => i.src.includes(split(route())[0] + '-')); await Promise.race([main?.decode?.().catch(() => {}), new Promise(r => setTimeout(r, 1200))]); finish(); d.className = 'off'; setGlaze.b = setTimeout(() => d.className = '', 300); }, 620);
}

const RULES = {
  name: v => v.trim() ? '' : 'eName', email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'eEmail', phone: v => /^1\d{10}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'ePhone', country: v => v.trim() ? '' : 'eCountry',
  address: v => v.trim().length > 4 ? '' : 'eAddress', city: v => v.trim() ? '' : 'eCity',
  post: v => { v = v.trim(); return draft.region === 'uk' ? (/^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(v) ? '' : 'ePostUk') : draft.region === 'cn' ? (/^\d{6}$/.test(v) ? '' : 'ePostCn') : v.length > 1 ? '' : 'ePost'; }
};
const check = i => { const k = RULES[i.name]?.(i.value) || ''; i.toggleAttribute('aria-invalid', !!k); if (k) i.setAttribute('aria-invalid', 'true'); $('#e-' + i.name).textContent = k ? t(k) : ''; return !k; };
function submit(form) {
  const inputs = $$('.field input', form), bad = inputs.filter(i => !check(i)), alert = $('#alert');
  if (bad.length) { alert.textContent = bad.length === 1 ? t('fix1') : t('fix', { n: bad.length }); alert.hidden = false; bad[0].focus(); return; }
  alert.hidden = true; const b = $('#place'), old = b.textContent; b.disabled = true; b.textContent = t('placing');
  setTimeout(() => {
    if (draft.pay === 'no') { b.disabled = false; b.textContent = old; alert.textContent = t('declined'); alert.hidden = false; alert.focus(); alert.scrollIntoView({ block: 'center' }); return; }
    const ls = lines(); order = { no: 'BZ-' + String(Date.now()).slice(-6), email: draft.email.trim(), region: draft.region, lines: ls, total: money(subtotal() + shipCost(draft.region)) };
    ls.forEach(([id, n]) => sold[id] = (sold[id] || 0) + n); basket = {}; draft = { region: draft.region, pay: 'ok' };
    keep('sold', sold); keep('basket', basket); keep('order', { ...order, email: '' }); location.hash = 'thanks';
  }, 900);
}

document.addEventListener('change', e => {
  const i = e.target;
  if (i.name?.startsWith('glaze-')) setGlaze(i.value);
  if (i.name === 'region') { draft.region = i.value; draw(); $('#f-region').focus({ preventScroll: true }); }
  if (i.name === 'pay') draft.pay = i.value;
});
document.addEventListener('input', e => { if (e.target.closest('.field') && e.target.name !== 'region') { draft[e.target.name] = e.target.value; if (e.target.getAttribute('aria-invalid')) check(e.target); } });
document.addEventListener('focusout', e => { if (e.target.matches?.('.field input') && e.target.value) check(e.target); });
document.addEventListener('submit', e => { e.preventDefault(); submit(e.target); });
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); const d = $('#basket');
  if (e.target === d) return d.close();
  if (!b) return;
  if ('close' in b.dataset) { d.close(); if (b.getAttribute('href') === location.hash) draw(); }
  if ('basket' in b.dataset || b.id === 'open-basket') { drawBasket(); d.showModal(); }
  if (b.dataset.glaze) setGlaze(b.dataset.glaze);
  if ('step' in b.dataset) { qty += +b.dataset.by; draw(); $(`[data-step][data-by="${b.dataset.by}"]:not([disabled])`)?.focus(); }
  if (b.dataset.add) { const id = b.dataset.add; basket[id] = Math.min(stock(id), (basket[id] || 0) + qty); qty = 1; keep('basket', basket); draw(); $('#basket').showModal(); toast(t('added')); }
  if (b.dataset.line) { const id = b.dataset.line; basket[id] = Math.min(stock(id), basket[id] + +b.dataset.by); keep('basket', basket); draw(); $(`[data-line="${id}"][data-by="${b.dataset.by}"]:not([disabled])`)?.focus(); }
  if (b.dataset.remove) { undo = [b.dataset.remove, basket[b.dataset.remove]]; delete basket[b.dataset.remove]; keep('basket', basket); draw(); toast(t('removed'), true); $('[data-close]', d).focus(); }
  if ('undo' in b.dataset && undo) { basket[undo[0]] = undo[1]; undo = null; keep('basket', basket); toastEl.classList.remove('on'); draw(); }
  if (b.id === 'lang') { const auto = load('cur', null) === null; lang = lang === 'zh' ? 'en' : 'zh'; keep('lang', lang); if (auto && route() !== 'checkout') { cur = lang === 'zh' ? 'cny' : 'gbp'; draft.region = ''; } draw(); }
  if (b.id === 'cur') { cur = cur === 'gbp' ? 'cny' : 'gbp'; keep('cur', cur); draw(); }
  if (b.id === 'reset') { basket = {}; sold = {}; order = null; ['basket', 'sold', 'order'].forEach(k => keep(k, k === 'order' ? null : {})); draw(); toast(t('resetDone')); }
});
addEventListener('hashchange', () => { if (location.hash === '#main') return $('#main').focus(); qty = 1; $('#basket').open && $('#basket').close(); draw(); });
window.claude?.hot?.snapshot?.(() => ({ draft }));
const start = d => { if (d?.draft) draft = d.draft; draw(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
