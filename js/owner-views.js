/**
 * owner-views.js — Panel Owner / Super Admin:
 * - Login Owner Darurat (proteksi lockout 5x)
 * - Overview KPI & Kuota Batch 200 Founding Moms + Garansi 14 Hari 1-Klik Refund
 * - Generator Batch Kode Lisensi & Ekspor CSV (Scalev / Lynk.id)
 * - Notifikasi WA Fonnte, Blast Ber-Batch & CRM Kontak (/gas-notifikasi-wa-crm)
 * - Setup Penyedia AI Multi-Provider (/setup-ai-api via AiSetup.pasang)
 * - Migrasi Database Antar-Spreadsheet (/gas-migrasi-database) & Rahasia Script Properties
 */
(function () {
  'use strict';

  Router.daftar('owner-login', {
    shell: false,
    render(ctx) {
      ctx.el.innerHTML = `<div class="auth-wrap">
        <div class="auth-card">
          <div style="text-align:center" class="stack">
            <div style="font-size:48px">🔐</div>
            <h2>Panel Owner Misi Mandiri</h2>
            <p style="font-size:13.5px;color:var(--ink-2)">Gunakan kredensial darurat dari log <code>setupAppEnvironment()</code>.</p>
          </div>
          <form id="formOwner" class="stack">
            <div class="field"><label>Username Owner</label><input class="input" id="owUser" required value="owner"></div>
            <div class="field"><label>Kata Sandi Darurat</label><input class="input" id="owPass" type="password" required placeholder="••••••••••••" value="${IS_DEMO() ? 'demo-owner' : ''}"></div>
            <button type="submit" class="btn primary full">Masuk Panel Owner</button>
          </form>
          <a href="#/masuk" style="text-align:center;font-size:13.5px;color:var(--ink-2)">← Kembali ke Login Keluarga</a>
        </div>
      </div>`;

      ctx.el.querySelector('#formOwner').onsubmit = async e => {
        e.preventDefault();
        const btn = e.target.querySelector('button'); btn.disabled = true;
        try {
          const res = await T('auth.loginOwner', {
            username: document.getElementById('owUser').value.trim(),
            password: document.getElementById('owPass').value
          }, { lengkap: true, sesudah: [['auth.boot', {}], ['admin.overview', {}]] });
          Sesi.simpan(res.data.token, res.data.me);
          if (res.sesudah && res.sesudah[0] && res.sesudah[0].ok) Sesi.terapkanBoot(res.sesudah[0].data);
          else Sesi.terapkanBoot(await API.panggil('auth.boot', {}));
          UI.toast('Masuk Panel Owner!', 'ok');
          Router.pergi('admin-overview');
        } catch (err) { UI.toast(err.message, 'bad'); btn.disabled = false; }
      };
    }
  });

  /* ============================ 1. OVERVIEW & KUOTA 200 FOUNDING MOMS ============================ */
  Router.daftar('admin-overview', {
    muat: () => [['admin.overview', {}]],
    render(ctx) {
      return Q('admin.overview', {}).then(d => {
        if (ctx.basi()) return;
        const k = d.kpi || {};
        const pctFounding = Math.min(100, Math.round(((k.aktif_berbayar || 0) / (k.kuota_founding_max || 200)) * 100));

        ctx.el.innerHTML = `
          <div class="topbar">
            <h1 class="topbar-title">Overview Bisnis & Kuota Founding</h1>
            <button class="btn soft sm" id="btnRefAdm">↻ Segarkan</button>
          </div>
          <section class="kpi-grid">
            <div class="kpi-card mint"><div class="kpi-icon">👨‍👩‍👧‍👦</div><div class="kpi-label">Keluarga Aktif</div><div class="kpi-val">${k.total_keluarga || 0}</div><div class="kpi-sub">Berbayar: ${k.aktif_berbayar || 0}</div></div>
            <div class="kpi-card peach"><div class="kpi-icon">🔥</div><div class="kpi-label">Batch 200 Founding</div><div class="kpi-val">${k.aktif_berbayar || 0} / ${k.kuota_founding_max || 200}</div><div class="kpi-sub">Sisa kuota: ${k.sisa_kuota_founding || 0} (${pctFounding}%)</div></div>
            <div class="kpi-card butter"><div class="kpi-icon">🛡️</div><div class="kpi-label">Masa Garansi 14 Hari</div><div class="kpi-val">${k.dalam_garansi_14hr || 0}</div><div class="kpi-sub">Siap refund 1-klik</div></div>
            <div class="kpi-card sky"><div class="kpi-icon">📲</div><div class="kpi-label">WA Terkirim</div><div class="kpi-val">${k.wa_terkirim || 0}</div><div class="kpi-sub">Antrean non-blocking</div></div>
          </section>

          <div class="clay-card stack" style="margin-bottom:18px">
            <h3>💳 Verifikasi Upgrade QRIS In-App (${(d.pending_upgrade || []).length})</h3>
            ${(d.pending_upgrade || []).length ? `<div class="tbl-wrap"><table class="tbl">
              <thead><tr><th>Pembeli</th><th>No. WA</th><th>Target Tier</th><th>Nominal</th><th>Aksi</th></tr></thead>
              <tbody>${d.pending_upgrade.map(o => `<tr>
                <td><b>${esc(o.nama_pembeli)}</b></td><td>${esc(o.no_wa)}</td>
                <td><span class="badge gold">${esc(o.tier_paket)}</span></td>
                <td>Rp${Number(o.nominal_bayar || 0).toLocaleString('id-ID')}</td>
                <td class="row"><button class="btn primary sm" data-vok="${esc(o.id)}">Setujui</button><button class="btn danger sm" data-vno="${esc(o.id)}">Tolak</button></td>
              </tr>`).join('')}</tbody>
            </table></div>` : `<p style="color:var(--ink-2);font-size:14px">Tidak ada permintaan upgrade QRIS yang menunggu verifikasi.</p>`}
          </div>

          <div class="clay-card stack">
            <h3>👩‍👧 Daftar Keluarga & Garansi 14 Hari</h3>
            <div class="tbl-wrap"><table class="tbl">
              <thead><tr><th>Nama Ibu</th><th>Email / WA</th><th>Paket</th><th>Status</th><th>Garansi 14 Hr</th></tr></thead>
              <tbody>${(d.keluarga || []).map(f => `<tr>
                <td><b>${esc(f.nama_ibu)}</b></td>
                <td>${esc(f.email)}<br><small style="color:var(--ink-2)">${esc(f.no_wa)}</small></td>
                <td><span class="badge sky">${esc(f.tier_paket)}</span></td>
                <td><span class="badge ${f.status_akun === 'ACTIVE' ? 'ok' : 'bad'}">${esc(f.status_akun)}</span></td>
                <td>${f.masih_garansi ? `<button class="btn danger sm" data-ref="${esc(f.id)}">Refund 14 Hr</button>` : `<span style="color:var(--ink-2);font-size:12.5px">Berakhir / N/A</span>`}</td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>`;

        ctx.el.querySelector('#btnRefAdm').onclick = () => Q('admin.overview', { _fresh: true }, { paksa: true }).then(() => ctx.muatUlang());
        ctx.el.querySelectorAll('[data-vok]').forEach(b => {
          b.onclick = async () => { await T('admin.verifUpgrade', { order_id: b.dataset.vok, aksi: 'APPROVE' }); UI.toast('Upgrade disetujui!', 'ok'); ctx.muatUlang(); };
        });
        ctx.el.querySelectorAll('[data-vno]').forEach(b => {
          b.onclick = async () => { await T('admin.verifUpgrade', { order_id: b.dataset.vno, aksi: 'REJECT' }); UI.toast('Upgrade ditolak.', 'warn'); ctx.muatUlang(); };
        });
        ctx.el.querySelectorAll('[data-ref]').forEach(b => {
          b.onclick = async () => {
            if (!window.confirm('Proses Refund Garansi 14 Hari & nonaktifkan akun keluarga ini?')) return;
            await T('admin.refundGaransi', { family_id: b.dataset.ref });
            UI.toast('Refund diproses & sesi dicabut.', 'ok');
            ctx.muatUlang();
          };
        });
      });
    }
  });

  /* ============================ 2. GENERATOR KODE LISENSI CSV ============================ */
  Router.daftar('admin-lisensi', {
    muat: () => [['admin.overview', {}]],
    render(ctx) {
      return Q('admin.overview', {}).then(d => {
        if (ctx.basi()) return;
        const pool = d.lisensi_pool || [];
        ctx.el.innerHTML = `
          <div class="topbar"><h1 class="topbar-title">Generator Kode Lisensi (Scalev / Lynk.id)</h1></div>
          <div class="clay-card stack" style="margin-bottom:18px">
            <form id="formGenLic" class="row">
              <select class="select" id="licTier" style="max-width:220px"><option value="CORE">CORE (Rp99.000)</option><option value="BUMP">BUMP (Rp134.000)</option><option value="VIP" selected>VIP (Rp149.000)</option></select>
              <input class="input" id="licJml" type="number" min="1" max="200" value="10" style="max-width:120px">
              <button type="submit" class="btn primary">🔑 Generate Batch Kode</button>
              <button type="button" class="btn soft" id="btnCsv">⬇ Ekspor CSV</button>
            </form>
          </div>
          <div class="clay-card stack">
            <h3>Pool Kode Lisensi Terbaru (${pool.length})</h3>
            <div class="tbl-wrap"><table class="tbl">
              <thead><tr><th>Kode Lisensi</th><th>Tier</th><th>Status</th><th>Pembeli</th></tr></thead>
              <tbody>${pool.map(l => `<tr>
                <td><code><b>${esc(l.kode_lisensi)}</b></code></td>
                <td><span class="badge gold">${esc(l.tier_paket)}</span></td>
                <td><span class="badge ${l.status_proses === 'UNUSED' ? 'ok' : 'muted'}">${esc(l.status_proses)}</span></td>
                <td>${esc(l.nama_pembeli || '-')}</td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>`;

        ctx.el.querySelector('#formGenLic').onsubmit = async e => {
          e.preventDefault();
          const r = await T('admin.genLisensi', { tier_paket: document.getElementById('licTier').value, jumlah: Number(document.getElementById('licJml').value) }, { lengkap: true });
          UI.toast(r.message || 'Kode dibuat!', 'ok');
          ctx.muatUlang();
        };
        ctx.el.querySelector('#btnCsv').onclick = () => {
          const csv = 'kode_lisensi,tier_paket,status\n' + pool.map(l => `${l.kode_lisensi},${l.tier_paket},${l.status_proses}`).join('\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'lisensi-misimandiri.csv'; a.click();
        };
      });
    }
  });

  /* ============================ 3. WA FONNTE & CRM KONTAK ============================ */
  Router.daftar('admin-crm', {
    muat: () => [['crm.list', {}], ['notif.matriks', {}]],
    render(ctx) {
      return Promise.all([Q('crm.list', {}), Q('notif.matriks', {})]).then(([crm, ntf]) => {
        if (ctx.basi()) return;
        ctx.el.innerHTML = `
          <div class="topbar">
            <h1 class="topbar-title">Notifikasi WA Fonnte & CRM Kontak</h1>
            <button class="btn primary sm" id="btnSyncCrm">↻ Sinkronkan CRM dari Keluarga</button>
          </div>
          <div class="grid-2">
            <div class="clay-card stack">
              <h3>📣 Blast WA Ber-Batch Aman (Anti-Banned)</h3>
              <form id="formBlast" class="stack">
                <div class="field"><label>Segmen Sasaran</label><select class="select" id="blSasaran"><option value="ALL">Semua Kontak (Hormat Opt-Out)</option><option value="TRIAL">Khusus TRIAL</option><option value="CORE">Khusus CORE</option><option value="VIP">Khusus VIP</option></select></div>
                <div class="field"><label>Pesan WA (gunakan {nama})</label><textarea class="textarea" id="blPesan" required placeholder="Halo Mama {nama}, ada kuis baru Kurikulum Merdeka minggu ini!"></textarea></div>
                <button type="submit" class="btn wa">📲 Kirim ke Antrean Batch WA</button>
              </form>
            </div>
            <div class="clay-card stack">
              <h3>⚙️ Status Kanal Notifikasi</h3>
              <div class="row"><span class="badge ${ntf.fonnte_terpasang ? 'ok' : 'warn'}">Fonnte: ${ntf.fonnte_terpasang ? esc(ntf.fonnte_samar) : 'Belum diisi di Menu Rahasia'}</span></div>
              <p style="font-size:13.5px;color:var(--ink-2)">Antrean WA berjalan non-blocking via pemicu 1 menit agar transaksi pengguna tetap instan 0ms.</p>
            </div>
          </div>
          <div class="clay-card stack">
            <h3>👥 Kontak CRM (${(crm.kontak || []).length})</h3>
            <div class="tbl-wrap"><table class="tbl">
              <thead><tr><th>Nama</th><th>No. WA</th><th>Segmen</th><th>Status WA</th><th>Opt-Out</th></tr></thead>
              <tbody>${(crm.kontak || []).map(k => `<tr>
                <td><b>${esc(k.Nama)}</b></td><td>${esc(k.NoWA)}</td>
                <td><span class="badge sky">${esc(k.Segmen)}</span></td>
                <td>${esc(k.StatusWA || 'Belum Dicek')}</td>
                <td><span class="badge ${k.OptOut === 'YA' ? 'bad' : 'ok'}">${esc(k.OptOut || 'TIDAK')}</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>`;

        ctx.el.querySelector('#btnSyncCrm').onclick = async () => {
          const r = await T('crm.sync', {}, { lengkap: true });
          UI.toast(r.message || 'CRM disinkronkan!', 'ok');
          ctx.muatUlang();
        };
        ctx.el.querySelector('#formBlast').onsubmit = async e => {
          e.preventDefault();
          try {
            const r = await T('notif.blast', { sasaran: document.getElementById('blSasaran').value, pesan: document.getElementById('blPesan').value.trim() }, { lengkap: true });
            UI.toast(r.message || 'Masuk antrean WA!', 'ok');
            document.getElementById('blPesan').value = '';
          } catch (err) { UI.toast(err.message, 'bad'); }
        };
      });
    }
  });

  /* ============================ 4. PENYEDIA AI MULTI-PROVIDER (/setup-ai-api) ============================ */
  Router.daftar('admin-ai', {
    render(ctx) {
      ctx.el.innerHTML = `<div class="topbar"><h1 class="topbar-title">Setup API AI Multi-Penyedia</h1></div><div id="panelAiSetup"></div>`;
      window.AiSetup.pasang(ctx.el.querySelector('#panelAiSetup'), {
        api: (aksi, data) => T(aksi, data, { lengkap: true }).catch(e => ({ success: false, message: e.message })),
        toast: (m, j) => UI.toast(m, j)
      });
    }
  });

  /* ============================ 5. MIGRASI DATABASE & RAHASIA SCRIPT PROPERTIES ============================ */
  Router.daftar('admin-migrasi', {
    muat: () => [['admin.statusRahasia', {}]],
    render(ctx) {
      return Q('admin.statusRahasia', {}).then(rah => {
        if (ctx.basi()) return;
        ctx.el.innerHTML = `
          <div class="topbar"><h1 class="topbar-title">Rahasia Script Properties & Migrasi Database</h1></div>
          <div class="grid-2">
            <div class="clay-card stack">
              <h3>🔐 Token & Rahasia Kritis (Allowlist)</h3>
              <p style="font-size:13.5px;color:var(--ink-2)">Disimpan terenkripsi di Script Properties, tidak pernah ditulis ke Google Sheets maupun frontend.</p>
              ${Object.keys(rah || {}).map(k => `<div class="field">
                <label>${esc(rah[k].label)} ${rah[k].ada ? `<span class="badge ok">${esc(rah[k].samar)}</span>` : '<span class="badge muted">Belum diisi</span>'}</label>
                <div class="row"><input class="input" type="password" id="rah-${esc(k)}" placeholder="Tempel nilai baru…" style="flex:1"><button class="btn primary sm" data-rah="${esc(k)}">Simpan</button></div>
              </div>`).join('')}
            </div>
            <div class="clay-card stack">
              <h3>🔄 Migrasi & Delta-Sync Spreadsheet Lama</h3>
              <p style="font-size:13.5px;color:var(--ink-2)">Impor idempoten berbasis nama header tanpa menyentuh spreadsheet versi lama. Wajib jalankan Dry-Run (Pindai) dulu.</p>
              <div class="field"><label>URL atau ID Spreadsheet Lama</label><input class="input" id="migId" placeholder="https://docs.google.com/spreadsheets/d/..."></div>
              <div class="row">
                <button class="btn soft" id="btnPindai">🔍 Pindai (Dry-Run)</button>
                <button class="btn coral" id="btnMigRun">⚡ Jalankan Migrasi</button>
              </div>
              <pre id="migOut" style="background:var(--surface);padding:12px;border-radius:12px;font-size:12.5px;overflow:auto" hidden></pre>
            </div>
          </div>`;

        ctx.el.querySelectorAll('[data-rah]').forEach(b => {
          b.onclick = async () => {
            const k = b.dataset.rah, v = document.getElementById('rah-' + k).value.trim();
            if (!v) return UI.toast('Isi nilainya dulu.', 'warn');
            const r = await T('admin.simpanRahasia', { kunci: k, nilai: v }, { lengkap: true });
            UI.toast(r.message || 'Tersimpan!', 'ok');
            ctx.muatUlang();
          };
        });
        const runMig = async (aksi) => {
          const sid = document.getElementById('migId').value.trim();
          if (!sid) return UI.toast('Masukkan ID/URL spreadsheet lama.', 'warn');
          try {
            const r = await T(aksi, { source_id: sid }, { lengkap: true });
            const out = ctx.el.querySelector('#migOut'); out.hidden = false;
            out.textContent = JSON.stringify(r.data, null, 2);
            UI.toast(r.message, 'ok');
          } catch (err) { UI.toast(err.message, 'bad'); }
        };
        ctx.el.querySelector('#btnPindai').onclick = () => runMig('migrasi.pindai');
        ctx.el.querySelector('#btnMigRun').onclick = () => { if (window.confirm('Jalankan migrasi data sekarang?')) runMig('migrasi.jalankan'); };
      });
    }
  });
})();
