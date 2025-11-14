# Tic‑Tac‑Toe — Simple & Elegant

Proyek kecil: permainan Tic‑Tac‑Toe (XO) menggunakan HTML, CSS, dan JavaScript murni.

 Fitur baru:
 - Mode `Player vs Computer` dengan dua tingkat AI: `Easy` (random) dan `Unbeatable` (minimax).
 - Pilih sisi: main sebagai `X` atau `O`.
 - Toggle tema gelap/terang (disimpan di `localStorage`).
 - Confetti perayaan saat ada pemenang.
 - Skrip PowerShell `create_zip.ps1` untuk membuat paket ZIP dari proyek.

 Cara menjalankan dan paketkan:
 1. Buka `index.html` di browser.
 2. Untuk membuat ZIP (PowerShell): jalankan
 ```powershell
 cd 'c:\Users\LENOVO\OneDrive\Desktop\Website Angga'
 .\create_zip.ps1
 ```

 File baru:
 - `create_zip.ps1` — sederhana, membuat `tic-tac-toe.zip` dari folder saat ini.

UX dan shortcut baru:
- Dukungan keyboard: tekan angka `1` sampai `9` untuk memilih sel (kiri-atas = `1`, kanan-bawah = `9`).
- Saat permainan selesai muncul overlay hasil dengan tombol `Main Lagi`.
- Tombol dan kontrol punya fokus visual untuk aksesibilitas.

Responsiveness & UI polish:
- Layout kini responsif untuk layar kecil, tablet, dan desktop. Papan akan menyesuaikan ukurannya dengan viewport (menggunakan `vmin`) sehingga nyaman dimainkan di handphone.
- Kontrol pada layar kecil dikompres ke tampilan collapsible (klik "Menu" untuk buka/ tutup).
- Tap targets diperbesar dan preview hover dimatikan otomatis pada perangkat sentuh.
- `script.js` — logika permainan dan penyimpanan skor

Catatan pengembangan: desain responsif; skor disimpan di `localStorage`.
