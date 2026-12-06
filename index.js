
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
const num = n => String(+n.toFixed(n < 10 ? 1 : 0)).replace('.', ',');

const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, ' ').trim();
const words = s => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const keyOf = r => (r.url && r.url !== '#') ? r.url : r.name;

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };


const PAGE = 5;
const BIG = 6;
const STAPLE_ENDS = ['salt', 'peppar', 'pepparkorn', 'pulver', 'vatten', 'chiliflakes'];
const STAPLE_STARTS = ['kanel', 'kardemumma', 'spiskummin', 'oregano', 'timjan', 'gurkmeja', 'lagerblad', 'muskot', 'curry', 'kryddor', 'kryddmix', 'malen'];
const UNIT = {kg: 1, hg: .1, g: .001, l: 1, dl: .1, cl: .01, ml: .001, msk: .015, tsk: .005, krm: .001};
const WEEK_CATS = [{tag: 'kott', label: 'Kött'}, {tag: 'fagel', label: 'Fågel'}, {tag: 'fisk', label: 'Fisk'}];

let recipes = [], prices = {}, current = [], shown = PAGE;
let pantry = load('mp_pantry', []);
let favs = load('mp_favs', []);
let week = load('mp_week', {picks: [], checked: []});


const isStaple = name => words(name).some(w =>
  STAPLE_ENDS.some(e => w.endsWith(e)) || STAPLE_STARTS.some(s => w.startsWith(s)));

function inPantry(name) {
  const n = fold(name);
  return pantry.some(item => {
    const p = fold(item);
    return p.includes(' ') ? n.includes(p) : words(name).some(w => w.startsWith(p) || w.endsWith(p));
  });
}


function findPrice(name) {
  const keys = Object.keys(prices).filter(k => name.includes(k));
  return keys.length ? prices[keys.sort((a, b) => b.length - a.length)[0]] : null;
}


function ingCost(ing) {
  if (ing.amount == null) return 0;
  const p = findPrice(ing.name);
  if (!p) return null;
  if (UNIT[ing.unit]) return p.per === 'st' ? null : ing.amount * UNIT[ing.unit] * p.price;
  if (p.per === 'st') return ing.amount * p.price;
  return p.stKg ? ing.amount * p.stKg * p.price : null;
}

function analyse(r, portions) {
  const factor = portions / (r.servings || 4);
  const missing = [];
  let cost = 0, unknown = 0;
  for (const ing of r.ingredients || []) {
    if (isStaple(ing.name) || inPantry(ing.name)) continue;
    missing.push({name: ing.name, amount: ing.amount == null ? null : ing.amount * factor, unit: ing.unit});
    const c = ingCost(ing);
    if (c === null) unknown++; else cost += c * factor;
  }
  return {r, portions, missing, cost, unknown};
}

function run() {
  if (!recipes.length) return;
  const protein = $('protein').value;
  const budget = +$('budget').value || 0;
  const portions = +$('total').value || 8;
  const search = $('search').value.split(',').map(fold).filter(Boolean);

  current = recipes
    .filter(r => !protein || (r.tags || []).includes(protein))
    .filter(r => !$('quick').checked || (r.tags || []).includes('under-30') || r.minutes <= 30)
    .filter(r => search.every(s => (r.ingredients || []).some(i => fold(i.name).includes(s))))
    .map(r => analyse(r, portions))
    .filter(a => !budget || a.cost <= budget);

  if ($('sort').value === 'pantry') current.sort((a, b) => a.missing.length - b.missing.length);

  shown = PAGE;
  renderResults();
}

function favBtn(key) {
  const on = favs.includes(key);
  const text = on ? 'Ta bort från favoriter' : 'Spara som favorit';
  return `<button type="button" class="fav" data-key="${esc(key)}" aria-pressed="${on}" aria-label="${text}" title="${text}">${on ? '♥' : '♡'}</button>`;
}

function card(a) {
  const r = a.r;
  const missing = a.missing.map(m =>
    m.amount == null ? esc(m.name) : `${esc(m.name)} (${num(m.amount)}${m.unit ? ' ' + esc(m.unit) : ''})`).join(', ');
  return `<div class="recipe"><div>
    <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>
    <div class="meta">${a.portions} portioner${r.minutes ? ' · ' + r.minutes + ' min' : ''}</div>
    ${a.missing.length
      ? `<div class="missing"><span class="warn">Saknas:</span> ${missing}</div>
         <div class="price"><strong>${kr(a.cost)}</strong> <span class="meta">att köpa${a.unknown ? ` (+${a.unknown} utan pris)` : ''}</span></div>`
      : `<div class="missing have">Du har allt hemma</div>`}
  </div>${favBtn(keyOf(r))}</div>`;
}

