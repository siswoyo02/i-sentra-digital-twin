# Digital Twin Evakuasi: Marketing Office i-Sentra @Lamongan

Model 3D interaktif dari video induksi darurat (denah, demo evakuasi, gempa, kebakaran, titik kumpul, kontak).

- **Buka:** klik dua kali `index.html`, atau unggah folder ini ke hosting statis mana pun (GitHub Pages, IIS, Nginx). Tidak perlu internet.
  Yang perlu diunggah hanya `index.html`, `style.css`, `app.js`, dan `assets/`.
- **Ubah lalu bangun ulang:** `npm install`, edit `src/`, `npm test`, `npm run build`.

| Berkas | Isi |
| --- | --- |
| `src/plan.js` | Dinding, pintu, meja, ruang, dan graf jalur (piksel denah asli, 44,1 px = 1 m) |
| `src/script.js` | Naskah, subtitle, urutan langkah, kamera, kontak darurat |
| `src/world.js` | Bentuk gedung dan halaman |
| `src/actors.js` | Orang, panah jalur, api |
| `src/main.js` | Pemutar, panel, dashboard |

## Yang merupakan perkiraan
- Tinggi lantai (3,6 m dan 3,3 m), jendela, perabot lantai 2, dan taman: denah tidak mencantumkannya, dibuat mengikuti foto.
- Fungsi ruang lantai 2 (tiga kamar tamu dan mushola) dari pengelola gedung; susunan perabotnya ilustrasi. Sajadah menghadap sisi barat denah, bukan arah kiblat hasil ukur.
- Waktu evakuasi: jarak denah dibagi 1,2 m/dtk, tangga 1,8 kali lebih lambat. Bukan hasil latihan.
- Lokasi pintu keluar dan APAR perlu dikonfirmasi HSE.

## Kredit
- Suara gempa: "Landmass / Earth Rumble" oleh el-bee, CC BY 4.0, https://freesound.org/people/el-bee/sounds/363122
- Three.js (MIT), font Nunito (OFL). Suara dan musik diambil dari proyek video `evakuasi-video`.
