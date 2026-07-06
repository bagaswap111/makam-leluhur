let data = [];
let map;
let markerCluster;
let markers = [];
let activeCard = null;

const DEFAULT_ZOOM = 5;
const INDONESIA_CENTER = [-2.5, 118];

function init() {
  initMap();
  loadData();
  setupUI();
}

function initMap() {
  map = L.map('map', {
    center: INDONESIA_CENTER,
    zoom: DEFAULT_ZOOM,
    zoomControl: true,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
  }).addTo(map);

  markerCluster = L.markerClusterGroup({
    maxClusterRadius: 50,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: false,
  });
  map.addLayer(markerCluster);
}

async function loadData() {
  try {
    const res = await fetch('data/makam.json');
    if (!res.ok) throw new Error('Gagal memuat data');
    data = await res.json();
  } catch (e) {
    console.error(e);
    data = [];
  }
  render();
}

function render() {
  renderList(data);
  renderMarkers(data);
  updateCounter(data.length);
  populateFilter(data);

  if (data.length > 0) {
    const bounds = markerCluster.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }
}

function renderList(items) {
  const container = document.getElementById('listContainer');
  if (items.length === 0) {
    container.innerHTML = '<div class="empty">Belum ada data leluhur.</div>';
    return;
  }
  container.innerHTML = items.map(item => `
    <div class="list-card" data-id="${item.id}">
      <div class="marga">${escapeHtml(item.marga || '')}</div>
      <div class="nama">${escapeHtml(item.nama)}</div>
      <div class="tahun">${item.lahir || '?'} — ${item.wafat || '?'}</div>
      <div class="alamat">${escapeHtml(item.alamat || '')}</div>
    </div>
  `).join('');

  container.querySelectorAll('.list-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      const entry = data.find(d => d.id === id);
      if (entry) selectEntry(entry);
    });
  });
}

function renderMarkers(items) {
  markerCluster.clearLayers();
  markers = [];

  items.forEach(item => {
    if (item.lat == null || item.lng == null) return;
    const marker = L.marker([item.lat, item.lng]);
    marker.bindPopup(`
      <strong>${escapeHtml(item.nama)}</strong><br>
      ${item.marga ? `<em>${escapeHtml(item.marga)}</em><br>` : ''}
      ${item.lahir || '?'} — ${item.wafat || '?'}<br>
      ${item.alamat ? escapeHtml(item.alamat) : ''}
    `);
    marker.on('click', () => selectEntry(item));
    marker._entryId = item.id;
    markers.push(marker);
    markerCluster.addLayer(marker);
  });
}

function selectEntry(entry) {
  document.querySelectorAll('.list-card').forEach(c => {
    c.classList.toggle('active', c.dataset.id === entry.id);
  });

  if (entry.lat != null && entry.lng != null) {
    map.setView([entry.lat, entry.lng], 14, { animate: true });
    markers.forEach(m => {
      if (m._entryId === entry.id) {
        m.openPopup();
      }
    });
  }

  showModal(entry);
}

function showModal(entry) {
  const modal = document.getElementById('modal');
  const body = document.getElementById('modalBody');
  const gmLink = entry.googleMapsLink || (entry.lat && entry.lng ? `https://www.google.com/maps?q=${entry.lat},${entry.lng}` : '');

  body.innerHTML = `
    <div class="modal-detail">
      <div class="modal-nama">${escapeHtml(entry.nama)}</div>
      ${entry.marga ? `<div class="modal-marga">${escapeHtml(entry.marga)}</div>` : ''}
      <div class="modal-tahun">🕯 ${entry.lahir || '?'} — ${entry.wafat || '?'}</div>
      ${entry.deskripsi ? `<div class="modal-deskripsi">${escapeHtml(entry.deskripsi)}</div>` : ''}
      ${entry.alamat ? `<div class="modal-alamat">📍 ${escapeHtml(entry.alamat)}</div>` : ''}
      ${gmLink ? `<a class="modal-link" href="${gmLink}" target="_blank">🗺 Buka Google Maps</a>` : ''}
      ${entry.foto ? `<img class="modal-foto" src="${escapeHtml(entry.foto)}" alt="${escapeHtml(entry.nama)}">` : ''}
    </div>
  `;

  modal.classList.remove('hidden');
}

function setupUI() {
  const searchInput = document.getElementById('searchInput');
  const filterMarga = document.getElementById('filterMarga');
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.querySelector('aside');
  const modal = document.getElementById('modal');

  searchInput.addEventListener('input', () => applyFilter());
  filterMarga.addEventListener('change', () => applyFilter());

  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);
  modal.querySelector('.modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.querySelectorAll('.list-card').forEach(c => c.classList.remove('active'));
}

function applyFilter() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const marga = document.getElementById('filterMarga').value;

  let filtered = data.filter(item => {
    if (marga && item.marga !== marga) return false;
    if (query) {
      const haystack = `${item.nama} ${item.marga || ''} ${item.alamat || ''} ${item.deskripsi || ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  renderList(filtered);

  markers.forEach(m => {
    const show = filtered.some(f => f.id === m._entryId);
    if (show) {
      markerCluster.addLayer(m);
    } else {
      markerCluster.removeLayer(m);
    }
  });

  updateCounter(filtered.length);
}

function populateFilter(data) {
  const select = document.getElementById('filterMarga');
  const margas = [...new Set(data.map(d => d.marga).filter(Boolean))].sort();
  const current = select.value;
  select.innerHTML = '<option value="">Semua Marga</option>' +
    margas.map(m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
  select.value = current;
}

function updateCounter(n) {
  document.getElementById('counter').textContent = `${n} leluhur`;
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