function renderResults() {
  if (!current.length) {
    $('out').innerHTML = '<p class="warn">Inga recept matchade. Prova en högre budget, 0 för ingen gräns, eller ta bort filtren.</p>';
    return;
  }
  $('out').innerHTML = `<h2>Förslag</h2>
    <p class="meta">Visar ${Math.min(shown, current.length)} av ${current.length} recept</p>`
    + current.slice(0, shown).map(card).join('')
    + (shown < current.length ? `<button type="button" id="more">Visa ${PAGE} till</button>` : '');
}

function savePantry() {
  save('mp_pantry', pantry);
  renderPantry();
  run();
}

function addPantry(text) {
  for (const item of text.split(/[,\n]/).map(s => s.trim()).filter(Boolean)) {
    if (!pantry.some(p => fold(p) === fold(item))) pantry.push(item);
  }
  savePantry();
}

function renderPantry() {
  $('pantryList').innerHTML = pantry.map((p, i) =>
    `<span class="chip">${esc(p)}<button type="button" data-rm="${i}" aria-label="Ta bort ${esc(p)}">×</button></span>`).join('')
    + (pantry.length ? '<button type="button" class="linkbtn" id="clearPantry">Töm skafferiet</button>' : '');
}


function buildDatalist() {
  const count = {};
  for (const r of recipes) for (const i of r.ingredients || []) {
    if (isStaple(i.name)) continue;
    const w = i.name.replace(/\(.*?\)/g, ' ').toLowerCase().split(/[^a-zåäöé]+/).filter(x => x.length >= 3).pop();
    if (w) count[w] = (count[w] || 0) + 1;
  }
  $('ingredientNames').innerHTML = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 300)
    .map(w => `<option value="${esc(w)}">`).join('');
}


function renderFavs() {
  const items = recipes.filter(r => favs.includes(keyOf(r)));
  $('favSection').hidden = !items.length;
  $('favs').innerHTML = items.map(r => `<div class="recipe"><div>
      <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>
      <div class="meta">${r.minutes ? r.minutes + ' min · ' : ''}${r.servings || 4} portioner</div>
    </div>${favBtn(keyOf(r))}</div>`).join('');
}

function toggleFav(key) {
  favs = favs.includes(key) ? favs.filter(k => k !== key) : [...favs, key];
  save('mp_favs', favs);
  renderFavs();
  renderResults();
}


const shuffle = a => [...a].sort(() => Math.random() - 0.5);
const isBig = r => (r.servings || 0) >= BIG;

function generateWeek() {
  if (!recipes.length) {
    $('weekOut').innerHTML = '<p class="warn">Recepten är inte inlästa än. Försök igen om en stund.</p>';
    return;
  }
  const picks = [];
  for (const c of WEEK_CATS) {
    const pool = shuffle(recipes.filter(r => (r.tags || []).includes(c.tag)));
    const big = pool.find(isBig);                                
    const rest = pool.filter(r => r !== big && !isBig(r));
    for (const r of [big, ...rest].filter(Boolean).slice(0, 3)) picks.push({key: keyOf(r), cat: c.tag});
  }
  week = {picks, checked: []};
  save('mp_week', week);
  renderWeek();
}

function selectedRecipes() {
  return recipes.filter(r => week.checked.includes(keyOf(r)));
}

