# Makam Leluhur

Website untuk menampilkan daftar lokasi makam leluhur di peta interaktif.

## Fitur

- **Peta interaktif** — Leaflet.js + OpenStreetMap, marker cluster untuk banyak lokasi
- **Daftar leluhur** — sidebar dengan search & filter by marga
- **Detail popup & modal** — klik marker atau entry daftar untuk info lengkap
- **Responsive** — mobile friendly
- **Hidden admin page** — tambah data leluhur via form, paste link Google Maps → koordinat terisi otomatis

## Cara Pakai

### Melihat Peta

Buka `https://bagaswap111.github.io/makam-leluhur/`

### Menambah Data Leluhur

1. Buka `https://bagaswap111.github.io/makam-leluhur/admin.html`
2. Isi form (nama, marga, tahun, deskripsi, dll)
3. **Paste link Google Maps** → latitude, longitude, dan preview peta terisi otomatis
4. Klik **Generate JSON** → preview JSON
5. Klik **Copy JSON**
6. Klik link **Edit data/makam.json di GitHub**
7. Paste JSON yang sudah di-copy ke dalam array, commit

> **Catatan:** Halaman `admin.html` sengaja tidak di-link dari mana pun — hanya yang tahu URL-nya yang bisa mengakses. Tetap jaga kerahasiaan URL ini.

## Struktur File

```
makam-leluhur/
├── index.html           # Halaman utama (peta + daftar)
├── admin.html           # Hidden admin page (form + GMaps parser)
├── assets/
│   ├── css/style.css    # Styling earthy tone
│   └── js/
│       ├── main.js      # Logic halaman utama
│       └── admin.js     # Logic admin page
├── data/
│   └── makam.json       # Database (edit manual via commit)
└── README.md
```

## Data JSON

Setiap leluhur dalam format:

```json
{
  "id": "l1",
  "nama": "Nama Leluhur",
  "marga": "Siregar",
  "lahir": "1800",
  "wafat": "1875",
  "deskripsi": "Riwayat singkat",
  "lat": -6.9147,
  "lng": 107.6098,
  "alamat": "TPU Cikutra, Bandung",
  "googleMapsLink": "https://maps.google.com/...",
  "foto": ""
}
```

## Teknologi

- [Leaflet.js](https://leafletjs.com/) — peta
- [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster) — cluster marker
- [OpenStreetMap](https://openstreetmap.org) — tile peta
- GitHub Pages — hosting
