/* =====================================================================
   ai-setup.js — Modul Setup API AI (skill: setup-ai-api)
   Komponen mandiri (tanpa pustaka): daftar penyedia AI berurutan prioritas, kunci API (disimpan
   di Script Properties lewat server), saklar aktif, uji koneksi, dan PILIH MODEL lewat dropdown.
   ===================================================================== */
(function (global) {
  'use strict';

  const GAYA = `
.ais{--ais-card:var(--card,#FFFFFF);--ais-sub:var(--subtle,#F3EDE2);--ais-ink:var(--ink,#3D352E);--ais-mut:var(--ink-2,#787066);--ais-line:var(--line,#EAE2D6);
 --ais-acc:var(--gold,#F6B94E);--ais-acc-soft:var(--butter,#FDEBC8);--ais-ok:var(--ok,#12823B);--ais-ok-ink:var(--ok-ink,#166534);--ais-ok-soft:var(--ok-soft,#DCFCE7);
 --ais-bad-ink:var(--bad-ink,#991B1B);--ais-bad-soft:var(--bad-soft,#FEE2E2);--ais-warn-ink:var(--warn-ink,#854D0E);--ais-warn-soft:var(--warn-soft,#FEF9C3);
 --ais-blue-ink:var(--sky-ink,#1B3B63);--ais-blue-soft:var(--sky,#D9E6F2);--ais-r:var(--r-card,20px);--ais-sh:var(--sh-clay,0 8px 20px rgba(61,53,46,.06));
 color:var(--ais-ink);font:inherit;display:grid;gap:14px}
.ais *{box-sizing:border-box;min-width:0}
.ais-info{display:flex;gap:12px;padding:14px 16px;border-radius:18px;background:var(--ais-blue-soft);color:var(--ais-blue-ink);font-size:13px;line-height:1.5}
.ais-info b{display:block;margin-bottom:2px}.ais-info p{margin:0}
.ais-card{background:var(--ais-card);border:1px solid var(--ais-line);border-radius:var(--ais-r);box-shadow:var(--ais-sh);padding:16px;display:grid;grid-template-columns:auto minmax(0,1fr) minmax(220px,280px);gap:14px;align-items:start}
.ais-card.mati{opacity:.72}
.ais-urut{display:grid;gap:6px}
.ais-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--ais-line);background:#fff;color:var(--ais-ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;text-decoration:none}
.ais-btn:hover{border-color:var(--ais-ink)}.ais-btn:disabled{opacity:.4;cursor:not-allowed}
.ais-btn.gelap{background:var(--primary,#4E9488);border-color:var(--primary,#4E9488);color:#fff}.ais-btn.bahaya{color:var(--ais-bad-ink);border-color:var(--ais-bad-soft);background:var(--ais-bad-soft)}
.ais-btn.ikon{width:38px;padding:0}.ais-btn.kecil{height:32px;padding:0 11px;font-size:12px}.ais-btn.ikon.kecil{width:32px}
.ais-baris{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ais-nama{font-size:16px;font-weight:800}
.ais-chip{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:var(--ais-sub);color:var(--ais-mut);white-space:nowrap}
.ais-chip.gelap{background:var(--ais-ink);color:#fff}.ais-chip.ok{background:var(--ais-ok-soft);color:var(--ais-ok-ink)}.ais-chip.bad{background:var(--ais-bad-soft);color:var(--ais-bad-ink)}.ais-chip.warn{background:var(--ais-warn-soft);color:var(--ais-warn-ink)}
.ais-model{margin-top:10px;display:grid;gap:6px}
.ais-label{font-size:12px;font-weight:700;color:var(--ais-mut)}
.ais-pilih{display:flex;gap:8px;align-items:center}
.ais-select,.ais-input{width:100%;height:42px;border-radius:14px;border:1px solid var(--ais-line);background:#fff;color:var(--ais-ink);font:inherit;font-size:13.5px;padding:0 12px;outline:none}
.ais-select{appearance:none;padding-right:34px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23787066' stroke-width='1.8' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px}
.ais-input.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px}
.ais-ket{font-size:12px;color:var(--ais-mut);line-height:1.45}.ais-ket.ok{color:var(--ais-ok-ink)}.ais-ket.bad{color:var(--ais-bad-ink)}
.ais-stat{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:12px;color:var(--ais-mut)}.ais-stat b{color:var(--ais-ink)}
.ais-err{font-size:12px;color:var(--ais-bad-ink);margin-top:4px;overflow-wrap:anywhere}
.ais-sisi{display:grid;gap:8px}
.ais-tautan{font-size:12px;color:var(--ais-blue-ink);text-decoration:none;font-weight:700}.ais-tautan:hover{text-decoration:underline}
.ais-switch{position:relative;display:inline-block;width:46px;height:26px;flex-shrink:0}.ais-switch input{opacity:0;width:0;height:0}
.ais-switch span{position:absolute;inset:0;background:#E8E6DF;border-radius:99px;transition:.2s;cursor:pointer}
.ais-switch span:before{content:'';position:absolute;width:20px;height:20px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.ais-switch input:checked+span{background:var(--ais-ok)}.ais-switch input:checked+span:before{transform:translateX(20px)}
.ais-grow{flex:1}.ais-kaki{display:flex;justify-content:flex-end}
.ais-form{display:grid;gap:12px}.ais-field{display:grid;gap:6px}
@media (max-width:820px){.ais-card{grid-template-columns:auto minmax(0,1fr)}.ais-sisi{grid-column:1/-1}}
@media (max-width:480px){.ais-card{grid-template-columns:minmax(0,1fr)}.ais-urut{display:flex;order:-1}}
`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IKON = { naik: '↑', turun: '↓', uji: '⚡', ubah: '✎', hapus: '🗑', tambah: '+', muat: '↻', tautan: '↗', info: 'ℹ' };
  const jam = iso => { try { return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };

  function pasangCss() {
    if (document.getElementById('ais-css')) return;
    const s = document.createElement('style'); s.id = 'ais-css'; s.textContent = GAYA; document.head.appendChild(s);
  }

  function pasang(el, opsi) {
    pasangCss();
    const o = Object.assign({
      toast: (m) => window.UI && UI.toast(m),
      konfirmasi: (html) => Promise.resolve(window.confirm(html.replace(/<[^>]+>/g, ''))),
      panel: ({ judul, isi, kaki }) => window.UI.modal({ judul, isi, kaki }),
      ikon: n => IKON[n] || '',
      saatBerubah: () => {}
    }, opsi || {});
    if (!o.api) throw new Error('AiSetup: opsi.api wajib diisi.');
    if (!o.simpanKunci) o.simpanKunci = (id, nilai) => o.api('ai.kunci', { id, nilai });
    const hasil = (r, okPesan) => { o.toast(r && r.success ? (r.message || okPesan || 'Tersimpan.') : ((r && r.message) || 'Gagal.'), r && r.success ? 'ok' : 'bad'); return !!(r && r.success); };
    const sibuk = async (btn, fn) => { const h = btn.innerHTML; btn.disabled = true; btn.innerHTML = '…'; try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = h; } };
    let list = [], kat = { preset: {}, urutan: [], kebutuhan: 'teks' }; const MODEL = {}, CARI = {};
    el.classList.add('ais');

    async function muat() {
      el.innerHTML = '<div class="skel"></div>';
      const [a, b] = await Promise.all([o.api('ai.list', {}, { fresh: true }), o.api('ai.katalog', {})]);
      if (!a.success) { el.innerHTML = `<div class="ais-err">${esc(a.message)}</div>`; return; }
      list = a.data || []; if (b.success) kat = b.data;
      gambar();
      list.forEach(p => { if (!MODEL[p.id] && (p.punyaKunci || p.preset === 'openrouter')) muatModel(p, false); });
    }
    const p_ = id => list.find(x => x.id === id);
    const rek = p => ((kat.preset[p.preset] || {}).model || []);
    const tanda = x => (x.gratis ? ' · gratis' : '') + (x.usang ? ' · usang' : '');
    const label = x => x.id + (x.ket ? ' — ' + x.ket : x.nama ? ' — ' + x.nama : '') + tanda(x);
    const opt = (x, cur) => `<option value="${esc(x.id)}" ${x.id === cur ? 'selected' : ''}>${esc(label(x))}</option>`;

    function opsiModel(p) {
      const m = MODEL[p.id] || {}, r = rek(p), ids = new Set(r.map(x => x.id));
      const q = (CARI[p.id] || '').toLowerCase(), cocok = x => !q || (x.id + ' ' + (x.nama || '')).toLowerCase().indexOf(q) > -1 || x.id === p.model;
      const semua = (m.langsung || []).filter(x => !ids.has(x.id)).filter(cocok);
      let h = '';
      if (!r.concat(m.langsung || []).some(x => x.id === p.model)) h += `<optgroup label="Dipakai sekarang"><option value="${esc(p.model)}" selected>${esc(p.model)}</option></optgroup>`;
      if (r.length) h += `<optgroup label="Rekomendasi">${r.map(x => opt(x, p.model)).join('')}</optgroup>`;
      if (semua.length) h += `<optgroup label="Semua model ${esc(p.penyedia)} · ${semua.length}">${semua.map(x => opt(x, p.model)).join('')}</optgroup>`;
      return h + '<optgroup label="Lainnya"><option value="__lain__">✎ Ketik ID model lain…</option></optgroup>';
    }
    function ketModel(p) {
      const m = MODEL[p.id] || {};
      if (m.status) return `<span class="${m.status.k}">${esc(m.status.t)}</span>`;
      if (m.memuat) return 'Memuat daftar model…';
      if (m.galat) return `<span class="bad">${esc(m.galat)}</span> · menampilkan rekomendasi.`;
      if (m.langsung) return `${m.langsung.length} model · diperbarui ${esc(jam(m.diambil))}.`;
      return 'Pilih model dari dropdown atau klik ↻ untuk mengambil daftar langsung.';
    }
    function kartu(p, i) {
      const m = MODEL[p.id] || {};
      return `<div class="ais-card ${p.aktif ? '' : 'mati'}" data-kartu="${esc(p.id)}">
        <div class="ais-urut"><button class="ais-btn ikon kecil" data-naik="${i}" ${i === 0 ? 'disabled' : ''}>${o.ikon('naik')}</button><button class="ais-btn ikon kecil" data-turun="${i}" ${i === list.length - 1 ? 'disabled' : ''}>${o.ikon('turun')}</button></div>
        <div>
          <div class="ais-baris"><span class="ais-chip gelap">#${i + 1}</span><span class="ais-nama">${esc(p.penyedia)}</span>${p.dingin ? '<span class="ais-chip warn">jeda kuota</span>' : ''}${p.punyaKunci ? '<span class="ais-chip ok">kunci tersimpan</span>' : '<span class="ais-chip bad">kunci belum diisi</span>'}</div>
          <div class="ais-model"><label class="ais-label">Model AI</label>
            ${(m.langsung || []).length > 25 ? `<input class="ais-input" data-cari="${esc(p.id)}" placeholder="Cari model…" value="${esc(CARI[p.id] || '')}" style="height:36px">` : ''}
            <div class="ais-pilih"><select class="ais-select" data-model="${esc(p.id)}">${opsiModel(p)}</select><button class="ais-btn ikon" data-muat="${esc(p.id)}" title="Muat ulang daftar model">${o.ikon('muat')}</button></div>
            <div class="ais-baris" data-lain="${esc(p.id)}" hidden><input class="ais-input mono ais-grow" placeholder="ID model persis…" style="height:38px"><button class="ais-btn kecil gelap" data-pakai="${esc(p.id)}">Pakai</button></div>
            <div class="ais-ket" data-ket="${esc(p.id)}">${ketModel(p)}</div></div>
          <div class="ais-stat"><span>Hari ini: <b>${p.hariIni || 0}</b></span><span>Berhasil: ${p.berhasil || 0}</span><span>Gagal: ${p.gagal || 0}</span><span>Rata-rata: ${p.rataMs ? (p.rataMs / 1000).toFixed(1) + ' dtk' : '-'}</span></div>
        </div>
        <div class="ais-sisi">
          <div class="ais-baris" style="flex-wrap:nowrap"><input class="ais-input" type="password" data-kunci="${esc(p.id)}" placeholder="${p.punyaKunci ? esc(p.kunci) + ' (ganti)' : 'Tempel kunci API'}" autocomplete="off" style="height:40px"><button class="ais-btn kecil gelap" data-simpankunci="${esc(p.id)}">Simpan</button></div>
          ${p.kunciUrl ? `<a class="ais-tautan" href="${esc(p.kunciUrl)}" target="_blank" rel="noopener">Dapatkan kunci API ${esc(p.penyedia)} ↗</a>` : ''}
          <div class="ais-baris"><span class="ais-ket ais-grow">Aktif</span><label class="ais-switch"><input type="checkbox" data-aktif="${esc(p.id)}" ${p.aktif ? 'checked' : ''}><span></span></label><button class="ais-btn kecil" data-uji="${esc(p.id)}">${o.ikon('uji')} Uji</button></div>
        </div></div>`;
    }
    function gambar() {
      el.innerHTML = `<div class="ais-info"><span>ℹ</span><div><b>Failover Otomatis AI Co-Pilot Ulangan SD</b><p>Sistem mencoba penyedia aktif sesuai urutan prioritas. Jika 429/limit habis, otomatis pindah ke penyedia berikutnya. Kunci disimpan terenkripsi di Script Properties.</p></div></div>
        <div style="display:grid;gap:12px">${list.map(kartu).join('')}</div>`;
    }
    function gambarKartu(id) {
      const i = list.findIndex(x => x.id === id), lama = el.querySelector(`[data-kartu="${CSS.escape(id)}"]`);
      if (i < 0 || !lama) return;
      const t = document.createElement('div'); t.innerHTML = kartu(list[i], i); lama.replaceWith(t.firstElementChild);
    }
    function setKet(id, t, k) { (MODEL[id] = MODEL[id] || {}).status = t ? { t, k: k || '' } : null; const e = el.querySelector(`[data-ket="${CSS.escape(id)}"]`); if (e) e.innerHTML = ketModel(p_(id)); }

    async function muatModel(p, segar) {
      MODEL[p.id] = Object.assign(MODEL[p.id] || {}, { memuat: true, status: null }); gambarKartu(p.id);
      const r = await o.api('ai.model', { id: p.id, muat: true, segar: !!segar });
      const m = MODEL[p.id]; m.memuat = false;
      if (r.success) { m.langsung = r.data.langsung || m.langsung || null; m.diambil = r.data.diambil || m.diambil; m.galat = r.data.galat || ''; }
      else m.galat = r.message;
      gambarKartu(p.id);
    }
    async function gantiModel(p, model) {
      setKet(p.id, 'Menyimpan ' + model + '…');
      const r = await o.api('ai.simpan', { id: p.id, hanyaModel: true, model });
      if (!r.success) { setKet(p.id, ''); o.toast(r.message || 'Gagal.', 'bad'); return; }
      p.model = model; gambarKartu(p.id);
      if (!p.punyaKunci) { setKet(p.id, 'Tersimpan. Isi kunci API lalu klik Uji.', 'ok'); return; }
      const u = await o.api('ai.uji', { id: p.id });
      setKet(p.id, (u.success ? '✓ ' : '✗ ') + u.message, u.success ? 'ok' : 'bad');
    }

    el.onclick = async e => {
      const n = e.target.closest('[data-naik]'), t = e.target.closest('[data-turun]');
      if (n || t) {
        const i = +(n || t).dataset[n ? 'naik' : 'turun'], j = n ? i - 1 : i + 1;
        [list[i], list[j]] = [list[j], list[i]]; gambar();
        hasil(await o.api('ai.simpan', { urutanIds: list.map(x => x.id) })); return;
      }
      const sk = e.target.closest('[data-simpankunci]');
      if (sk) {
        const id = sk.dataset.simpankunci, inp = el.querySelector(`[data-kunci="${CSS.escape(id)}"]`), v = inp.value.trim();
        if (!v) { o.toast('Tempel kunci API dulu.', 'warn'); inp.focus(); return; }
        const r = await sibuk(sk, () => o.simpanKunci(id, v)); inp.value = '';
        if (hasil(r)) { const p = p_(id); p.punyaKunci = true; p.kunci = (r.data && r.data.samar) || '••••'; gambarKartu(id); muatModel(p, true); }
        return;
      }
      const mu = e.target.closest('[data-muat]');
      if (mu) { muatModel(p_(mu.dataset.muat), true); return; }
      const pk = e.target.closest('[data-pakai]');
      if (pk) { const id = pk.dataset.pakai, v = el.querySelector(`[data-lain="${CSS.escape(id)}"] input`).value.trim(); if (v) gantiModel(p_(id), v); return; }
      const u = e.target.closest('[data-uji]');
      if (u) { const id = u.dataset.uji, r = await sibuk(u, () => o.api('ai.uji', { id })); setKet(id, (r.success ? '✓ ' : '✗ ') + r.message, r.success ? 'ok' : 'bad'); hasil(r); }
    };
    el.onchange = async e => {
      const s = e.target.closest('[data-model]');
      if (s) {
        const p = p_(s.dataset.model), v = s.value;
        if (v === '__lain__') { s.value = p.model; const row = el.querySelector(`[data-lain="${CSS.escape(p.id)}"]`); row.hidden = false; row.querySelector('input').focus(); return; }
        if (v !== p.model) gantiModel(p, v); return;
      }
      const a = e.target.closest('[data-aktif]');
      if (a) {
        const p = p_(a.dataset.aktif);
        const r = await o.api('ai.simpan', { id: p.id, penyedia: p.penyedia, model: p.model, endpoint: p.endpoint, jenis: p.jenis, batas: p.batas, aktif: a.checked });
        if (hasil(r)) { p.aktif = a.checked; gambarKartu(p.id); } else a.checked = !a.checked;
      }
    };
    muat();
    return { muatUlang: muat };
  }

  global.AiSetup = { pasang, versi: '1.0.0' };
})(window);
