/**
 * demo.js — Adaptor Mode Demo Interaktif di Browser (pola gas-scale-turbo2 §3.11)
 * Aktif otomatis bila GAS_API_URL belum diisi, sehingga Misi Mandiri dapat langsung
 * dicoba penuh (Mama Nadya, Kakak Raka 8 thn SD, Adek Alya 4,5 thn TK, & Panel Owner).
 */
(function (global) {
  'use strict';
  const KEY = 'misimandiri_demo_db_v1';
  const today = () => new Date().toISOString().slice(0, 10);
  const jam = () => new Date().toTimeString().slice(0, 5);

  function defaultState() {
    const tgl = today();
    return {
      keluarga: {
        id: 'FAM-0001', nama_ibu: 'Nadya', email: 'nadya@misimandiri.id', no_wa: '081234567890',
        pin: '1234', tier_paket: 'VIP', is_lifetime_basic: true, mode_nilai: 'MUSLIM',
        batas_timer_menit: 15, wa_notif_aktif: true, tgl_daftar: tgl, tgl_kedaluwarsa: '2099-12-31',
        batas_garansi_14hr: '2026-12-29', status_akun: 'ACTIVE', kode_lisensi_asal: 'MM-VIP-DEMO01'
      },
      anak: [
        { id: 'ANK-0001', family_id: 'FAM-0001', nama_anak: 'Raka', usia_tahun: 8, kategori_mode: 'SD', kelas_sd: 2, avatar_code: '🦊', saldo_bintang: 24, total_bintang_sepanjang_masa: 68, streak_hari: 7, tgl_aktif_terakhir: tgl },
        { id: 'ANK-0002', family_id: 'FAM-0001', nama_anak: 'Alya', usia_tahun: 4, kategori_mode: 'PAUD_TK', kelas_sd: 0, avatar_code: '🐰', saldo_bintang: 16, total_bintang_sepanjang_masa: 42, streak_hari: 5, tgl_aktif_terakhir: tgl }
      ],
      misi: [
        { id: 'ITM-0001', tipe_item: 'MISI', tier_minimal: 'CORE', filter_nilai: 'ALL', judul: 'Mandi Sore Sebelum Jam 17.00', ikon_emoji: '🛁', poin_bintang: 2, waktu_ideal: 'SORE' },
        { id: 'ITM-0002', tipe_item: 'MISI', tier_minimal: 'CORE', filter_nilai: 'ALL', judul: 'Bereskan Mainan ke Kotaknya', ikon_emoji: '🧸', poin_bintang: 2, waktu_ideal: 'SORE' },
        { id: 'ITM-0003', tipe_item: 'MISI', tier_minimal: 'CORE', filter_nilai: 'ALL', judul: 'Baca Buku Cerita 10 Menit', ikon_emoji: '📖', poin_bintang: 3, waktu_ideal: 'MALAM' },
        { id: 'ITM-0004', tipe_item: 'MISI', tier_minimal: 'CORE', filter_nilai: 'ALL', judul: 'Berhenti Layar Tanpa Menangis', ikon_emoji: '🌙', poin_bintang: 3, waktu_ideal: 'SORE' },
        { id: 'ITM-0005', tipe_item: 'MISI', tier_minimal: 'BUMP', filter_nilai: 'MUSLIM', judul: 'Sholat Maghrib & Mengaji 10 Menit', ikon_emoji: '🕌', poin_bintang: 3, waktu_ideal: 'SORE' },
        { id: 'ITM-0006', tipe_item: 'MISI', tier_minimal: 'BUMP', filter_nilai: 'UNIVERSAL', judul: 'Ucapkan Tolong, Maaf & Terima Kasih', ikon_emoji: '💛', poin_bintang: 2, waktu_ideal: 'BEBAS' }
      ],
      hadiah: [
        { id: 'HDH-0001', tipe_item: 'HADIAH', judul: 'Pilih Menu Makan Malam Spesial', ikon_emoji: '🍝', poin_bintang: 15 },
        { id: 'HDH-0002', tipe_item: 'HADIAH', judul: 'Ekstra Dongeng Sebelum Tidur', ikon_emoji: '📚', poin_bintang: 10 },
        { id: 'HDH-0003', tipe_item: 'HADIAH', judul: 'Piknik Taman & Es Krim Akhir Pekan', ikon_emoji: '🍦', poin_bintang: 25 }
      ],
      logs: [
        { id: 'LOG-0001', tanggal_lokal: tgl, family_id: 'FAM-0001', child_id: 'ANK-0002', item_id: 'ITM-0001', judul_item: 'Mandi Sore Sebelum Jam 17.00', tipe_transaksi: 'KLAIM_MISI', poin_bintang: 2, waktu_klaim: '15:15', status_validasi: 'PENDING_PIN', stiker_pesan_ibu: '' },
        { id: 'LOG-0002', tanggal_lokal: tgl, family_id: 'FAM-0001', child_id: 'ANK-0001', item_id: 'QSD-0002', judul_item: 'Kuis Matematika Kelas 2 (Skor 95)', tipe_transaksi: 'KLAIM_MISI', poin_bintang: 4, waktu_klaim: '15:30', status_validasi: 'PENDING_PIN', stiker_pesan_ibu: '' },
        { id: 'LOG-0003', tanggal_lokal: tgl, family_id: 'FAM-0001', child_id: 'ANK-0001', item_id: 'ITM-0002', judul_item: 'Bereskan Mainan ke Kotaknya', tipe_transaksi: 'KLAIM_MISI', poin_bintang: 2, waktu_klaim: '14:40', status_validasi: 'APPROVED_REMOTE', stiker_pesan_ibu: 'Keren Kakak Raka! Peluk dari Mama 💛' }
      ],
      worksheets: [
        { id: 'WST-0001', level_usia: '3-4', tipe_interaksi: 'COCOK_POLA', judul_aktivitas: 'Lanjutkan Pola Buah Segar', instruksi_suara_teks: 'Lihat polanya ya: Apel, Pisang, Apel... buah apa selanjutnya?', payload: { soal: '🍎  🍌  🍎  ❓', opsi: ['🍌', '🍇', '🍉'], benar: 0 }, bintang_reward: 3 },
        { id: 'WST-0002', level_usia: '3-4', tipe_interaksi: 'HITUNG_VISUAL', judul_aktivitas: 'Hitung Bintang di Langit', instruksi_suara_teks: 'Ayo hitung bersama pelan-pelan, ada berapa bintang?', payload: { item: '⭐', jumlah: 5, opsi: ['3', '5', '7'], benar: 1 }, bintang_reward: 3 },
        { id: 'WST-0003', level_usia: '3-4', tipe_interaksi: 'FINGER_TRACING', judul_aktivitas: 'Tebalkan Garis Angka 1', instruksi_suara_teks: 'Gunakan jarimu untuk mengikuti garis putus-putus angka 1 dengan tenang.', payload: { target: '1', warna: '#4E9488' }, bintang_reward: 3 },
        { id: 'WST-0004', level_usia: '5-6', tipe_interaksi: 'HURUF_KATA', judul_aktivitas: 'Kenal Huruf Awal Hewan', instruksi_suara_teks: 'Kata KUCING diawali huruf apa ya, Jagoan?', payload: { gambar: '🐱', kata: '_ U C I N G', opsi: ['K', 'M', 'B'], benar: 0 }, bintang_reward: 3 }
      ],
      kuis_sd: [
        {
          id: 'QSD-0001', sumber: 'MASTER', kelas_sd: 2, mapel: 'MATEMATIKA', topik_bab: 'Perkalian Dasar & Uang Rupiah', bintang_reward: 4,
          soal: [
            { tanya: 'Ibu membeli 3 kantong apel. Setiap kantong berisi 4 apel. Berapa total apel Ibu?', opsi: ['7', '10', '12', '16'], benar: 2, pembahasan_ramah_ortu: 'Perkalian adalah penjumlahan berulang: 4 + 4 + 4 = 12.' },
            { tanya: 'Harga penghapus Rp2.000. Jika Raka membeli 2 penghapus dengan uang Rp5.000, berapa kembaliannya?', opsi: ['Rp1.000', 'Rp2.000', 'Rp3.000', 'Rp500'], benar: 0, pembahasan_ramah_ortu: '2 penghapus = Rp4.000. Uang Rp5.000 - Rp4.000 = Rp1.000.' },
            { tanya: 'Hasil dari 5 × 6 adalah…', opsi: ['25', '30', '35', '20'], benar: 1, pembahasan_ramah_ortu: 'Hitung kelipatan 5 sebanyak 6 jari: 5, 10, 15, 20, 25, 30.' }
          ]
        },
        {
          id: 'QSD-0002', sumber: 'MASTER', kelas_sd: 3, mapel: 'IPAS', topik_bab: 'Perubahan Wujud Benda di Rumah', bintang_reward: 4,
          soal: [
            { tanya: 'Es batu yang diletakkan di ruang terbuka lama-lama menjadi air. Peristiwa ini disebut…', opsi: ['Membeku', 'Mencair', 'Menguap', 'Menyublim'], benar: 1, pembahasan_ramah_ortu: 'Padat (es) berubah menjadi cair (air) karena panas disebut mencair.' },
            { tanya: 'Tetesan air di dinding luar gelas berisi es teh terjadi karena proses…', opsi: ['Mencair', 'Mengembun', 'Menyublim', 'Menguap'], benar: 1, pembahasan_ramah_ortu: 'Uap air dingin di udara berubah menjadi titik air = mengembun.' }
          ]
        },
        {
          id: 'QSD-0003', sumber: 'MASTER', kelas_sd: 2, mapel: 'BAHASA_INDONESIA', topik_bab: 'Kalimat Tanya & Huruf Kapital', bintang_reward: 4,
          soal: [
            { tanya: 'Kata tanya yang tepat untuk menanyakan tempat tinggal teman adalah…', opsi: ['Kapan', 'Di mana', 'Berapa', 'Mengapa'], benar: 1, pembahasan_ramah_ortu: '"Di mana" dipakai untuk lokasi/tempat.' },
            { tanya: 'Penulisan huruf kapital yang benar adalah…', opsi: ['ibu pergi ke bandung.', 'Ibu pergi ke Bandung.', 'ibu Pergi ke bandung.', 'Ibu pergi ke bandung.'], benar: 1, pembahasan_ramah_ortu: 'Huruf kapital dipakai di awal kalimat dan nama kota.' }
          ]
        }
      ],
      timerDetik: { 'ANK-0001': 240, 'ANK-0002': 180 },
      kontrak: [],
      lisensi: [
        { id: 'LIC-0001', kode_lisensi: 'MM-VIP-DEMO01', tier_paket: 'VIP', status_proses: 'USED', nama_pembeli: 'Nadya', nominal_bayar: 149000 },
        { id: 'LIC-0002', kode_lisensi: 'MM-CORE-8821K', tier_paket: 'CORE', status_proses: 'UNUSED', nama_pembeli: '', nominal_bayar: 99000 }
      ],
      aiList: [
        { id: 'AI-001', penyedia: 'Google Gemini', model: 'gemini-flash-latest', urutan: 1, aktif: true, jenis: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta', preset: 'gemini', punyaKunci: true, kunci: 'AIza••••••9xQ', hariIni: 3, berhasil: 12, gagal: 0, rataMs: 1850, kunciUrl: 'https://aistudio.google.com/apikey' },
        { id: 'AI-002', penyedia: 'Groq', model: 'llama-3.3-70b-versatile', urutan: 2, aktif: true, jenis: 'openai', endpoint: 'https://api.groq.com/openai/v1', preset: 'groq', punyaKunci: false, kunci: '', hariIni: 0, berhasil: 0, gagal: 0, rataMs: 0, kunciUrl: 'https://console.groq.com/keys' }
      ],
      crm: [
        { id: 'KTK-0001', Nama: 'Nadya', Email: 'nadya@misimandiri.id', NoWA: '081234567890', Segmen: 'VIP', Tag: 'FoundingMom', StatusWA: 'Terdaftar', OptOut: 'TIDAK' }
      ]
    };
  }

  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { }
    const s = defaultState(); save(s); return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

  function handle(action, p, token) {
    const db = load(); p = p || {};
    const ok = (data, message) => ({ ok: true, success: true, data, message: message || '', ms: 35, v: '1.0.0-demo' });
    const fail = (message, code) => ({ ok: false, success: false, message, error: { code: code || 'ERROR', message }, ms: 20 });

    if (action === 'batch') {
      return ok((p.calls || []).map(c => handle(c.action, c.payload, token)));
    }
    if (action === 'auth.cekLisensi') {
      const k = String(p.kode || '').toUpperCase();
      return ok({ kode: k || 'MM-VIP-DEMO01', tier_paket: k.indexOf('VIP') > -1 ? 'VIP' : 'CORE', valid: true }, 'Kode lisensi valid (Mode Demo)!');
    }
    if (action === 'auth.login' || action === 'auth.onboarding') {
      if (action === 'auth.onboarding' && p.nama_ibu) {
        db.keluarga.nama_ibu = p.nama_ibu;
        if (p.pin) db.keluarga.pin = p.pin;
        if (p.mode_nilai) db.keluarga.mode_nilai = p.mode_nilai;
        if (p.batas_timer_menit) db.keluarga.batas_timer_menit = Number(p.batas_timer_menit);
        if (Array.isArray(p.anak) && p.anak.length) {
          db.anak = p.anak.map((a, i) => ({
            id: 'ANK-00' + (i + 1), family_id: 'FAM-0001', nama_anak: a.nama_anak || 'Anak',
            usia_tahun: Number(a.usia_tahun) || 5, kategori_mode: Number(a.usia_tahun) <= 6 ? 'PAUD_TK' : 'SD',
            kelas_sd: Number(a.usia_tahun) > 6 ? Math.max(1, Number(a.usia_tahun) - 6) : 0,
            avatar_code: a.avatar_code || '🦊', saldo_bintang: 10, total_bintang_sepanjang_masa: 10, streak_hari: 1
          }));
        }
        save(db);
      }
      const res = ok({ token: 'DEMO_IBU', me: { id: 'FAM-0001', nama: db.keluarga.nama_ibu, email: db.keluarga.email, role: 'IBU', tier: db.keluarga.tier_paket } }, 'Berhasil masuk Mode Demo!');
      if (p._sesudah) res.sesudah = p._sesudah.map(c => handle(c[0], c[1], 'DEMO_IBU'));
      return res;
    }
    if (action === 'auth.loginOwner') {
      const res = ok({ token: 'DEMO_OWNER', me: { id: 'OWNER', nama: 'Owner Misi Mandiri', email: 'owner', role: 'OWNER', tier: 'VIP' } }, 'Masuk Panel Owner (Demo).');
      if (p._sesudah) res.sesudah = p._sesudah.map(c => handle(c[0], c[1], 'DEMO_OWNER'));
      return res;
    }
    if (action === 'auth.verifikasiPin') {
      return String(p.pin) === String(db.keluarga.pin || '1234') ? ok({ valid: true }) : fail('PIN Ibu di demo adalah 1234.', 'PIN_INVALID');
    }
    if (action === 'auth.boot') {
      if (token === 'DEMO_OWNER') {
        return ok({
          me: { id: 'OWNER', nama: 'Owner Misi Mandiri', email: 'owner', role: 'OWNER', tier: 'VIP' },
          menu: [
            { id: 'admin-overview', label: 'Overview & Kuota', ikon: 'dashboard' },
            { id: 'admin-lisensi', label: 'Lisensi & Garansi', ikon: 'key' },
            { id: 'admin-crm', label: 'WA Fonnte & CRM', ikon: 'chat' },
            { id: 'admin-ai', label: 'Penyedia AI', ikon: 'spark' },
            { id: 'admin-migrasi', label: 'Migrasi & Rahasia', ikon: 'shield' }
          ]
        });
      }
      const pendingPin = db.logs.filter(l => l.status_validasi === 'PENDING_PIN').length;
      return ok({
        me: { id: 'FAM-0001', nama: db.keluarga.nama_ibu, email: db.keluarga.email, role: 'IBU', tier: db.keluarga.tier_paket },
        keluarga: db.keluarga, anak: db.anak, badge: { pendingPin },
        menu: [
          { id: 'mama-dashboard', label: 'Dashboard Ibu', ikon: 'home' },
          { id: 'child-board', label: 'Mode Anak', ikon: 'star' },
          { id: 'mama-saku', label: 'Saku Ibu & AI', ikon: 'spark' },
          { id: 'mama-setelan', label: 'Setelan Keluarga', ikon: 'settings' }
        ]
      });
    }
    if (action === 'child.board') {
      const anak = db.anak.find(a => a.id === p.child_id) || db.anak[0];
      const terpakai = db.timerDetik[anak.id] || 0;
      const batas = (db.keluarga.batas_timer_menit || 15) * 60;
      return ok({
        tanggal: today(), anak, semua_anak: db.anak, misi: db.misi, hadiah: db.hadiah,
        log_hari_ini: db.logs.filter(l => l.child_id === anak.id && l.tanggal_lokal === today()),
        timer: { batas_menit: db.keluarga.batas_timer_menit || 15, terpakai_detik: terpakai, sisa_detik: Math.max(0, batas - terpakai), terkunci: terpakai >= batas }
      });
    }
    if (action === 'child.klaimMisi') {
      const item = db.misi.find(m => m.id === p.item_id) || { judul: 'Misi Harian', poin_bintang: 2 };
      const rec = { id: 'LOG-' + Date.now(), tanggal_lokal: today(), family_id: 'FAM-0001', child_id: p.child_id, item_id: p.item_id, judul_item: item.judul, tipe_transaksi: 'KLAIM_MISI', poin_bintang: item.poin_bintang, waktu_klaim: jam(), status_validasi: 'PENDING_PIN', stiker_pesan_ibu: '' };
      db.logs.push(rec); save(db);
      return ok(rec, 'Hebat! Misi selesai, menunggu Bintang PIN Mama 🌟');
    }
    if (action === 'child.tukarHadiah') {
      const item = db.hadiah.find(h => h.id === p.item_id);
      const ank = db.anak.find(a => a.id === p.child_id);
      if (!item || !ank || ank.saldo_bintang < item.poin_bintang) return fail('Bintang belum cukup ya, Jagoan!');
      const rec = { id: 'LOG-' + Date.now(), tanggal_lokal: today(), family_id: 'FAM-0001', child_id: ank.id, item_id: item.id, judul_item: item.judul, tipe_transaksi: 'TUKAR_HADIAH', poin_bintang: item.poin_bintang, waktu_klaim: jam(), status_validasi: 'PENDING_PIN', stiker_pesan_ibu: '' };
      db.logs.push(rec); save(db);
      return ok(rec, 'Permintaan hadiah terkirim ke Mama!');
    }
    if (action === 'belajar.bank') return ok({ worksheets: db.worksheets, kuis_sd: db.kuis_sd });
    if (action === 'belajar.selesai') {
      const cid = p.child_id;
      db.timerDetik[cid] = (db.timerDetik[cid] || 0) + (Number(p.durasi_detik) || 120);
      db.logs.push({ id: 'LOG-' + Date.now(), tanggal_lokal: today(), family_id: 'FAM-0001', child_id: cid, item_id: p.ref_aktivitas_id || 'BLJ', judul_item: (p.judul_aktivitas || 'Belajar') + ' (Skor ' + (p.skor_nilai || 100) + ')', tipe_transaksi: 'KLAIM_MISI', poin_bintang: p.bintang_reward || 3, waktu_klaim: jam(), status_validasi: 'PENDING_PIN', stiker_pesan_ibu: '' });
      save(db);
      const batas = (db.keluarga.batas_timer_menit || 15) * 60;
      return ok({ skor_nilai: p.skor_nilai || 100, timer: { batas_menit: db.keluarga.batas_timer_menit || 15, terpakai_detik: db.timerDetik[cid], sisa_detik: Math.max(0, batas - db.timerDetik[cid]), terkunci: db.timerDetik[cid] >= batas } }, 'Keren banget! Hasil belajar terkirim ke Mama 🌟');
    }
    if (action === 'belajar.unlockPin') {
      if (String(p.pin) !== String(db.keluarga.pin || '1234')) return fail('PIN Ibu di demo adalah 1234.', 'PIN_INVALID');
      db.timerDetik[p.child_id] = Math.max(0, (db.timerDetik[p.child_id] || 0) - 300);
      save(db);
      return ok({ tambahan_menit: 5 }, 'Waktu tambahan +5 menit aktif.');
    }
    if (action === 'mama.dashboard') {
      const anakMap = {}; db.anak.forEach(a => anakMap[a.id] = a);
      const timeline = db.logs.slice().reverse().map(l => Object.assign({}, l, { nama_anak: (anakMap[l.child_id] || {}).nama_anak || 'Anak', avatar_code: (anakMap[l.child_id] || {}).avatar_code || '⭐' }));
      return ok({
        kpi: {
          misi_selesai_hari_ini: db.logs.filter(l => l.status_validasi.indexOf('APPROVED') === 0).length,
          menunggu_pin: db.logs.filter(l => l.status_validasi === 'PENDING_PIN').length,
          waktu_layar_menit: Math.round(((db.timerDetik['ANK-0001'] || 0) + (db.timerDetik['ANK-0002'] || 0)) / 60),
          batas_timer_menit: db.keluarga.batas_timer_menit || 15,
          streak_tertinggi: Math.max(...db.anak.map(a => a.streak_hari || 1))
        },
        anak: db.anak,
        pending: timeline.filter(t => t.status_validasi === 'PENDING_PIN'),
        timeline,
        grafik_7hari: [
          { label: 'Sen', jumlah: 4 }, { label: 'Sel', jumlah: 6 }, { label: 'Rab', jumlah: 5 },
          { label: 'Kam', jumlah: 7 }, { label: 'Jum', jumlah: 5 }, { label: 'Sab', jumlah: 6 },
          { label: 'Min', jumlah: db.logs.length }
        ],
        mapel_stats: [
          { mapel: 'MATEMATIKA', rata: 92, sesi: 4 }, { mapel: 'BAHASA_INDONESIA', rata: 88, sesi: 3 },
          { mapel: 'IPAS', rata: 95, sesi: 3 }, { mapel: 'PANCASILA', rata: 90, sesi: 2 }
        ],
        kontrak_gadget: db.kontrak,
        kuis_ai_terbaru: db.kuis_sd.filter(q => q.sumber === 'AI_COPILOT')
      });
    }
    if (action === 'mama.validasiMisi') {
      const ids = p.log_ids || [p.log_id];
      ids.forEach(id => {
        const l = db.logs.find(x => x.id === id);
        if (!l || l.status_validasi !== 'PENDING_PIN') return;
        l.status_validasi = p.aksi === 'REJECT' ? 'REJECTED' : 'APPROVED_REMOTE';
        l.stiker_pesan_ibu = p.stiker_pesan_ibu || 'Peluk hangat dari Mama 💛';
        if (p.aksi !== 'REJECT') {
          const a = db.anak.find(x => x.id === l.child_id);
          if (a) {
            a.saldo_bintang = l.tipe_transaksi === 'TUKAR_HADIAH' ? Math.max(0, a.saldo_bintang - l.poin_bintang) : a.saldo_bintang + l.poin_bintang;
            if (l.tipe_transaksi === 'KLAIM_MISI') a.total_bintang_sepanjang_masa += l.poin_bintang;
          }
        }
      });
      save(db);
      return ok({ diproses: ids.length }, p.aksi === 'REJECT' ? 'Klaim ditolak.' : ids.length + ' bintang disetujui & dikirim ke anak!');
    }
    if (action === 'mama.generateSoalAi') {
      const topik = p.topik_bab || 'Latihan Ulangan Harian';
      const set = {
        id: 'QAI-' + Date.now(), sumber: 'AI_COPILOT', kelas_sd: Number(p.kelas_sd) || 2,
        mapel: (p.mapel || 'IPAS').toUpperCase(), topik_bab: topik, bintang_reward: 5,
        soal: [
          { tanya: '(AI Co-Pilot) Contoh soal 1 tentang ' + topik + ': Manakah pernyataan yang paling tepat?', opsi: ['Pilihan A (Benar)', 'Pilihan B', 'Pilihan C', 'Pilihan D'], benar: 0, pembahasan_ramah_ortu: 'Ini contoh hasil AI Co-Pilot di Mode Demo. Setelah dihubungkan ke GAS + kunci Gemini/Groq, soal asli otomatis dibuat.' },
          { tanya: '(AI Co-Pilot) Contoh soal 2 tentang ' + topik + ': Bagaimana cara menerapkannya di rumah?', opsi: ['Dengan terburu-buru', 'Dengan teliti dan tenang', 'Tidak perlu dicoba', 'Menunggu besok'], benar: 1, pembahasan_ramah_ortu: 'Ajak anak membaca pertanyaan perlahan lalu hubungkan dengan benda di sekitar rumah.' }
        ]
      };
      db.kuis_sd.unshift(set); save(db);
      return ok(set, 'Siap! Paket soal "' + topik + '" masuk ke Mode Anak (Demo).');
    }
    if (action === 'mama.simpanKontrak') {
      const rec = Object.assign({ id: 'KTG-' + Date.now(), tgl_disepakati: today() }, p);
      db.kontrak.push(rec); save(db);
      return ok(rec, 'Kontrak Kesepakatan Gadget tersimpan!');
    }
    if (action === 'mama.simpanSetelan') {
      if (p.batas_timer_menit) db.keluarga.batas_timer_menit = Number(p.batas_timer_menit);
      if (p.mode_nilai) db.keluarga.mode_nilai = p.mode_nilai;
      if (p.pin_baru) db.keluarga.pin = p.pin_baru;
      save(db);
      return ok(null, 'Setelan keluarga tersimpan.');
    }
    if (action === 'mama.simpanAnak') {
      if (db.anak.length >= 3 && !p.id) return fail('Maksimal 3 profil anak.');
      db.anak.push({ id: 'ANK-' + Date.now(), family_id: 'FAM-0001', nama_anak: p.nama_anak || 'Anak', usia_tahun: Number(p.usia_tahun) || 5, kategori_mode: Number(p.usia_tahun) <= 6 ? 'PAUD_TK' : 'SD', kelas_sd: Number(p.usia_tahun) > 6 ? Number(p.usia_tahun) - 6 : 0, avatar_code: p.avatar_code || '🐼', saldo_bintang: 0, total_bintang_sepanjang_masa: 0, streak_hari: 1 });
      save(db);
      return ok(null, 'Profil anak ditambahkan!');
    }
    if (action === 'admin.overview') {
      return ok({
        kpi: { total_keluarga: 42, aktif_berbayar: 38, kuota_founding_max: 200, sisa_kuota_founding: 162, dalam_garansi_14hr: 14, wa_terkirim: 128, pending_upgrade: 1, tier: { TRIAL: 4, CORE: 18, BUMP: 8, VIP: 12 } },
        keluarga: [Object.assign({}, db.keluarga, { masih_garansi: true })],
        pending_upgrade: [{ id: 'ORD-DEMO1', nama_pembeli: 'Mama Rina', no_wa: '081399887766', tier_paket: 'VIP', nominal_bayar: 49000, status_proses: 'PENDING_VERIFY' }],
        lisensi_pool: db.lisensi
      });
    }
    if (action === 'admin.genLisensi') {
      const n = Number(p.jumlah) || 5, tier = p.tier_paket || 'CORE', kode = [];
      for (let i = 0; i < n; i++) {
        const k = 'MM-' + tier + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        kode.push(k);
        db.lisensi.unshift({ id: 'LIC-' + Date.now() + i, kode_lisensi: k, tier_paket: tier, status_proses: 'UNUSED', nama_pembeli: '', nominal_bayar: tier === 'VIP' ? 149000 : 99000 });
      }
      save(db);
      return ok({ tier_paket: tier, jumlah: n, kode }, n + ' kode lisensi dibuat (Demo).');
    }
    if (action === 'admin.statusRahasia') return ok({ FONNTE_TOKEN: { label: 'Token WhatsApp Fonnte', ada: false, samar: '' }, WEBHOOK_SECRET: { label: 'Secret Webhook Scalev / Lynk.id', ada: false, samar: '' } });
    if (action === 'admin.simpanRahasia') return ok({ ada: true, samar: 'DEMO••••••123' }, 'Tersimpan di Mode Demo.');
    if (action === 'ai.list') return ok(db.aiList);
    if (action === 'ai.katalog') return ok({ kebutuhan: 'teks', urutan: ['gemini', 'groq'], preset: { gemini: { penyedia: 'Google Gemini', model: [{ id: 'gemini-flash-latest', ket: 'Flash terbaru' }] }, groq: { penyedia: 'Groq', model: [{ id: 'llama-3.3-70b-versatile', ket: 'Llama 3.3 70B' }] } } });
    if (action === 'ai.model') return ok({ id: p.id, langsung: [{ id: 'gemini-flash-latest', nama: 'Gemini Flash Latest' }, { id: 'llama-3.3-70b-versatile', nama: 'Llama 3.3 70B' }], diambil: new Date().toISOString() });
    if (action === 'ai.simpan' || action === 'ai.kunci' || action === 'ai.uji') return ok({ ms: 420, samar: 'AIza••••••9xQ' }, 'Berhasil di Mode Demo.');
    if (action === 'notif.matriks') return ok({ wa_aktif: true, email_aktif: true, fonnte_terpasang: false, fonnte_samar: '', matriks: { AKTIVASI_KELUARGA: { label: 'Aktivasi akun baru', wa: true, email: true }, REKAP_SORE_ANAK: { label: 'Rekap sore anak (VIP)', wa: true, email: false } }, antrian_terakhir: [] });
    if (action === 'crm.list') return ok({ kontak: db.crm, blast: [] });
    if (action === 'crm.sync' || action === 'notif.blast' || action === 'notif.simpanMatriks') return ok(null, 'Berhasil diproses (Mode Demo).');
    if (action === 'migrasi.pindai') return ok({ dryRun: true, sumber: 'Database Lama (Simulasi)', laporan: [{ tab: 'Keluarga_Accounts', inserted: 12, updated: 2, skipped: 0 }, { tab: 'Profil_Anak', inserted: 21, updated: 0, skipped: 1 }] }, 'Dry-Run selesai.');
    return ok(null, 'OK (Mode Demo)');
  }

  global.DEMO = { handle };
})(window);
