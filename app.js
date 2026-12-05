const KEY = 'pillars-space-posts';
const METRICS = [
  ['views', 'Views', '#a5b4fc'],
  ['likes', 'Likes', '#f9a8d4'],
  ['comments', 'Komentar', '#fde047'],
  ['shares', 'Shares', '#6ee7b7'],
  ['saves', 'Saves', '#e2e8f0'],
];
const FIELDS = ['title', 'type', 'date', 'link', ...METRICS.map(m => m[0])];

// Data contoh, hanya muncul saat pertama kali dibuka. Bukan angka asli akun.
const SAMPLE = [
  { id: '1', title: '[CONTOH] Kajian Subuh', type: 'Reels', date: '2026-11-20', link: '', views: 12500, likes: 830, comments: 41, shares: 120, saves: 95 },
  { id: '2', title: '[CONTOH] Jadwal Kegiatan Pekan Ini', type: 'Carousel', date: '2026-11-27', link: '', views: 4300, likes: 260, comments: 12, shares: 33, saves: 48 },
];

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let posts = load();
let editing = null;

function load() {
  const saved = localStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : SAMPLE;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(posts));
  render();
}

function visiblePosts() {
  const q = $('search').value.toLowerCase();
  const type = $('type').value;
  const sort = $('sort').value;
  return posts
    .filter(p => p.title.toLowerCase().includes(q) && (!type || p.type === type))
    .sort((a, b) => sort === 'date' ? b.date.localeCompare(a.date) : b[sort] - a[sort]);
}

function render() {
  const list = visiblePosts();
  $('info').textContent = `Menampilkan ${list.length} dari ${posts.length} konten`;

  $('cards').innerHTML = METRICS.map(([key, label, color]) =>
    `<div class="card" style="--accent:${color}"><span>TOTAL ${label.toUpperCase()}</span><b>${fmt(list.reduce((sum, p) => sum + p[key], 0))}</b></div>`
  ).join('');

  $('rows').innerHTML = list.map(p => `
    <tr>
      <td>
        <span class="tag">${esc(p.type)}</span>
        <b class="title">${esc(p.title)}</b>
        ${/^https?:\/\//i.test(p.link) ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Buka postingan</a>` : ''}
      </td>
      <td>${new Date(p.date + 'T00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
      <td><div class="stats">${METRICS.map(([key, label]) => `<div><span>${label}</span><b>${fmt(p[key])}</b></div>`).join('')}</div></td>
      <td>
        <button data-edit="${esc(p.id)}">Update</button>
        <button data-delete="${esc(p.id)}">Hapus</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="4" class="empty">Belum ada konten.</td></tr>';
}

function openForm(post) {
  editing = post ? post.id : null;
  const form = $('form');
  form.reset();
  $('formTitle').textContent = post ? 'Update Konten' : 'Tambah Konten';
  if (post) FIELDS.forEach(f => form.elements[f].value = post[f]);
  $('dialog').returnValue = '';
  $('dialog').showModal();
}

// Rapikan satu data: angka jadi bilangan bulat >= 0
function clean(data) {
  const post = {};
  FIELDS.forEach(f => post[f] = String(data[f] ?? '').trim());
  METRICS.forEach(([key]) => post[key] = Math.max(0, Math.round(Number(post[key]) || 0)));
  return post;
}

$('add').onclick = () => openForm();

$('dialog').onclose = () => {
  if ($('dialog').returnValue !== 'save') return;
  const post = clean(Object.fromEntries(new FormData($('form'))));
  if (editing) posts = posts.map(p => p.id === editing ? { ...post, id: editing } : p);
  else posts.push({ ...post, id: crypto.randomUUID() });
  save();
};

$('rows').onclick = e => {
  const { edit, delete: del } = e.target.dataset;
  if (edit) openForm(posts.find(p => p.id === edit));
  if (del && confirm('Hapus konten ini?')) {
    posts = posts.filter(p => p.id !== del);
    save();
  }
};

['search', 'type', 'sort'].forEach(id => $(id).oninput = render);

$('export').onclick = () => {
  const quote = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [FIELDS.join(','), ...posts.map(p => FIELDS.map(f => quote(p[f])).join(','))].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = 'pillars-space.csv';
  a.click();
  URL.revokeObjectURL(a.href);
};

// Pembaca CSV; mendukung koma atau titik koma (Excel Indonesia) dan tanda kutip
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const header = text.split('\n')[0];
  const sep = header.split(';').length > header.split(',').length ? ';' : ',';
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); rows.push([]); cell = ''; }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  return rows.filter(r => r.some(v => v.trim()));
}

$('import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  const [head = [], ...body] = parseCSV(await file.text());
  const imported = body
    .map(r => clean(Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), r[i]]))))
    .filter(p => p.title && /^\d{4}-\d{2}-\d{2}$/.test(p.date));
  e.target.value = '';
  if (!imported.length) return alert('Tidak ada data yang cocok. Pakai format file hasil Ekspor CSV (tanggal: TAHUN-BULAN-HARI).');
  if (!confirm(`Ganti semua data dengan ${imported.length} konten dari file ini? (${body.length - imported.length} baris dilewati)`)) return;
  posts = imported.map(p => ({ ...p, id: crypto.randomUUID() }));
  save();
};

render();