function shoppingHtml() {
  const sel = selectedRecipes();
  if (!sel.length) return '<h3>Inköpslista</h3><p class="meta">Bocka i de måltider du vill ha, så fylls inköpslistan på här.</p>';

  const items = {};  
  for (const r of sel) for (const ing of r.ingredients || []) {
    if (isStaple(ing.name)) continue;
    const e = items[fold(ing.name)] ??= {name: ing.name, amounts: {}, cost: 0, unknown: false};
    if (ing.amount != null) e.amounts[ing.unit || ''] = (e.amounts[ing.unit || ''] || 0) + ing.amount;
    const c = ingCost(ing);
    if (c === null) e.unknown = true; else e.cost += c;
  }

  const list = Object.values(items).sort((a, b) => a.name.localeCompare(b.name, 'sv'));
  const total = list.reduce((sum, e) => sum + e.cost, 0);
  const unknown = list.filter(e => e.unknown).length;
  const rows = list.map(e => {
    const amount = Object.entries(e.amounts).map(([unit, v]) => `${num(v)} ${esc(unit)}`.trim()).join(' + ');
    return `<li><span>${esc(e.name)} <span class="meta">${amount}</span></span>
      <span class="meta">${e.cost > 0 ? '≈ ' + kr(e.cost) : ''}</span></li>`;
  }).join('');

  return `<h3>Inköpslista</h3>
    <p class="meta">${sel.length} ${sel.length === 1 ? 'måltid' : 'måltider'}. Salt, peppar och kryddor ingår inte.</p>
    <ul class="shop">${rows}</ul>
    <p class="shop-total"><strong>≈ ${kr(total)}</strong>
      <span class="meta">att köpa${unknown ? ` (+${unknown} utan pris)` : ''}</span></p>`;
}

function renderWeek() {
  const meals = week.picks.map(p => ({...p, r: recipes.find(r => keyOf(r) === p.key)})).filter(m => m.r);
  if (!meals.length) { $('weekOut').innerHTML = ''; return; }

  const groups = WEEK_CATS.map(c => {
    const rows = meals.filter(m => m.cat === c.tag).map(m => `<label class="week-meal">
        <input type="checkbox" data-wk="${esc(m.key)}"${week.checked.includes(m.key) ? ' checked' : ''}>
        <span>
          <a href="${esc(m.r.url)}" target="_blank" rel="noopener">${esc(m.r.name)}</a>
          ${isBig(m.r) ? '<span class="badge">Storkok</span>' : ''}
          <span class="meta">${m.r.servings || 4} portioner${m.r.minutes ? ' · ' + m.r.minutes + ' min' : ''}</span>
        </span>
      </label>`).join('');
    return rows ? `<h3>${c.label}</h3>` + rows : '';
  }).join('');

  $('weekOut').innerHTML = `<div class="week-grid">
    <div class="week-meals">${groups}</div>
    <aside id="weekList" class="week-list" aria-live="polite">${shoppingHtml()}</aside>
  </div>`;
}


function showTab(id) {
  for (const t of document.querySelectorAll('[role="tab"]')) {
    const on = t.dataset.tab === id;
    t.setAttribute('aria-selected', on);
    $('panel-' + t.dataset.tab).hidden = !on;
  }
  save('mp_tab', id);
}


$('f').addEventListener('submit', e => { e.preventDefault(); run(); });
$('sort').addEventListener('change', run);

$('pantryAdd').addEventListener('click', () => { addPantry($('pantryInput').value); $('pantryInput').value = ''; });
$('pantryInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); addPantry($('pantryInput').value); $('pantryInput').value = ''; }
});
$('pantryList').addEventListener('click', e => {
  const rm = e.target.closest('[data-rm]');
  if (rm) { pantry.splice(+rm.dataset.rm, 1); savePantry(); }
  if (e.target.id === 'clearPantry') { pantry = []; savePantry(); }
});

document.addEventListener('click', e => {
  const fav = e.target.closest('.fav');
  if (fav) toggleFav(fav.dataset.key);
  if (e.target.id === 'more') { shown += PAGE; renderResults(); }
  const tab = e.target.closest('[role="tab"]');
  if (tab) showTab(tab.dataset.tab);
});

$('weekGen').addEventListener('click', generateWeek);
$('weekOut').addEventListener('change', e => {
  const cb = e.target.closest('[data-wk]');
  if (!cb) return;
  week.checked = cb.checked ? [...week.checked, cb.dataset.wk] : week.checked.filter(k => k !== cb.dataset.wk);
  save('mp_week', week);
  $('weekList').innerHTML = shoppingHtml();
});


async function loadJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}

async function start() {
  showTab(load('mp_tab', 'suggest'));
  try {
    recipes = await loadJSON('data/dataRecipies.json');
    prices = await loadJSON('data/dataPrice.json').catch(() => ({}));
  } catch (e) {
    $('out').innerHTML = `<p class="warn">Kunde inte läsa recepten: ${esc(e.message)}.</p>`;
    return;
  }
  buildDatalist();
  renderPantry();
  renderFavs();
  renderWeek();
  run();
}

start();
