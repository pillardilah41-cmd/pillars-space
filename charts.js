// Diagram di halaman Engagement Rate. Memakai fungsi dari app.js dan er.js.
// Tiap diagram hanya satu seri, jadi satu warna; angka rinci ada di tabel bawahnya.

function barRows(items) {
  const max = Math.max(...items.map(i => i.value), 0) || 1;
  return items.map(i => `
    <div class="bar-row" title="${esc(i.label)}: ${i.text}">
      <span class="bar-label">${esc(i.label)}</span>
      <span class="bar-track"><span class="bar" style="width:${i.value / max * 100}%"></span></span>
      <b>${i.text}</b>
    </div>`).join('') || '<p class="empty">Belum ada konten di bulan ini.</p>';
}

function columns(items) {
  const max = Math.max(...items.map(i => i.value), 0) || 1;
  return items.map(i => `
    <div class="column" title="${i.tip}">
      <div class="column-plot">
        <b>${i.text}</b>
        <span class="column-bar" style="height:${i.value / max * 130}px"></span>
      </div>
      <span>${i.label}</span>
    </div>`).join('');
}

// Rekap satu bulan, dibagi per minggu menurut tanggal upload
function renderRecap(month) {
  const { list, total } = summary(month);
  const [y, m] = month.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const weeks = [];
  for (let start = 1; start <= days; start += 7) {
    const end = Math.min(start + 6, days);
    const inWeek = list.filter(p => {
      const day = Number(p.date.slice(8));
      return day >= start && day <= end;
    });
    weeks.push({
      label: `${start}–${end}`,
      count: inWeek.length,
      views: inWeek.reduce((sum, p) => sum + p.views, 0),
      interactions: inWeek.reduce((sum, p) => sum + interactions(p), 0),
    });
  }

  const best = [...list].sort((a, b) => b.views - a.views)[0];
  $('recap-title').textContent = `Rekap ${monthName(month)}`;
  $('recap-text').textContent = list.length
    ? `${total.count} konten · ${fmt(total.views)} views · ${fmt(interactions(total))} interaksi · ER ${percent(total.er)} · Views terbanyak: ${best.title}`
    : 'Belum ada konten di bulan ini.';

  for (const [id, key, name] of [['chart-week-views', 'views', 'views'], ['chart-week-interactions', 'interactions', 'interaksi']]) {
    $(id).innerHTML = columns(weeks.map(w => ({
      label: `Tgl ${w.label}`,
      value: w[key],
      text: w.count ? fmt(w[key]) : '–',
      tip: `Tanggal ${w.label}: ${fmt(w[key])} ${name} dari ${w.count} konten`,
    })));
  }
}

function renderCharts() {
  const month = $('month').value;
  if (!month) return;

  renderRecap(month);

  // 1. Tren ER: 3 bulan sampai bulan yang dipilih
  const months = [month];
  while (months.length < 3) months.unshift(previousMonth(months[0]));
  $('chart-trend').innerHTML = columns(months.map(m => {
    const { total } = summary(m);
    return {
      label: new Date(m + '-01T00:00').toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
      value: total.er ?? 0,
      text: percent(total.er),
      tip: `${monthName(m)}: ER ${percent(total.er)}, ${total.count} konten`,
    };
  }));

  // 2. ER tiap konten (8 tertinggi)
  const { list, total } = summary(month);
  $('chart-posts').innerHTML = barRows(list
    .map(p => ({ label: p.title, er: rate(interactions(p), p.views) }))
    .filter(p => p.er !== null)
    .sort((a, b) => b.er - a.er)
    .slice(0, 8)
    .map(p => ({ label: p.label, value: p.er, text: percent(p.er) })));

  // 3. Komposisi interaksi
  $('chart-parts').innerHTML = barRows(list.length
    ? PARTS.map(([key, label]) => ({ label, value: total[key], text: fmt(total[key]) }))
    : []);
}

$('month').addEventListener('input', renderCharts);
addEventListener('hashchange', renderCharts);
renderCharts();
