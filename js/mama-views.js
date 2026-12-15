/**
 * mama-views.js — Onboarding 90 Detik, Login, Dashboard Komando Ibu (Soft 3D Claymorphism),
 * Sertifikat PNG Canvas, Saku Ibu (3 Bonus Interaktif + Kontrak Gadget + AI Co-Pilot), & Setelan Keluarga
 */
(function () {
  'use strict';

  const KARTU_BONDING = [
    'Hal paling lucu apa yang terjadi di sekolah hari ini?',
    'Kalau kamu bisa punya kekuatan super besok pagi, kamu mau bisa apa?',
    'Siapa teman yang paling baik sama kamu hari ini? Kenapa?',
    'Bagian mana dari hari ini yang bikin kamu paling bangga sama diri sendiri?',
    'Kalau kita piknik hari Minggu nanti, kamu mau bawa bekal makanan apa?',
    'Ada nggak sesuatu hari ini yang bikin kamu sedih atau kesal? Cerita ke Mama yuk.',
    'Kalau mainanmu bisa bicara malam ini, kira-kira mereka bilang apa ya?',
    'Sebutkan 3 hal yang kamu syukuri hari ini sebelum kita tidur!',
    'Hewan apa yang paling pengen kamu ajak jalan-jalan ke taman?',
    'Menurutmu, Mama paling jago bikin masakan apa?'
  ];

  /* ============================ 1. HALAMAN MASUK & ONBOARDING 90 DETIK ============================ */
  Router.daftar('masuk', {
    shell: false,
    render(ctx) {
      ctx.el.innerHTML = `<div class="auth-wrap">
        <div class="auth-card">
          <div style="text-align:center" class="stack">
            <div style="font-size:52px">🌟</div>
            <h1>Misi Mandiri</h1>
            <p style="color:var(--ink-2);font-size:14.5px">15 Menit Anak Pintar & Disiplin Tanpa Print, Malam Ibu Kembali Damai.</p>
            ${IS_DEMO() ? '<span class="badge gold" style="justify-self:center">✨ Mode Demo Interaktif Aktif (Siap Dicoba Langsung!)</span>' : ''}
          </div>
          <form id="formLogin" class="stack">
            <div class="field"><label>Email atau Nomor WA Ibu</label><input class="input" id="logIdent" required placeholder="nadya@misimandiri.id" value="${IS_DEMO() ? 'nadya@misimandiri.id' : ''}"></div>
            <div class="field"><label>Kata Sandi</label><input class="input" id="logPass" type="password" required placeholder="••••••" value="${IS_DEMO() ? 'demo123' : ''}"></div>
            <button type="submit" class="btn primary full">Masuk Dashboard Keluarga</button>
          </form>
          <div class="row-between" style="font-size:13.5px">
            <a href="#/onboarding" style="color:var(--primary-deep);font-weight:800">✨ Aktivasi Lisensi / Coba Gratis</a>
            <a href="#/owner-login" style="color:var(--ink-2);font-weight:700">🔑 Login Owner</a>
          </div>
        </div>
      </div>`;

      ctx.el.querySelector('#formLogin').onsubmit = async e => {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        btn.disabled = true; btn.textContent = 'Memuat…';
        try {
          // Login 1 panggilan dengan _sesudah (gas-scale-turbo2 §4.3)
          const res = await T('auth.login', {
            email: document.getElementById('logIdent').value.trim(),
            password: document.getElementById('logPass').value
          }, { lengkap: true, sesudah: [['auth.boot', {}], ['mama.dashboard', {}]] });
          Sesi.simpan(res.data.token, res.data.me);
          if (res.sesudah && res.sesudah[0] && res.sesudah[0].ok) Sesi.terapkanBoot(res.sesudah[0].data);
          else Sesi.terapkanBoot(await API.panggil('auth.boot', {}));
          UI.toast('Selamat datang kembali, Mama!', 'ok');
          Router.pergi('mama-dashboard');
        } catch (err) {
          UI.toast(err.message, 'bad');
          btn.disabled = false; btn.textContent = 'Masuk Dashboard Keluarga';
        }
      };
    }
  });

  Router.daftar('onboarding', {
    shell: false,
    render(ctx) {
      const urlKode = new URLSearchParams(location.search).get('kode') || ctx.q.kode || '';
      ctx.el.innerHTML = `<div class="auth-wrap">
        <div class="auth-card">
          <div class="stepper">
            <div class="step-pill active">1. Akun & PIN</div>
            <div class="step-pill active">2. Profil Anak</div>
            <div class="step-pill">3. Siap Pakai!</div>
          </div>
          <div>
            <h2>Onboarding Kilat 90 Detik</h2>
            <p style="font-size:13.5px;color:var(--ink-2)">Nol rumus spreadsheet, langsung aktif di HP Ibu & Tablet rumah.</p>
          </div>
          ${urlKode ? `<div class="badge ok" style="padding:8px 12px">🎟 Kode Lisensi Terdeteksi: ${esc(urlKode)}</div>` : ''}
          <form id="formOnb" class="stack">
            <div class="field"><label>Kode Lisensi (Kosongkan untuk Coba Gratis 5 Hari)</label><input class="input" id="obKode" value="${esc(urlKode)}" placeholder="Contoh: MM-VIP-DEMO01"></div>
            <div class="grid-2" style="margin:0">
              <div class="field"><label>Nama Panggilan Ibu</label><input class="input" id="obNama" required placeholder="Nadya"></div>
              <div class="field"><label>Nomor WhatsApp</label><input class="input" id="obWa" required placeholder="081234567890"></div>
            </div>
            <div class="grid-2" style="margin:0">
              <div class="field"><label>Email Ibu</label><input class="input" id="obEmail" type="email" required placeholder="mama@email.com"></div>
              <div class="field"><label>Kata Sandi (min. 6)</label><input class="input" id="obPass" type="password" required minlength="6" placeholder="••••••"></div>
            </div>
            <div class="grid-3">
              <div class="field"><label>PIN 4 Digit Ibu</label><input class="input" id="obPin" required pattern="\\d{4}" maxlength="4" inputmode="numeric" placeholder="1234"></div>
              <div class="field"><label>Nilai Keluarga</label><select class="select" id="obNilai"><option value="MUSLIM">Muslim (Sholat/Ngaji)</option><option value="UNIVERSAL">Universal</option></select></div>
              <div class="field"><label>Timer IDAI</label><select class="select" id="obTimer"><option value="15">15 Menit/Hari</option><option value="20">20 Menit/Hari</option></select></div>
            </div>
            <div class="clay-card" style="background:var(--surface);padding:14px">
              <b style="font-size:14px">Profil Anak Pertama (Usia 3–10 Thn)</b>
              <div class="grid-2" style="margin:8px 0 0">
                <input class="input" id="obAnakNama" required placeholder="Nama anak (mis. Raka)">
                <input class="input" id="obAnakUsia" type="number" min="3" max="10" required value="7" placeholder="Usia (3-10)">
              </div>
            </div>
            <button type="submit" class="btn coral full">Aktifkan Akun Keluarga Sekarang 🌟</button>
          </form>
          <a href="#/masuk" style="text-align:center;font-size:13.5px;color:var(--primary-deep);font-weight:700">← Sudah punya akun? Masuk di sini</a>
        </div>
      </div>`;

      ctx.el.querySelector('#formOnb').onsubmit = async e => {
        e.preventDefault();
        const btn = e.target.querySelector('button'); btn.disabled = true; btn.textContent = 'Mengaktifkan…';
        try {
          const res = await T('auth.onboarding', {
            kode_lisensi: document.getElementById('obKode').value.trim(),
            nama_ibu: document.getElementById('obNama').value.trim(),
            no_wa: document.getElementById('obWa').value.trim(),
            email: document.getElementById('obEmail').value.trim(),
            password: document.getElementById('obPass').value,
            pin: document.getElementById('obPin').value.trim(),
            mode_nilai: document.getElementById('obNilai').value,
            batas_timer_menit: Number(document.getElementById('obTimer').value),
            anak: [{ nama_anak: document.getElementById('obAnakNama').value.trim(), usia_tahun: Number(document.getElementById('obAnakUsia').value), avatar_code: '🦊' }]
          }, { lengkap: true, sesudah: [['auth.boot', {}], ['mama.dashboard', {}]] });
          Sesi.simpan(res.data.token, res.data.me);
          if (res.sesudah && res.sesudah[0] && res.sesudah[0].ok) Sesi.terapkanBoot(res.sesudah[0].data);
          UI.toast(res.message || 'Akun aktif!', 'ok');
          Router.pergi('mama-dashboard');
        } catch (err) {
          UI.toast(err.message, 'bad');
          btn.disabled = false; btn.textContent = 'Aktifkan Akun Keluarga Sekarang 🌟';
        }
      };
    }
  });

  /* ============================ 2. DASHBOARD KOMANDO IBU (SOFT CLAY REFERENCE) ============================ */
  Router.daftar('mama-dashboard', {
    muat: () => [['mama.dashboard', {}]],
    render(ctx) {
      return Q('mama.dashboard', {}).then(d => {
        if (ctx.basi()) return;
        const me = Sesi.me || { nama: 'Mama', tier: 'CORE' };
        const k = d.kpi || {};
        const pend = d.pending || [];

        ctx.el.innerHTML = `
          <div class="topbar">
            <h1 class="topbar-title">Dashboard Komando Ibu</h1>
            <div class="topbar-actions">
              <button class="btn soft sm" id="btnSegarkan">↻ Segarkan</button>
              <button class="btn primary sm" onclick="Router.pergi('child-board')">🌟 Buka Mode Anak</button>
            </div>
          </div>

          <section class="hero-banner">
            <div>
              <h2>Selamat Sore, Mama ${esc(me.nama)}! ☀️</h2>
              <p>${pend.length ? `Ada <b>${pend.length} klaim bintang</b> dari rumah yang menunggu persetujuan Mama.` : 'Semua misi sore anak sudah terkendali. Malam ini siap peluk anak dengan tenang!'}</p>
              <div class="row">
                ${pend.length ? `<button class="btn coral" id="btnSetujuiSemua">💛 Setujui Semua (${pend.length}) & Kirim Peluk</button>` : `<button class="btn coral" onclick="Router.pergi('mama-saku')">✨ Buka AI Co-Pilot & Saku Ibu</button>`}
                <button class="btn soft" id="btnSertifikat">🏅 Unduh Sertifikat Mingguan PNG</button>
              </div>
            </div>
            <div class="hero-art">👩‍👧‍👦🪴</div>
          </section>

          <section class="kpi-grid">
            <div class="kpi-card mint"><div class="kpi-icon">✅</div><div class="kpi-label">Misi Disetujui Hari Ini</div><div class="kpi-val">${k.misi_selesai_hari_ini || 0}</div><div class="kpi-sub">Tanpa drama teriak</div></div>
            <div class="kpi-card peach"><div class="kpi-icon">💛</div><div class="kpi-label">Menunggu PIN Mama</div><div class="kpi-val">${k.menunggu_pin || 0}</div><div class="kpi-sub">Bisa setujui dari kantor</div></div>
            <div class="kpi-card butter"><div class="kpi-icon">⏱</div><div class="kpi-label">Layar Sehat Hari Ini</div><div class="kpi-val">${k.waktu_layar_menit || 0}m</div><div class="kpi-sub">Batas IDAI: ${k.batas_timer_menit || 15} menit</div></div>
            <div class="kpi-card sky"><div class="kpi-icon">🔥</div><div class="kpi-label">Streak Keluarga</div><div class="kpi-val">${k.streak_tertinggi || 1} Hari</div><div class="kpi-sub">Konsisten berturut-turut</div></div>
          </section>

          <section class="grid-2">
            <div class="clay-card stack">
              <div class="row-between"><h3>Progres Misi 7 Hari</h3><span class="badge muted">Minggu Ini</span></div>
              ${UI.svgBarChart(d.grafik_7hari || [])}
            </div>
            <div class="clay-card stack">
              <div class="row-between"><h3>Rata-rata Kuis SD</h3><span class="badge sky">Kurikulum Merdeka</span></div>
              ${UI.svgDonut(d.mapel_stats || [])}
            </div>
          </section>

          <section class="clay-card stack">
            <div class="row-between">
              <h3>📍 Live Timeline Rumah (Pantauan Kantor)</h3>
              <span class="badge ok">Sinkron Lintas Perangkat</span>
            </div>
            ${(d.timeline || []).length ? (d.timeline || []).slice(0, 8).map(t => `
              <div class="row-between" style="padding:12px;border-radius:16px;background:var(--surface)">
                <div class="row">
                  <div class="avatar-clay sm">${esc(t.avatar_code || '⭐')}</div>
                  <div>
                    <div style="font-weight:800;font-size:14.5px">${esc(t.nama_anak)} · ${esc(t.judul_item)}</div>
                    <div style="font-size:12.5px;color:var(--ink-2)">Pukul ${esc(t.waktu_klaim || '-')} · ${t.tipe_transaksi === 'TUKAR_HADIAH' ? 'Tukar Hadiah (-' + t.poin_bintang + '⭐)' : '+' + t.poin_bintang + ' Bintang'}</div>
                  </div>
                </div>
                <div class="row">
                  ${t.status_validasi === 'PENDING_PIN'
                    ? `<button class="btn primary sm" data-ok="${esc(t.id)}">Setujui & Peluk 💛</button><button class="btn soft sm" data-no="${esc(t.id)}">Tolak</button>`
                    : `<span class="badge ${t.status_validasi === 'REJECTED' ? 'bad' : 'ok'}">${t.status_validasi === 'REJECTED' ? 'Ditolak' : '✓ Disetujui'}</span>`}
                </div>
              </div>`).join('')
              : `<div style="text-align:center;padding:20px;color:var(--ink-2)">☕ Belum ada klaim sore ini — tenang, semua terkendali.</div>`}
          </section>

          <section class="sage-banner">
            <div class="row">
              <div style="font-size:34px">⭐</div>
              <div>
                <b>100 Kartu Obrolan & Bonding 10 Menit Sebelum Tidur</b>
                <div style="font-size:13px;opacity:.85">Sudah siap dipakai pukul 20.30 malam ini bersama Kakak & Adek!</div>
              </div>
            </div>
            <button class="btn primary" onclick="Router.pergi('mama-saku')">Buka Saku Ibu ▸</button>
          </section>`;

        ctx.el.querySelector('#btnSegarkan').onclick = () => { Q('mama.dashboard', { _fresh: true }, { paksa: true }).then(() => ctx.muatUlang()); };

        const setujuiIds = async (ids, aksi) => {
          try {
            const r = await T('mama.validasiMisi', { log_ids: ids, mode: 'REMOTE', aksi: aksi || 'APPROVE' }, {
              lengkap: true, sesudah: [['mama.dashboard', {}], ['auth.boot', {}]]
            });
            UI.toast(r.message || 'Berhasil!', 'ok');
            ctx.muatUlang();
          } catch (err) { UI.toast(err.message, 'bad'); }
        };
        const btnAll = ctx.el.querySelector('#btnSetujuiSemua');
        if (btnAll) btnAll.onclick = () => setujuiIds(pend.map(p => p.id), 'APPROVE');
        ctx.el.querySelectorAll('[data-ok]').forEach(b => { b.onclick = () => setujuiIds([b.dataset.ok], 'APPROVE'); });
        ctx.el.querySelectorAll('[data-no]').forEach(b => { b.onclick = () => setujuiIds([b.dataset.no], 'REJECT'); });

        ctx.el.querySelector('#btnSertifikat').onclick = () => buatSertifikatPng(d.anak || []);
      });
    }
  });

  function buatSertifikatPng(anakList) {
    const a = anakList[0] || { nama_anak: 'Jagoan', total_bintang_sepanjang_masa: 24, streak_hari: 7 };
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 600;
    const g = cv.getContext('2d');
    g.fillStyle = '#FAF6EE'; g.fillRect(0, 0, 900, 600);
    g.strokeStyle = '#4E9488'; g.lineWidth = 18; g.strokeRect(24, 24, 852, 552);
    g.fillStyle = '#FAD8C3'; g.fillRect(60, 60, 780, 110);
    g.fillStyle = '#3D352E'; g.textAlign = 'center';
    g.font = 'bold 34px sans-serif'; g.fillText('SERTIFIKAT KAPTEN MANDIRI MINGGU INI', 450, 128);
    g.font = 'bold 52px sans-serif'; g.fillStyle = '#2E6F65'; g.fillText('🌟 ' + a.nama_anak + ' 🌟', 450, 270);
    g.font = '26px sans-serif'; g.fillStyle = '#3D352E';
    g.fillText('Berhasil mengumpulkan ' + (a.total_bintang_sepanjang_masa || 0) + ' Bintang & Streak ' + (a.streak_hari || 1) + ' Hari!', 450, 345);
    g.font = '22px sans-serif'; g.fillStyle = '#787066';
    g.fillText('Disetujui dengan bangga oleh Mama · Misi Mandiri PWA', 450, 440);
    const link = document.createElement('a');
    link.download = 'Sertifikat-MisiMandiri-' + a.nama_anak + '.png';
    link.href = cv.toDataURL('image/png');
    link.click();
    UI.toast('Sertifikat PNG terunduh! Siap dikirim ke WA Ayah & Keluarga 🏅', 'ok');
  }

  /* ============================ 3. SAKU IBU (3 BONUS + KONTRAK GADGET + VIP AI CO-PILOT) ============================ */
  Router.daftar('mama-saku', {
    muat: () => [['mama.dashboard', {}]],
    render(ctx) {
      return Q('mama.dashboard', {}).then(d => {
        if (ctx.basi()) return;
        const tier = (Sesi.me && Sesi.me.tier) || 'CORE';
        const isVip = tier === 'VIP';
        const isBump = tier === 'BUMP' || tier === 'VIP';
        let cardIdx = 0;

        ctx.el.innerHTML = `
          <div class="topbar"><h1 class="topbar-title">Saku Ibu & VIP AI Co-Pilot</h1></div>

          <div class="grid-2">
            <div class="clay-card stack" style="border-top:5px solid var(--primary)">
              <div class="row-between">
                <h3>✨ AI Co-Pilot Ulangan SD (10 Detik)</h3>
                <span class="badge ${isVip ? 'ok' : 'gold'}">${isVip ? 'VIP Aktif' : '🔒 Khusus VIP'}</span>
              </div>
              <p style="font-size:13.5px;color:var(--ink-2)">Pengumuman ulangan dadakan di Grup WA Kelas? Ketik topiknya → langsung jadi kuis interaktif di Mode Anak!</p>
              ${isVip ? `
                <form id="formAiSoal" class="stack">
                  <div class="grid-2" style="margin:0">
                    <div class="field"><label>Kelas SD</label><select class="select" id="aiKelas"><option value="1">Kelas 1</option><option value="2" selected>Kelas 2</option><option value="3">Kelas 3</option><option value="4">Kelas 4</option></select></div>
                    <div class="field"><label>Mata Pelajaran</label><select class="select" id="aiMapel"><option>MATEMATIKA</option><option>BAHASA_INDONESIA</option><option selected>IPAS</option><option>PANCASILA</option></select></div>
                  </div>
                  <div class="field"><label>Topik / Bab Ulangan Besok</label><input class="input" id="aiTopik" required placeholder="Misal: Perubahan wujud benda & contoh di rumah"></div>
                  <button type="submit" class="btn primary full">✨ Buat Soal Latihan dalam 10 Detik</button>
                </form>` : `<button class="btn coral" onclick="UI.bukaUpgradeModal()">👑 Buka Fitur VIP Smart Mom (+Rp49rb)</button>`}
            </div>

            <div class="clay-card stack">
              <div class="row-between"><h3>🌙 Bonus #3: 100 Kartu Bonding Sebelum Tidur</h3><span class="badge ok">Gratis In-App</span></div>
              <div class="bonding-deck">
                <div style="font-size:12px;font-weight:800;color:var(--peach-ink)">KARTU PELUK MALAM #<span id="bondNum">1</span></div>
                <h2 id="bondTxt" style="font-size:20px;line-height:1.4">"${esc(KARTU_BONDING[0])}"</h2>
                <button class="btn coral sm" id="btnAcakBond">🔀 Acak Pertanyaan Berikutnya</button>
              </div>
            </div>
          </div>

          <div class="grid-2">
            <div class="clay-card stack">
              <h3>📱 Bonus #1 & #2: Playbook YouTube & SOP ART</h3>
              <div class="clay-card" style="background:var(--surface);padding:14px">
                <b>Skrip 5 Menit Detoks YouTube Tanpa Tantrum:</b>
                <p style="font-size:13.5px;color:var(--ink-2);margin-top:6px">"Sayang, mulai sore ini tabletnya jadi 'Papan Misi Bintang' ya. Setiap 15 menit selesai main kuis & beresin mainan, Mama kasih PIN Bintang spesial yang bisa ditukar hadiah akhir pekan!"</p>
              </div>
              <button class="btn wa full" id="btnShareArt">📲 Kirim Kartu SOP 1 Halaman ke WA ART / Eyang</button>
            </div>

            <div class="clay-card stack">
              <div class="row-between">
                <h3>✍️ Kontrak Kesepakatan Gadget Digital</h3>
                <span class="badge ${isBump ? 'ok' : 'gold'}">${isBump ? 'Bump/VIP Aktif' : '🔒 Paket Bump/VIP'}</span>
              </div>
              ${isBump ? `
                <p style="font-size:13.5px;color:var(--ink-2)">Sepakati batas layar harian (bebas gadget saat makan & 1 jam sebelum tidur), lalu tanda tangan bersama di bawah:</p>
                <div class="grid-2" style="margin:0">
                  <div><small><b>Tanda Tangan Mama:</b></small><canvas id="sigIbu" class="sig-canvas" width="240" height="110"></canvas></div>
                  <div><small><b>Tanda Tangan Anak:</b></small><canvas id="sigAnak" class="sig-canvas" width="240" height="110"></canvas></div>
                </div>
                <button class="btn primary full" id="btnSimpanKontrak">💾 Simpan Piagam Kontrak Gadget</button>
              ` : `<button class="btn coral" onclick="UI.bukaUpgradeModal()">Buka Paket Karakter & Kontrak Gadget (+Rp35rb)</button>`}
            </div>
          </div>`;

        ctx.el.querySelector('#btnAcakBond').onclick = () => {
          cardIdx = (cardIdx + 1) % KARTU_BONDING.length;
          ctx.el.querySelector('#bondNum').textContent = cardIdx + 1;
          ctx.el.querySelector('#bondTxt').textContent = '"' + KARTU_BONDING[cardIdx] + '"';
        };
        ctx.el.querySelector('#btnShareArt').onclick = () => {
          const teks = encodeURIComponent('Halo Mbak/Eyang 🙏 Ini panduan singkat Misi Mandiri sore ini:\n1. Pukul 15.00 ajak anak buka ikon MisiMandiri di tablet.\n2. Kerjakan 1 misi & latihan 15 menit sampai layar istirahat muncul.\n3. Tanpa YouTube tambahan ya. Terima kasih banyak bantuannya 💛');
          window.open('https://wa.me/?text=' + teks, '_blank', 'noopener');
        };

        const fAi = ctx.el.querySelector('#formAiSoal');
        if (fAi) fAi.onsubmit = async e => {
          e.preventDefault();
          const btn = fAi.querySelector('button'); btn.disabled = true; btn.textContent = '✨ AI sedang meracik soal…';
          try {
            const r = await T('mama.generateSoalAi', {
              kelas_sd: Number(document.getElementById('aiKelas').value),
              mapel: document.getElementById('aiMapel').value,
              topik_bab: document.getElementById('aiTopik').value.trim(),
              jumlah_soal: 5
            }, { lengkap: true });
            UI.toast(r.message || 'Soal siap di Mode Anak!', 'ok');
            document.getElementById('aiTopik').value = '';
          } catch (err) { UI.toast(err.message, 'bad'); }
          finally { btn.disabled = false; btn.textContent = '✨ Buat Soal Latihan dalam 10 Detik'; }
        };

        if (isBump) {
          ['sigIbu', 'sigAnak'].forEach(id => {
            const cv = ctx.el.querySelector('#' + id), g = cv.getContext('2d');
            let dr = false;
            const p = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) }; };
            cv.addEventListener('mousedown', e => { dr = true; const pt = p(e); g.beginPath(); g.moveTo(pt.x, pt.y); g.strokeStyle = '#2E6F65'; g.lineWidth = 3; });
            cv.addEventListener('mousemove', e => { if (!dr) return; const pt = p(e); g.lineTo(pt.x, pt.y); g.stroke(); });
            window.addEventListener('mouseup', () => { dr = false; });
            cv.addEventListener('touchstart', e => { dr = true; const pt = p(e); g.beginPath(); g.moveTo(pt.x, pt.y); g.strokeStyle = '#2E6F65'; g.lineWidth = 3; }, { passive: false });
            cv.addEventListener('touchmove', e => { if (!dr) return; e.preventDefault(); const pt = p(e); g.lineTo(pt.x, pt.y); g.stroke(); }, { passive: false });
          });
          ctx.el.querySelector('#btnSimpanKontrak').onclick = async () => {
            try {
              const r = await T('mama.simpanKontrak', {
                child_id: (d.anak && d.anak[0] && d.anak[0].id) || '',
                aturan: ['Bebas gadget saat makan', 'Maksimal 15-20 menit Misi Mandiri', 'Bebas layar 1 jam sebelum tidur'],
                ttd_ibu: ctx.el.querySelector('#sigIbu').toDataURL('image/png'),
                ttd_anak: ctx.el.querySelector('#sigAnak').toDataURL('image/png')
              }, { lengkap: true });
              UI.toast(r.message || 'Kontrak tersimpan!', 'ok');
            } catch (err) { UI.toast(err.message, 'bad'); }
          };
        }
      });
    }
  });

  /* ============================ 4. SETELAN KELUARGA & PROFIL ANAK ============================ */
  Router.daftar('mama-setelan', {
    render(ctx) {
      const fam = (Sesi.boot && Sesi.boot.keluarga) || {};
      const anak = (Sesi.boot && Sesi.boot.anak) || [];
      ctx.el.innerHTML = `
        <div class="topbar"><h1 class="topbar-title">Setelan Keluarga & Profil Anak</h1></div>
        <div class="grid-2">
          <div class="clay-card stack">
            <h3>⚙️ Preferensi Keluarga & Timer IDAI</h3>
            <form id="formSetFam" class="stack">
              <div class="field"><label>Mode Nilai Misi</label><select class="select" id="stNilai"><option value="MUSLIM" ${fam.mode_nilai === 'MUSLIM' ? 'selected' : ''}>Muslim (Sholat/Ngaji/Doa)</option><option value="UNIVERSAL" ${fam.mode_nilai === 'UNIVERSAL' ? 'selected' : ''}>Universal</option></select></div>
              <div class="field"><label>Batas Waktu Layar Harian (IDAI)</label><select class="select" id="stTimer"><option value="15" ${fam.batas_timer_menit === 15 ? 'selected' : ''}>15 Menit / Hari</option><option value="20" ${fam.batas_timer_menit === 20 ? 'selected' : ''}>20 Menit / Hari</option></select></div>
              <div class="field"><label>Ganti PIN 4 Digit Ibu (Opsional)</label><input class="input" id="stPin" maxlength="4" inputmode="numeric" placeholder="Kosongkan jika tidak diubah"></div>
              <button type="submit" class="btn primary">Simpan Setelan</button>
            </form>
          </div>

          <div class="clay-card stack">
            <h3>👶 Profil Anak (${anak.length} / 3)</h3>
            ${anak.map(a => `<div class="row-between" style="padding:10px 12px;background:var(--surface);border-radius:14px">
              <span>${esc(a.avatar_code || '⭐')} <b>${esc(a.nama_anak)}</b> (${a.usia_tahun} thn · ${a.kategori_mode === 'PAUD_TK' ? 'PAUD/TK' : 'SD Kelas ' + a.kelas_sd})</span>
              <span class="badge gold">⭐ ${a.saldo_bintang || 0}</span>
            </div>`).join('')}
            ${anak.length < 3 ? `
              <form id="formAddAnak" class="row" style="margin-top:8px">
                <input class="input" id="addAnakNm" required placeholder="Nama anak baru" style="flex:2">
                <input class="input" id="addAnakUsia" type="number" min="3" max="10" required value="5" style="flex:1">
                <button type="submit" class="btn coral sm">+ Tambah</button>
              </form>` : ''}
          </div>
        </div>`;

      ctx.el.querySelector('#formSetFam').onsubmit = async e => {
        e.preventDefault();
        try {
          await T('mama.simpanSetelan', {
            mode_nilai: document.getElementById('stNilai').value,
            batas_timer_menit: Number(document.getElementById('stTimer').value),
            pin_baru: document.getElementById('stPin').value.trim()
          }, { sesudah: [['auth.boot', {}]] });
          UI.toast('Setelan keluarga disimpan!', 'ok');
        } catch (err) { UI.toast(err.message, 'bad'); }
      };
      const fA = ctx.el.querySelector('#formAddAnak');
      if (fA) fA.onsubmit = async e => {
        e.preventDefault();
        try {
          const r = await T('mama.simpanAnak', { nama_anak: document.getElementById('addAnakNm').value.trim(), usia_tahun: Number(document.getElementById('addAnakUsia').value) }, { lengkap: true, sesudah: [['auth.boot', {}]] });
          if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) Sesi.terapkanBoot(r.sesudah[0].data);
          UI.toast(r.message || 'Anak ditambahkan!', 'ok');
          ctx.muatUlang();
        } catch (err) { UI.toast(err.message, 'bad'); }
      };
    }
  });
})();
