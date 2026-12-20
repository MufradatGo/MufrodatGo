/* =====================================================
   MufradatGo - script.js
   JavaScript murni (tanpa library). Berisi 4 fitur:
   1. Hamburger menu (mobile)
   2. Smooth scroll saat menu diklik
   3. Animasi muncul saat di-scroll
   4. Penanganan gambar yang gagal dimuat
   ===================================================== */

// Tandai bahwa JavaScript aktif (dipakai CSS untuk animasi .reveal)
document.documentElement.classList.add('js-aktif');


/* ---------- 1. HAMBURGER MENU ---------- */
const tombolMenu = document.querySelector('.tombol-menu');
const menuNav = document.querySelector('.menu-nav');

function tutupMenu() {
  if (!tombolMenu || !menuNav) return;
  menuNav.classList.remove('terbuka');
  tombolMenu.classList.remove('terbuka');
  tombolMenu.setAttribute('aria-expanded', 'false');
}

if (tombolMenu && menuNav) {
  // Klik tombol: buka / tutup menu
  tombolMenu.addEventListener('click', function () {
    const terbuka = menuNav.classList.toggle('terbuka');
    tombolMenu.classList.toggle('terbuka', terbuka);
    tombolMenu.setAttribute('aria-expanded', terbuka);
  });
}


/* ---------- 2. SMOOTH SCROLL ----------
   Semua link yang diawali "#" (misalnya #fitur) akan bergulir halus. */
const linkAnchor = document.querySelectorAll('a[href^="#"]');

linkAnchor.forEach(function (link) {
  link.addEventListener('click', function (event) {
    const idTujuan = link.getAttribute('href');
    const tujuan = document.querySelector(idTujuan);

    if (tujuan) {
      event.preventDefault();                          // batalkan lompatan langsung
      tujuan.scrollIntoView({ behavior: 'smooth' });   // gulir halus
      tutupMenu();                                     // tutup menu mobile
    }
  });
});


/* ---------- 3. ANIMASI SAAT SCROLL ----------
   Elemen berkelas "reveal" diberi kelas "tampil" ketika terlihat di layar. */
const elemenReveal = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
      if (item.isIntersecting) {
        item.target.classList.add('tampil');
        pengamat.unobserve(item.target);   // animasi cukup sekali
      }
    });
  }, { threshold: 0.15 });

  elemenReveal.forEach(function (el) { pengamat.observe(el); });
} else {
  // Browser lama: langsung tampilkan semua
  elemenReveal.forEach(function (el) { el.classList.add('tampil'); });
}


/* ---------- 4. GAMBAR GAGAL DIMUAT ----------
   Jika gambar tidak bisa dimuat, ganti dengan kotak abu-abu bertuliskan teks. */
function tampilkanFallback(gambar) {
  const pengganti = document.createElement('div');
  pengganti.className = 'gambar-gagal';
  pengganti.textContent = 'Gambar belum ditambahkan';
  pengganti.setAttribute('role', 'img');
  pengganti.setAttribute('aria-label', gambar.alt || 'Gambar belum ditambahkan');
  gambar.replaceWith(pengganti);
}

document.querySelectorAll('img').forEach(function (gambar) {
  // Kasus 1: gambar gagal setelah halaman dimuat
  gambar.addEventListener('error', function () { tampilkanFallback(gambar); });

  // Kasus 2: gambar sudah gagal sebelum script ini berjalan
  if (gambar.complete && gambar.naturalWidth === 0) {
    tampilkanFallback(gambar);
  }
});


/* ---------- 5. TAB (halaman bab) + PROGRES BELAJAR ----------
   - Tab utama (Materi / Video / Kuis / Game) dan tab subbab.
   - Tab yang sudah dibuka diberi tanda centang (disimpan di browser).
   - Halaman belajar.html menampilkan bar progres tiap bab. */
const KUNCI_PROGRES = 'mufradatgo-progres';

function bacaProgres() {
  try { return JSON.parse(localStorage.getItem(KUNCI_PROGRES)) || {}; }
  catch (e) { return {}; }
}
function simpanProgres(data) {
  try { localStorage.setItem(KUNCI_PROGRES, JSON.stringify(data)); }
  catch (e) { /* abaikan jika penyimpanan diblokir */ }
}

const nomorBab = document.body.dataset.bab;   // contoh: "1" (hanya ada di halaman bab)

function tampilkanTab(grup, idTarget) {
  document.querySelectorAll('.tabs[data-group="' + grup + '"] button').forEach(function (tombol) {
    const aktif = tombol.dataset.target === idTarget;
    tombol.classList.toggle('aktif', aktif);
    tombol.setAttribute('aria-selected', aktif);
  });
  document.querySelectorAll('.tab-panel[data-group="' + grup + '"]').forEach(function (panel) {
    panel.classList.toggle('aktif', panel.id === idTarget);
  });

  // Catat progres untuk tab utama
  if (grup === 'utama' && nomorBab) {
    const data = bacaProgres();
    data[nomorBab] = data[nomorBab] || {};
    data[nomorBab][idTarget] = true;
    simpanProgres(data);
    const tombol = document.querySelector('.tabs[data-group="utama"] button[data-target="' + idTarget + '"]');
    if (tombol) tombol.classList.add('selesai');
  }
}

document.querySelectorAll('.tabs').forEach(function (kelompok) {
  const grup = kelompok.dataset.group;
  const tombolTab = kelompok.querySelectorAll('button');

  tombolTab.forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      tampilkanTab(grup, tombol.dataset.target);
    });
  });

  // Tampilan awal: ikuti hash di URL (misal bab-1.html#kuis) atau tab pertama
  let awal = tombolTab[0].dataset.target;
  if (grup === 'utama') {
    const dariHash = window.location.hash.replace('#', '');
    tombolTab.forEach(function (t) { if (t.dataset.target === dariHash) awal = dariHash; });

    // Beri tanda centang pada tab yang pernah dibuka
    const data = bacaProgres();
    const selesai = (nomorBab && data[nomorBab]) || {};
    tombolTab.forEach(function (t) { if (selesai[t.dataset.target]) t.classList.add('selesai'); });
  }
  // Untuk tab utama, jangan mencatat progres hanya karena halaman dibuka:
  // tampilkan tanpa mencatat, kecuali dibuka lewat hash.
  if (grup === 'utama') {
    document.querySelectorAll('.tabs[data-group="utama"] button').forEach(function (t) {
      const aktif = t.dataset.target === awal;
      t.classList.toggle('aktif', aktif);
      t.setAttribute('aria-selected', aktif);
    });
    document.querySelectorAll('.tab-panel[data-group="utama"]').forEach(function (p) {
      p.classList.toggle('aktif', p.id === awal);
    });
  } else {
    tampilkanTab(grup, awal);
  }
});

// Bar progres di halaman belajar.html
document.querySelectorAll('.progres[data-bab]').forEach(function (kotak) {
  const data = bacaProgres();
  const jumlah = Object.keys(data[kotak.dataset.bab] || {}).length;
  const total = 4;
  const persen = Math.min(100, (jumlah / total) * 100);
  kotak.querySelector('.progres-isi').style.width = persen + '%';
  kotak.querySelector('.progres-teks').textContent = Math.min(jumlah, total) + '/' + total + ' langkah dijelajahi';
});