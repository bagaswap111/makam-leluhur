let previewMap;
let previewMarker;

function init() {
  initPreviewMap();
  setupForm();
  setupGMapsParser();
}

function initPreviewMap() {
  previewMap = L.map('previewMap', {
    center: [-6.9147, 107.6098],
    zoom: 13,
    zoomControl: true,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
  }).addTo(previewMap);

  previewMarker = L.marker([-6.9147, 107.6098], { draggable: true }).addTo(previewMap);

  previewMarker.on('dragend', function () {
    const pos = previewMarker.getLatLng();
    document.getElementById('lat').value = pos.lat.toFixed(6);
    document.getElementById('lng').value = pos.lng.toFixed(6);
  });
}

function setupForm() {
  document.getElementById('btnGenerate').addEventListener('click', generateJSON);
  document.getElementById('btnCopy').addEventListener('click', copyJSON);
  document.getElementById('btnClear').addEventListener('click', clearForm);
}

function setupGMapsParser() {
  document.getElementById('gmapsLink').addEventListener('paste', handleGMapsPaste);
  document.getElementById('gmapsLink').addEventListener('input', handleGMapsInput);
}

function handleGMapsPaste(e) {
  setTimeout(() => handleGMapsInput(e), 50);
}

function handleGMapsInput() {
  const link = document.getElementById('gmapsLink').value.trim();
  const resultDiv = document.getElementById('gmapsResult');
  if (!link) {
    resultDiv.classList.remove('visible');
    return;
  }

  const coords = parseGMapsLink(link);
  if (coords) {
    document.getElementById('lat').value = coords.lat.toFixed(6);
    document.getElementById('lng').value = coords.lng.toFixed(6);
    resultDiv.innerHTML = `
      Koordinat: <span class="coord">${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}</span>
      ${coords.place ? `<br>Tempat: ${escapeHtml(coords.place)}` : ''}
    `;
    resultDiv.classList.add('visible');
    previewMarker.setLatLng([coords.lat, coords.lng]);
    previewMap.setView([coords.lat, coords.lng], 15);
  } else {
    resultDiv.innerHTML = 'Tidak bisa membaca koordinat dari link. Pastikan link lengkap (bukan shortlink goo.gl).';
    resultDiv.classList.add('visible');
  }
}

function parseGMapsLink(link) {
  if (!link) return null;

  // Format 1: @lat,lng atau @lat,lng,zoom
  const atMatch = link.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }

  // Format 2: ?q=lat,lng
  const qMatch = link.match(/[?&]q=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
  }

  // Format 3: ?ll=lat,lng
  const llMatch = link.match(/[?&]ll=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
  if (llMatch) {
    return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) };
  }

  // Format 4: data=!3m1!4b1!4m6!3m5!1s...!8m2!3dlat!4dlng
  const d3Match = link.match(/!3d(-?\d+\.?\d*)/);
  const d4Match = link.match(/!4d(-?\d+\.?\d*)/);
  if (d3Match && d4Match) {
    return { lat: parseFloat(d3Match[1]), lng: parseFloat(d4Match[1]) };
  }

  return null;
}

function generateJSON() {
  const nama = document.getElementById('nama').value.trim();
  if (!nama) {
    alert('Nama leluhur wajib diisi.');
    return;
  }

  const marga = document.getElementById('marga').value.trim();
  const lahir = document.getElementById('lahir').value.trim();
  const wafat = document.getElementById('wafat').value.trim();
  const deskripsi = document.getElementById('deskripsi').value.trim();
  const alamat = document.getElementById('alamat').value.trim();
  const lat = parseFloat(document.getElementById('lat').value);
  const lng = parseFloat(document.getElementById('lng').value);
  const googleMapsLink = document.getElementById('gmapsLink').value.trim();
  const foto = document.getElementById('foto').value.trim();

  const entry = {
    id: 'l' + Date.now().toString(36),
    nama,
    marga: marga || '',
    lahir: lahir || '',
    wafat: wafat || '',
    deskripsi: deskripsi || '',
    lat: isNaN(lat) ? null : lat,
    lng: isNaN(lng) ? null : lng,
    alamat: alamat || '',
    googleMapsLink: googleMapsLink || '',
    foto: foto || '',
  };

  const jsonStr = JSON.stringify(entry, null, 2);
  document.getElementById('jsonOutput').value = jsonStr;
  document.getElementById('btnCopy').textContent = '📋 Copy JSON';
}

function copyJSON() {
  const textarea = document.getElementById('jsonOutput');
  if (!textarea.value) {
    alert('Generate JSON dulu.');
    return;
  }

  textarea.select();
  textarea.setSelectionRange(0, 999999);

  try {
    navigator.clipboard.writeText(textarea.value).then(() => {
      showCopied();
    }).catch(() => {
      document.execCommand('copy');
      showCopied();
    });
  } catch {
    document.execCommand('copy');
    showCopied();
  }
}

function showCopied() {
  const toast = document.createElement('div');
  toast.className = 'json-copied';
  toast.textContent = '✓ JSON tersalin!';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

function clearForm() {
  document.querySelectorAll('.admin-form input, .admin-form textarea').forEach(el => {
    if (el.type !== 'button' && el.type !== 'submit') el.value = '';
  });
  document.getElementById('gmapsResult').classList.remove('visible');
  document.getElementById('jsonOutput').value = '';
  previewMarker.setLatLng([-6.9147, 107.6098]);
  previewMap.setView([-6.9147, 107.6098], 13);
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
