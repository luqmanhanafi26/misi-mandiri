/**
 * child-views.js — Mode Anak: Papan Misi, Calm Worksheet TK (termasuk Finger Tracing),
 * Kuis Kurikulum Merdeka SD, & Layar Istirahat Mata IDAI
 */
(function () {
  'use strict';

  let activeChildId = '';

  function bicaraLembut(teks) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(teks);
      u.lang = 'id-ID'; u.rate = 0.92; u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }

  /* ============================ 1. PAPAN MISI HARIAN ANAK ============================ */
  Router.daftar('child-board', {
    shell: false,
    muat: (q) => [['child.board', { child_id: q.child_id || activeChildId || '' }], ['belajar.bank', {}]],
    render(ctx) {
      if (ctx.q.child_id) activeChildId = ctx.q.child_id;
      return Promise.all([
        Q('child.board', { child_id: activeChildId }),
        Q('belajar.bank', {})
      ]).then(([board, bank]) => {
        if (ctx.basi()) return;
        const anak = board.anak;
        if (!anak) {
          ctx.el.innerHTML = `<div class="child-shell"><div class="clay-card stack" style="text-align:center"><h2>Belum ada profil anak</h2><p>Yuk tambahkan profil Kakak/Adek di Dashboard Ibu.</p><button class="btn primary" onclick="Router.pergi('mama-dashboard')">Ke Dashboard Ibu</button></div></div>`;
          return;
        }
        activeChildId = anak.id;
        if (board.timer && board.timer.terkunci) {
          Router.pergi('child-rest', { child_id: anak.id });
          return;
        }

        const logMap = {};
        (board.log_hari_ini || []).forEach(l => {
          if (l.tipe_transaksi === 'KLAIM_MISI' && l.status_validasi !== 'REJECTED') logMap[l.item_id] = l;
        });

        const sisaMnt = Math.ceil((board.timer.sisa_detik || 0) / 60);
        const pct = Math.max(0, Math.min(100, Math.round(((board.timer.sisa_detik || 0) / ((board.timer.batas_menit || 15) * 60)) * 100)));
        const isTK = anak.kategori_mode === 'PAUD_TK';

        ctx.el.innerHTML = `
          <div class="child-shell">
            <header class="child-topbar">
              <div class="child-switcher">
                ${(board.semua_anak || []).map(a => `
                  <button class="child-pill ${a.id === anak.id ? 'active' : ''}" data-switch="${esc(a.id)}">
                    <span>${esc(a.avatar_code || '⭐')}</span>
                    <span>${esc(a.nama_anak)} · ${a.usia_tahun} Thn</span>
                  </button>`).join('')}
              </div>
              <div class="row">
                <div class="star-jar">⭐ <span id="starCount">${anak.saldo_bintang || 0}</span> Bintang</div>
                <button class="btn soft sm" id="btnModeIbu">🔒 Mode Ibu</button>
              </div>
            </header>

            <div class="timer-bar-wrap">
              <div class="row-between" style="font-size:13.5px;font-weight:800">
                <span>⏱ Sisa Waktu Layar Sehat IDAI (${board.timer.batas_menit} Menit)</span>
                <span style="color:${sisaMnt <= 2 ? 'var(--warn)' : 'var(--primary-deep)'}">${sisaMnt} Menit Tersisa</span>
              </div>
              <div class="timer-track"><div class="timer-fill ${sisaMnt <= 2 ? 'warn' : ''}" style="width:${pct}%"></div></div>
            </div>

            <div class="grid-2">
              <div class="clay-card interactive" style="background:${isTK ? 'var(--mint)' : 'var(--sky)'};cursor:pointer" id="btnBukaBelajar">
                <div class="row-between">
                  <div class="stack" style="gap:4px">
                    <span class="badge ${isTK ? 'ok' : 'sky'}">${isTK ? 'Mode PAUD / TK (3–6 Thn)' : 'Kurikulum Merdeka SD Kelas ' + (anak.kelas_sd || 1)}</span>
                    <h2 style="font-size:20px">${isTK ? '🎨 Lembar Aktivitas Tanpa Print' : '📚 Kuis Seru 10 Menit SD'}</h2>
                    <p style="font-size:14px;opacity:.85">${isTK ? 'Pola, hitung visual, huruf, & finger tracing lembut.' : 'Latihan Matematika, B. Indonesia, IPAS & Pancasila.'}</p>
                  </div>
                  <div style="font-size:44px">${isTK ? '🧩' : '🚀'}</div>
                </div>
                <div style="margin-top:14px"><span class="btn primary kid">Mulai Belajar Sekarang ▸</span></div>
              </div>

              <div class="clay-card" style="background:var(--butter)">
                <div class="row-between">
                  <div class="stack" style="gap:4px">
                    <span class="badge gold">🎁 Katalog Hadiah Bintang</span>
                    <h2 style="font-size:20px">Tukar Bintangmu!</h2>
                    <p style="font-size:14px;color:var(--butter-ink)">Kumpulkan bintang lalu tukar hadiah seru bersama Mama.</p>
                  </div>
                  <div style="font-size:40px">🏆</div>
                </div>
                <div class="stack" style="margin-top:12px;gap:8px">
                  ${(board.hadiah || []).slice(0, 3).map(h => `
                    <div class="row-between" style="background:rgba(255,255,255,0.75);padding:8px 12px;border-radius:14px">
                      <span style="font-weight:700;font-size:14px">${esc(h.ikon_emoji || '🎁')} ${esc(h.judul)}</span>
                      <button class="btn coral sm" data-hadiah="${esc(h.id)}" ${(anak.saldo_bintang || 0) < h.poin_bintang ? 'disabled' : ''}>⭐ ${h.poin_bintang}</button>
                    </div>`).join('')}
                </div>
              </div>
            </div>

            <div class="row-between" style="margin-bottom:12px">
              <h2>🌟 Papan Misi Harian ${esc(anak.nama_anak)}</h2>
              <span class="badge muted">🔥 Streak ${anak.streak_hari || 1} Hari</span>
            </div>

            <div class="grid-2" id="missionGrid">
              ${(board.misi || []).map(m => {
                const lg = logMap[m.id];
                let aksiHtml = `<button class="btn coral kid" data-klaim="${esc(m.id)}">Aku Sudah Selesai!</button>`;
                if (lg && lg.status_validasi === 'PENDING_PIN') {
                  aksiHtml = `<span class="badge warn" style="padding:10px 14px;font-size:13.5px">⏳ Menunggu PIN Mama</span>`;
                } else if (lg && lg.status_validasi.indexOf('APPROVED') === 0) {
                  aksiHtml = `<span class="badge ok" style="padding:10px 14px;font-size:13.5px">✅ Disetujui Mama +${m.poin_bintang}⭐</span>`;
                }
                return `<div class="mission-card">
                  <div class="mission-ico">${esc(m.ikon_emoji || '⭐')}</div>
                  <div class="mission-body">
                    <div class="mission-title">${esc(m.judul)}</div>
                    <div class="row"><span class="badge gold">+${m.poin_bintang} Bintang</span><span class="badge muted">${esc(m.waktu_ideal || 'Harian')}</span></div>
                    ${lg && lg.stiker_pesan_ibu ? `<div style="font-size:12.5px;color:var(--primary-deep);font-weight:700;margin-top:4px">💌 "${esc(lg.stiker_pesan_ibu)}"</div>` : ''}
                  </div>
                  <div>${aksiHtml}</div>
                </div>`;
              }).join('')}
            </div>
          </div>`;

        ctx.el.querySelectorAll('[data-switch]').forEach(b => {
          b.onclick = () => { activeChildId = b.dataset.switch; Router.pergi('child-board', { child_id: activeChildId }); };
        });
        ctx.el.querySelector('#btnModeIbu').onclick = () => UI.mintaPin('Masuk Dashboard Ibu', () => Router.pergi('mama-dashboard'));
        ctx.el.querySelector('#btnBukaBelajar').onclick = () => Router.pergi(isTK ? 'child-worksheet' : 'child-quiz', { child_id: anak.id });

        ctx.el.querySelectorAll('[data-klaim]').forEach(btn => {
          btn.onclick = async () => {
            btn.disabled = true; btn.textContent = '⏳ Mengirim…';
            try {
              const r = await T('child.klaimMisi', { child_id: anak.id, item_id: btn.dataset.klaim }, {
                lengkap: true, sesudah: [['child.board', { child_id: anak.id }]]
              });
              UI.toast(r.message || 'Misi selesai!', 'ok');
              ctx.muatUlang();
            } catch (err) {
              UI.toast(err.message, 'warn');
              btn.disabled = false; btn.textContent = 'Aku Sudah Selesai!';
            }
          };
        });

        ctx.el.querySelectorAll('[data-hadiah]').forEach(btn => {
          btn.onclick = async () => {
            btn.disabled = true;
            try {
              const r = await T('child.tukarHadiah', { child_id: anak.id, item_id: btn.dataset.hadiah }, { lengkap: true });
              UI.toast(r.message || 'Hadiah diminta!', 'ok');
              ctx.muatUlang();
            } catch (err) { UI.toast(err.message, 'warn'); btn.disabled = false; }
          };
        });
      });
    }
  });

  /* ============================ 2. CALM WORKSHEET PAUD/TK (3-6 THN) ============================ */
  Router.daftar('child-worksheet', {
    shell: false,
    muat: () => [['belajar.bank', {}]],
    render(ctx) {
      const cid = ctx.q.child_id || activeChildId;
      return Q('belajar.bank', {}).then(bank => {
        if (ctx.basi()) return;
        const list = bank.worksheets || [];
        let idx = 0, benar = 0;
        const mulaiMs = Date.now();

        function drawStep() {
          const w = list[idx];
          if (!w) {
            const durasi = Math.max(30, Math.round((Date.now() - mulaiMs) / 1000));
            const skor = Math.round((benar / Math.max(1, list.length)) * 100);
            ctx.el.innerHTML = `<div class="child-shell"><div class="ws-canvas-box">
              <div style="font-size:64px">🌟</div>
              <h1>Hebat Sekali, Jagoan!</h1>
              <p>Kamu sudah menyelesaikan ${list.length} lembar aktivitas tanpa print dengan tenang!</p>
              <button class="btn coral kid" id="btnKirimWs">Kirim Bintang ke Mama ⭐</button>
            </div></div>`;
            ctx.el.querySelector('#btnKirimWs').onclick = async (e) => {
              e.target.disabled = true;
              const r = await T('belajar.selesai', { child_id: cid, jenis_aktivitas: 'WORKSHEET_TK', judul_aktivitas: 'Calm Worksheet TK', skor_nilai: skor, durasi_detik: durasi, bintang_reward: 3 }, { lengkap: true });
              UI.toast(r.message || 'Tersimpan!', 'ok');
              if (r.data && r.data.timer && r.data.timer.terkunci) Router.pergi('child-rest', { child_id: cid });
              else Router.pergi('child-board', { child_id: cid });
            };
            return;
          }
          const p = w.payload || {};
          const isTrace = w.tipe_interaksi === 'FINGER_TRACING';

          ctx.el.innerHTML = `<div class="child-shell">
            <div class="row-between" style="margin-bottom:14px">
              <button class="btn soft sm" onclick="Router.pergi('child-board',{child_id:'${esc(cid)}'})">← Kembali</button>
              <span class="badge sky">Aktivitas ${idx + 1} dari ${list.length}</span>
              <button class="btn soft sm" id="btnSuara">🔊 Dengarkan</button>
            </div>
            <div class="ws-canvas-box">
              <h2>${esc(w.judul_aktivitas)}</h2>
              <p style="font-size:16px;color:var(--ink-2)">${esc(w.instruksi_suara_teks)}</p>
              ${isTrace ? `
                <canvas id="traceCanvas" class="trace-canvas" width="420" height="260"></canvas>
                <div class="row" style="justify-content:center">
                  <button class="btn soft" id="btnHapusTrace">Ulangi Coretan</button>
                  <button class="btn primary kid" id="btnSelesaiTrace">Selesai Menebalkan ✓</button>
                </div>` : `
                <div style="font-size:44px;padding:18px;background:var(--surface);border-radius:20px">
                  ${p.soal ? esc(p.soal) : p.soal_teks ? esc(p.soal_teks) : p.gambar ? `${esc(p.gambar)} &nbsp; ${esc(p.kata || '')}` : (p.item ? String(p.item).repeat(p.jumlah || 3) : '⭐')}
                </div>
                <div class="ws-opt-grid">
                  ${(p.opsi || []).map((op, i) => `<button class="ws-opt-btn" data-op="${i}">${esc(op)}</button>`).join('')}
                </div>
                <div id="wsFeedback" style="min-height:28px;font-weight:800;font-size:16px"></div>`}
            </div>
          </div>`;

          ctx.el.querySelector('#btnSuara').onclick = () => bicaraLembut(w.instruksi_suara_teks);

          if (isTrace) {
            const cv = ctx.el.querySelector('#traceCanvas'), g = cv.getContext('2d');
            function resetTrace() {
              g.clearRect(0, 0, cv.width, cv.height);
              g.save();
              g.font = '800 180px Nunito, sans-serif';
              g.textAlign = 'center'; g.textBaseline = 'middle';
              g.strokeStyle = '#C6D8CE'; g.lineWidth = 5; g.setLineDash([10, 10]);
              g.strokeText(p.target || '1', cv.width / 2, cv.height / 2 + 10);
              g.restore();
            }
            resetTrace();
            let drawing = false;
            const pos = e => {
              const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e;
              return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) };
            };
            const start = e => { drawing = true; const pt = pos(e); g.beginPath(); g.moveTo(pt.x, pt.y); g.strokeStyle = p.warna || '#4E9488'; g.lineWidth = 14; g.lineCap = 'round'; g.setLineDash([]); };
            const move = e => { if (!drawing) return; e.preventDefault(); const pt = pos(e); g.lineTo(pt.x, pt.y); g.stroke(); };
            const stop = () => { drawing = false; };
            cv.addEventListener('mousedown', start); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', stop);
            cv.addEventListener('touchstart', start, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', stop);
            ctx.el.querySelector('#btnHapusTrace').onclick = resetTrace;
            ctx.el.querySelector('#btnSelesaiTrace').onclick = () => { benar++; idx++; drawStep(); };
          } else {
            ctx.el.querySelectorAll('[data-op]').forEach(b => {
              b.onclick = () => {
                const i = Number(b.dataset.op), fb = ctx.el.querySelector('#wsFeedback');
                if (i === Number(p.benar)) {
                  b.classList.add('correct');
                  fb.innerHTML = '<span style="color:var(--ok-ink)">🎉 Yeay, benar sekali! Lanjut ya…</span>';
                  benar++;
                  setTimeout(() => { idx++; drawStep(); }, 750);
                } else {
                  b.classList.add('nudge');
                  fb.innerHTML = '<span style="color:var(--warn-ink)">💛 Hampir benar, coba lihat pelan-pelan lagi yuk!</span>';
                }
              };
            });
          }
        }
        drawStep();
      });
    }
  });

  /* ============================ 3. KUIS 10 MENIT SD KURIKULUM MERDEKA (7-10 THN) ============================ */
  Router.daftar('child-quiz', {
    shell: false,
    muat: () => [['belajar.bank', {}]],
    render(ctx) {
      const cid = ctx.q.child_id || activeChildId;
      return Q('belajar.bank', {}).then(bank => {
        if (ctx.basi()) return;
        const sets = bank.kuis_sd || [];
        function renderDaftar() {
          ctx.el.innerHTML = `<div class="child-shell">
            <div class="row-between" style="margin-bottom:16px">
              <button class="btn soft sm" onclick="Router.pergi('child-board',{child_id:'${esc(cid)}'})">← Kembali ke Misi</button>
              <h2>📚 Pilih Kuis Kurikulum Merdeka</h2>
            </div>
            <div class="grid-2">
              ${sets.map(s => `<div class="clay-card interactive stack" style="cursor:pointer" data-set="${esc(s.id)}">
                <div class="row-between">
                  <span class="badge ${s.sumber === 'AI_COPILOT' ? 'gold' : 'sky'}">${s.sumber === 'AI_COPILOT' ? '✨ Misi AI Mama' : 'Kelas ' + s.kelas_sd + ' SD'} · ${esc(s.mapel)}</span>
                  <span class="badge ok">+${s.bintang_reward || 4} ⭐</span>
                </div>
                <h3>${esc(s.topik_bab)}</h3>
                <p style="font-size:13.5px;color:var(--ink-2)">${(s.soal || []).length} Soal + Tips Penjelasan Ramah Mama</p>
              </div>`).join('')}
            </div>
          </div>`;
          ctx.el.querySelectorAll('[data-set]').forEach(card => {
            card.onclick = () => mulaiKuis(sets.find(x => x.id === card.dataset.set));
          });
        }

        function mulaiKuis(set) {
          const soal = set.soal || [];
          let i = 0, benar = 0;
          const mulaiMs = Date.now();
          function drawSoal() {
            const q = soal[i];
            if (!q) {
              const skor = Math.round((benar / Math.max(1, soal.length)) * 100);
              const durasi = Math.max(30, Math.round((Date.now() - mulaiMs) / 1000));
              ctx.el.innerHTML = `<div class="child-shell"><div class="ws-canvas-box">
                <div style="font-size:62px">🏆</div>
                <h1>Skor Kamu: ${skor} / 100!</h1>
                <p>Kamu menjawab benar ${benar} dari ${soal.length} soal <b>${esc(set.topik_bab)}</b>.</p>
                <button class="btn coral kid" id="btnSimpanKuis">Simpan & Kirim Bintang ke Mama ⭐</button>
              </div></div>`;
              ctx.el.querySelector('#btnSimpanKuis').onclick = async e => {
                e.target.disabled = true;
                const r = await T('belajar.selesai', { child_id: cid, jenis_aktivitas: 'KUIS_SD', ref_aktivitas_id: set.id, judul_aktivitas: set.topik_bab, mapel: set.mapel, skor_nilai: skor, durasi_detik: durasi, bintang_reward: set.bintang_reward || 4 }, { lengkap: true });
                UI.toast(r.message || 'Hasil terkirim ke Mama!', 'ok');
                if (r.data && r.data.timer && r.data.timer.terkunci) Router.pergi('child-rest', { child_id: cid });
                else Router.pergi('child-board', { child_id: cid });
              };
              return;
            }
            ctx.el.innerHTML = `<div class="child-shell">
              <div class="row-between" style="margin-bottom:14px">
                <button class="btn soft sm" id="btnBackList">← Daftar Kuis</button>
                <span class="badge sky">${esc(set.mapel)} · Soal ${i + 1}/${soal.length}</span>
              </div>
              <div class="clay-card stack">
                <h2 style="font-size:19px;line-height:1.45">${esc(q.tanya)}</h2>
                <div class="stack" style="gap:10px">
                  ${(q.opsi || []).map((op, idx) => `<button class="quiz-opt" data-jwb="${idx}"><b>${['A', 'B', 'C', 'D'][idx]}.</b> ${esc(op)}</button>`).join('')}
                </div>
                <div id="boxTips" hidden class="tips-mama"></div>
                <div id="boxNext" hidden style="text-align:right"><button class="btn primary kid" id="btnNextSoal">Lanjut Soal Berikutnya ▸</button></div>
              </div>
            </div>`;
            ctx.el.querySelector('#btnBackList').onclick = renderDaftar;
            ctx.el.querySelectorAll('[data-jwb]').forEach(btn => {
              btn.onclick = () => {
                const j = Number(btn.dataset.jwb);
                ctx.el.querySelectorAll('[data-jwb]').forEach((b, bi) => {
                  b.disabled = true;
                  if (bi === Number(q.benar)) b.classList.add('benar');
                  else if (bi === j) b.classList.add('salah');
                });
                if (j === Number(q.benar)) benar++;
                const tips = ctx.el.querySelector('#boxTips');
                tips.hidden = false;
                tips.innerHTML = `<b>${j === Number(q.benar) ? '🌟 Tepat Sekali!' : '💛 Tidak apa-apa, yuk belajar bersama:'}</b><br><span><b>Tips Penjelasan untuk Mama:</b> ${esc(q.pembahasan_ramah_ortu || 'Ajak anak membaca kembali soal dengan tenang.')}</span>`;
                ctx.el.querySelector('#boxNext').hidden = false;
                ctx.el.querySelector('#btnNextSoal').onclick = () => { i++; drawSoal(); };
              };
            });
          }
          drawSoal();
        }
        renderDaftar();
      });
    }
  });

  /* ============================ 4. LAYAR ISTIRAHAT MATA IDAI ============================ */
  Router.daftar('child-rest', {
    shell: false,
    render(ctx) {
      const cid = ctx.q.child_id || activeChildId;
      ctx.el.innerHTML = `<div class="child-shell">
        <div class="rest-screen">
          <div class="stack" style="max-width:460px;justify-items:center">
            <div style="font-size:84px">🌙⭐</div>
            <span class="badge sky">Batas Layar Sehat IDAI Tercapai</span>
            <h1 style="font-size:26px">Waktunya Mata Istirahat, Jagoan!</h1>
            <p style="color:var(--ink-2)">Hebat sekali hari ini! Bintang-bintangnya sedang bobo dulu ya. Yuk lanjut main di dunia nyata, baca buku, atau peluk Mama nanti sore 💛</p>
            <div class="row" style="margin-top:12px">
              <button class="btn soft" id="btnPinTambah">🔒 Mama Buka +5 Menit (PIN)</button>
              <button class="btn primary" id="btnPinIbu">Masuk Dashboard Ibu</button>
            </div>
          </div>
        </div>
      </div>`;
      ctx.el.querySelector('#btnPinTambah').onclick = () => UI.mintaPin('Tambah +5 Menit Layar', async pin => {
        await T('belajar.unlockPin', { child_id: cid, pin });
        UI.toast('Tambahan +5 menit aktif!', 'ok');
        Router.pergi('child-board', { child_id: cid });
      });
      ctx.el.querySelector('#btnPinIbu').onclick = () => UI.mintaPin('Masuk Dashboard Ibu', () => Router.pergi('mama-dashboard'));
    }
  });
})();
