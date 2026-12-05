// Halaman Engagement Rate. Memakai posts, fmt, esc, dan METRICS dari app.js.
// ER = (likes + komentar + shares + saves) / views x 100
const PARTS = METRICS.filter(([key]) => key !== 'views');

const interactions = p => PARTS.reduce((sum, [key]) => sum + p[key], 0);
const rate = (total, views) => views ? total / views * 100 : null;
const percent = n => n === null ? '–' : n.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const monthName = m => new Date(m + '-01T00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

function previousMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

// Rekap semua konten yang di-upload pada satu bulan
function summary(month) {
  const list = posts.filter(p => p.date.startsWith(month));
  const total = { count: list.length };
  METRICS.forEach(([key]) => total[key] = list.reduce((sum, p) => sum + p[key], 0));
  total.er = rate(interactions(total), total.views);
  return { list, total };
}

function change(now, before) {
  if (!before) return '–';
  const diff = (now - before) / before * 100;
  const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '=';
  return `${arrow} ${percent(Math.abs(diff))}`;
}

function renderER() {
  const month = $('month').value;
  if (!month) return;
  const prev = previousMonth(month);
  const now = summary(month);
  const before = summary(prev);

  let delta = '–', note = 'Belum bisa dibandingkan';
  if (now.total.er !== null && before.total.er !== null) {
    const d = now.total.er - before.total.er;
    delta = (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '= ') + Math.abs(d).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' poin';
    note = d > 0 ? 'Naik dari bulan lalu' : d < 0 ? 'Turun dari bulan lalu' : 'Sama dengan bulan lalu';
  }

  $('er-info').textContent = `${monthName(month)} dibandingkan ${monthName(prev)}`;
  $('er-cards').innerHTML = [
    [`ER ${monthName(month)}`, percent(now.total.er), `${now.total.count} konten`, '#a5b4fc'],
    [`ER ${monthName(prev)}`, percent(before.total.er), `${before.total.count} konten`, '#e2e8f0'],
    ['Perubahan ER', delta, note, '#6ee7b7'],
  ].map(([label, value, sub, color]) =>
    `<div class="card" style="--accent:${color}"><span>${label.toUpperCase()}</span><b>${value}</b><small>${sub}</small></div>`
  ).join('');

  $('er-head').innerHTML = `<tr><th>Metrik</th><th>${monthName(month)}</th><th>${monthName(prev)}</th><th>Perubahan</th></tr>`;
  $('er-compare').innerHTML = [['count', 'Jumlah konten'], ...METRICS].map(([key, label]) =>
    `<tr><td>${label}</td><td>${fmt(now.total[key])}</td><td>${before.total.count ? fmt(before.total[key]) : '–'}</td><td>${before.total.count ? change(now.total[key], before.total[key]) : '–'}</td></tr>`
  ).join('');

  $('er-posts').innerHTML = now.list
    .map(p => ({ ...p, er: rate(interactions(p), p.views) }))
    .sort((a, b) => (b.er ?? -1) - (a.er ?? -1))
    .map(p => `<tr><td>${esc(p.title)}</td><td>${fmt(p.views)}</td><td>${fmt(interactions(p))}</td><td><b>${percent(p.er)}</b></td></tr>`)
    .join('') || '<tr><td colspan="4" class="empty">Belum ada konten di bulan ini.</td></tr>';
}

// Awalnya pilih bulan ini; kalau kosong, pilih bulan terakhir yang ada datanya
function defaultMonth() {
  const today = new Date();
  const current = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const months = posts.map(p => p.date.slice(0, 7)).sort();
  return months.includes(current) ? current : months.at(-1) || current;
}

function showView() {
  const er = location.hash === '#er';
  $('view-monitor').hidden = er;
  $('view-er').hidden = !er;
  $('nav-monitor').classList.toggle('active', !er);
  $('nav-er').classList.toggle('active', er);
  if (er) {
    if (!$('month').value) $('month').value = defaultMonth();
    renderER();
  }
}

$('month').oninput = renderER;
addEventListener('hashchange', showView);
showView();
