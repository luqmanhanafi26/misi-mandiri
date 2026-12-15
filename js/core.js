/**
 * core.js — Mesin Kecepatan Frontend gas-scale-turbo2 + Router Instan + Komponen UI Claymorphism
 * - API client: POST text/plain tanpa preflight CORS, retry otomatis baca & SERVER_BUSY, _sesudah
 * - Data layer: SWR 30 dtk, in-flight dedupe, epoch tulis, batcher per tik (≤10), prefetch niat & peran, sessionStorage
 * - Sesi: F5 zero-wait boot dari sessionStorage + revalidasi diam-diam
 * - Router: skeleton hanya bila > 90 ms, seq guard, segarkanDiam tanpa kedip
 */
(function (global) {
  'use strict';

  const CFG = global.CONFIG || {};
  const IS_DEMO = () => !CFG.GAS_API_URL || CFG.GAS_API_URL.indexOf('script.google.com') < 0;

  function debounce(fn, ms) {
    let t;
    return function () { const a = arguments, s = this; clearTimeout(t); t = setTimeout(() => fn.apply(s, a), ms); };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function hashData(d) { const s = JSON.stringify(d); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  function jeda(ms) { return new Promise(ok => setTimeout(ok, ms)); }

  const BACA = {};
  'auth.ping auth.cekLisensi auth.boot child.board belajar.bank mama.dashboard admin.overview admin.statusRahasia ai.list ai.katalog ai.model notif.matriks crm.list migrasi.pindai'
    .split(/\s+/).forEach(a => { if (a) BACA[a] = 1; });

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  /* ============================ PROGRESS BAR ============================ */
  const Muat = {
    n: 0,
    mulai() { this.n++; const e = document.getElementById('topProgress'); if (e) e.hidden = false; },
    selesai() { this.n = Math.max(0, this.n - 1); const e = document.getElementById('topProgress'); if (e && !this.n) e.hidden = true; }
  };

  /* ============================ KLIEN API (gas-scale-turbo2 §4.1) ============================ */
  const API = {
    token: '', lastMs: 0, versiServer: '',
    panggil(action, payload, o) {
      o = o || {};
      const req = { action, token: this.token, payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();

      const pr = IS_DEMO()
        ? jeda(30).then(() => global.DEMO.handle(action, req.payload, this.token))
        : this._kirim(req, o, 0);

      return pr.then(res => {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { this.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) this.lastMs = res.ms;
        if (res.v) this.versiServer = res.v;
        if (res.nq > 0 && !IS_DEMO()) kurasNotif();
        if (!res.ok) {
          const er = res.error || { code: 'ERROR', message: res.message };
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login' && action !== 'auth.loginOwner') Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, err => {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim(req, o, coba) {
      const ctrl = global.AbortController ? new AbortController() : null;
      const batas = setTimeout(() => { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      const bolehUlang = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // WAJIB text/plain (tanpa preflight CORS)
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      }).then(r => { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(t => { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec & akses Anyone.'); } })
        .then(res => {
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
            return jeda(700 * (coba + 1)).then(() => this._kirim(req, o, coba + 1));
          }
          return res;
        }, err => {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(() => this._kirim(req, o, coba + 1));
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server.');
        });
    },
    hangatkan(lingkup) {
      if (IS_DEMO()) return;
      try {
        const k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(CFG.GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(() => {});
      } catch (e) { }
    }
  };
  const kurasNotif = debounce(() => { API.panggil('notif.kuras', {}, { diam: true }).catch(() => {}); }, 600);

  /* ============================ LAPISAN DATA SWR + BATCH + PREFETCH ============================ */
  const Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci(a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil(a, p, o) {
      o = o || {};
      const k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan(a, p, k, latar) {
      const ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      const pr = this._antre(a, p, latar).then(d => {
        delete this.inflight[k];
        if (ep !== this.epoch && latar) return d;
        const lama = this.c[k], h = hashData(d);
        this.c[k] = { d, t: Date.now(), h };
        this.simpanSesi();
        if (latar && lama && lama.h !== h && this.dipakai[k]) Router.segarkanDiam();
        return d;
      }, er => { delete this.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr;
      return pr;
    },
    _antre(a, p, diam) {
      return new Promise((ok, gagal) => {
        if (!this.antre) { this.antre = []; setTimeout(() => this._kirimAntre(), 0); }
        this.antre.push({ a, p, ok, gagal, diam });
      });
    },
    _kirimAntre() {
      const q = this.antre; this.antre = null;
      while (q && q.length) {
        const paket = q.splice(0, 10);
        if (paket.length === 1) {
          const j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }
        API.panggil('batch', { calls: paket.map(j => ({ action: j.a, payload: j.p })) }, { diam: paket.every(j => j.diam) })
          .then(hasil => {
            paket.forEach((j, i) => {
              const r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else {
                if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message);
                j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
              }
            });
          }, er => { paket.forEach(j => j.gagal(er)); });
      }
    },
    setelahTulis(minta, hasil) {
      this.epoch++;
      Object.keys(this.c).forEach(k => { this.c[k].basi = true; this.c[k].tulis = true; });
      (hasil || []).forEach((r, i) => {
        const q = minta && minta[i];
        if (r && r.ok && q) this.c[this.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
      });
    },
    hapusSemua() {
      this.c = {}; this.inflight = {}; this.epoch++;
      try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { }
    },
    prefetch(daftar, segera) {
      const f = () => daftar.forEach(x => {
        const k = this.kunci(x[0], x[1]);
        if (!this.c[k] && !this.inflight[k]) this._jaringan(x[0], x[1] || {}, k, true);
      });
      if (segera) f();
      else if (global.requestIdleCallback) requestIdleCallback(f, { timeout: 2200 });
      else setTimeout(f, 800);
    },
    simpanSesi: debounce(() => {
      try {
        const o = {};
        Object.keys(Data.c).sort((a, b) => Data.c[b].t - Data.c[a].t).slice(0, 30).forEach(k => { o[k] = Data.c[k]; });
        sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
      } catch (e) { }
    }, 1000),
    pulihkanSesi() {
      try {
        const o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}');
        Object.keys(o).forEach(k => { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) { }
    }
  };

  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  /* ============================ SESI & F5 ZERO-WAIT BOOT ============================ */
  const Sesi = {
    uid: 'guest', me: null, boot: null,
    simpan(token, me) {
      API.token = token; this.me = me; this.uid = (me && me.id) || 'guest';
      try { sessionStorage.setItem('mm_sesi', JSON.stringify({ token, me })); } catch (e) { }
    },
    simpanToken(token) {
      try {
        const raw = JSON.parse(sessionStorage.getItem('mm_sesi') || '{}');
        raw.token = token; sessionStorage.setItem('mm_sesi', JSON.stringify(raw));
      } catch (e) { }
    },
    terapkanBoot(b) {
      this.boot = b;
      if (b && b.me) { this.me = b.me; this.uid = b.me.id; }
      try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { }
    },
    bootTersimpan() {
      try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; }
    },
    pulihkan() {
      try {
        const raw = JSON.parse(sessionStorage.getItem('mm_sesi') || 'null');
        if (raw && raw.token && raw.me) { API.token = raw.token; this.me = raw.me; this.uid = raw.me.id; return true; }
      } catch (e) { }
      return false;
    },
    hapus() {
      Data.hapusSemua();
      try { sessionStorage.removeItem('mm_sesi'); sessionStorage.removeItem('boot_' + this.uid); } catch (e) { }
      API.token = ''; this.me = null; this.boot = null; this.uid = 'guest';
    },
    berakhir(msg) {
      this.hapus();
      UI.toast(msg || 'Sesi berakhir. Silakan masuk kembali.', 'warn');
      location.hash = '#/masuk';
    }
  };

  /* ============================ ROUTER INSTAN (90ms SKELETON & SEQ GUARD) ============================ */
  const Halaman = {};
  const Router = {
    seq: 0, aktif: '', qAktif: {},
    daftar(id, def) { Halaman[id] = def; },
    pergi(id, q) {
      const qs = q ? '?' + new URLSearchParams(q).toString() : '';
      location.hash = '#/' + id + qs;
    },
    parseHash() {
      const raw = (location.hash || '').replace(/^#\/?/, '');
      const [path, qs] = raw.split('?');
      const q = {};
      if (qs) new URLSearchParams(qs).forEach((v, k) => { q[k] = v; });
      return { id: path || '', q };
    },
    tampilkan(opts) {
      opts = opts || {};
      let { id, q } = this.parseHash();
      if (!Sesi.me && id !== 'masuk' && id !== 'onboarding' && id !== 'owner-login') {
        id = (new URLSearchParams(location.search).get('kode')) ? 'onboarding' : 'masuk';
      }
      if (Sesi.me && (!id || id === 'masuk' || id === 'onboarding' || id === 'owner-login')) {
        id = Sesi.me.role === 'OWNER' ? 'admin-overview' : 'mama-dashboard';
      }
      const def = Halaman[id] || Halaman['masuk'];
      this.aktif = id; this.qAktif = q;
      const mySeq = ++this.seq;
      Data.dipakai = {};

      const app = document.getElementById('app');
      const butuhShell = def.shell !== false && Sesi.me;
      let target = app;

      if (butuhShell) {
        if (!document.getElementById('mainCanvas')) Shell.gambar();
        Shell.tandaiAktif(id);
        target = document.getElementById('mainCanvas');
      } else {
        app.innerHTML = '';
        target = app;
      }

      // Skeleton hanya bila render > 90ms (gas-scale-turbo2 §4.5)
      let skelTimer = null;
      if (!opts.diam) {
        if (opts.redup) target.classList.add('dim');
        else skelTimer = setTimeout(() => {
          if (mySeq === this.seq) target.innerHTML = '<div class="stack"><div class="skel" style="height:120px"></div><div class="kpi-grid"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div>';
        }, 90);
      }

      const wrap = document.createElement('div');
      const ctx = {
        el: wrap, q, basi: () => mySeq !== this.seq,
        muatUlang: () => this.tampilkan({ redup: true })
      };

      Promise.resolve(def.render(ctx)).then(() => {
        clearTimeout(skelTimer);
        if (ctx.basi()) return;
        const y = window.scrollY;
        target.classList.remove('dim');
        target.innerHTML = '';
        target.appendChild(wrap);
        if (opts.diam) window.scrollTo(0, y);
        else window.scrollTo(0, 0);
      }).catch(err => {
        clearTimeout(skelTimer);
        if (ctx.basi()) return;
        target.classList.remove('dim');
        target.innerHTML = `<div class="clay-card stack"><h3>Oops, gagal memuat halaman</h3><p style="color:var(--ink-2)">${esc(err.message || err)}</p><button class="btn primary" onclick="Router.tampilkan()">Coba Lagi</button></div>`;
      });
    },
    segarkanDiam: debounce(() => Router.tampilkan({ diam: true }), 120)
  };

  /* ============================ SHELL (SIDEBAR SAGE & BOTTOM NAV) ============================ */
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; const b = document.getElementById('btnInstallPwa'); if (b) b.hidden = false; });

  const IKON_SVG = {
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
    spark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.5l-1.9-5.9L4 10.7l6.1-1.9z"/></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    key: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M14 9l2 2"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
  };

  const Shell = {
    gambar() {
      const b = Sesi.boot || { me: Sesi.me, menu: [] };
      const me = b.me || { nama: 'Mama', role: 'IBU', tier: 'CORE' };
      const menu = b.menu || [];
      const badgePin = (b.badge && b.badge.pendingPin) || 0;
      const isOwner = me.role === 'OWNER';

      document.getElementById('app').innerHTML = `
        <div class="shell">
          <aside class="sidebar">
            <div class="side-profile">
              <div class="avatar-clay">${isOwner ? '👑' : '👩🏻'}</div>
              <div class="side-hello">Halo, ${esc(isOwner ? 'Owner' : 'Mama ' + me.nama)}!</div>
              <span class="side-tier">${esc(isOwner ? 'Super Admin' : 'Paket ' + me.tier)}${IS_DEMO() ? ' · Demo' : ''}</span>
            </div>
            <nav class="nav-list" id="sideNav">
              ${menu.map(m => `
                <a class="nav-item" href="#/${m.id}" data-nav="${m.id}">
                  ${IKON_SVG[m.ikon] || IKON_SVG.star}
                  <span>${esc(m.label)}</span>
                  ${m.id === 'mama-dashboard' && badgePin ? `<span class="nav-badge">${badgePin}</span>` : ''}
                </a>`).join('')}
            </nav>
            ${!isOwner && me.tier !== 'VIP' ? `
              <div class="upgrade-box">
                <div class="upgrade-crown">👑</div>
                <b>Upgrade VIP Smart Mom</b>
                <small>Buka AI Co-Pilot Soal SD 10 detik + Rekap WA Sore Otomatis!</small>
                <button class="btn coral sm full" onclick="UI.bukaUpgradeModal()">Upgrade Rp49rb</button>
              </div>` : ''}
            <div class="stack" style="margin-top:${!isOwner && me.tier !== 'VIP' ? '8px' : 'auto'}">
              <button id="btnInstallPwa" class="btn soft sm full" ${installPrompt ? '' : 'hidden'} onclick="UI.pasangPwa()">📲 Pasang ke Layar HP</button>
              <button class="btn soft sm full" onclick="Sesi.hapus(); location.hash='#/masuk';">Keluar</button>
            </div>
          </aside>
          <main class="main-wrap" id="mainCanvas"></main>
        </div>
        <nav class="bottom-nav" id="bottomNav">
          ${menu.slice(0, 4).map(m => `
            <a href="#/${m.id}" data-nav="${m.id}">
              ${IKON_SVG[m.ikon] || IKON_SVG.star}
              <span>${esc(m.label.split(' ')[0])}</span>
            </a>`).join('')}
        </nav>`;
    },
    tandaiAktif(id) {
      document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('active', el.getAttribute('data-nav') === id));
    }
  };

  /* ============================ KOMPONEN UI, CHARTS & PIN PAD ============================ */
  const UI = {
    toast(pesan, jenis) {
      const root = document.getElementById('toastRoot');
      const d = document.createElement('div');
      d.className = 'toast ' + (jenis || '');
      d.textContent = pesan;
      root.appendChild(d);
      setTimeout(() => d.remove(), 3200);
    },
    modal({ judul, isi, kaki }) {
      const root = document.getElementById('modalRoot');
      const bg = document.createElement('div');
      bg.className = 'modal-bg';
      bg.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true">
        <div class="row-between"><h3>${esc(judul)}</h3><button class="btn soft sm" data-tutup>✕</button></div>
        <div>${isi}</div>
        ${kaki ? `<div class="row" style="justify-content:flex-end">${kaki}</div>` : ''}
      </div>`;
      root.appendChild(bg);
      const tutup = () => bg.remove();
      bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-tutup]')) tutup(); });
      return { el: bg, tutup };
    },
    mintaPin(judul, onValid) {
      const m = this.modal({
        judul: judul || 'Masukkan PIN 4 Digit Ibu',
        isi: `<div class="field"><label>PIN Keamanan Ibu</label><input id="inpPinModal" class="input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autofocus><div id="errPinModal" class="err-inline"></div><small style="color:var(--ink-2)">${IS_DEMO() ? 'PIN Demo bawaan: <b>1234</b>' : 'Masukkan 4 angka PIN yang dibuat saat aktivasi.'}</small></div>`,
        kaki: `<button class="btn soft" data-tutup>Batal</button><button class="btn primary" id="btnCekPin">Verifikasi PIN</button>`
      });
      const cek = async () => {
        const pin = document.getElementById('inpPinModal').value.trim();
        if (!/^\d{4}$/.test(pin)) { document.getElementById('errPinModal').textContent = 'PIN harus 4 angka.'; return; }
        try {
          await T('auth.verifikasiPin', { pin });
          m.tutup();
          onValid(pin);
        } catch (err) {
          document.getElementById('errPinModal').textContent = err.message;
        }
      };
      m.el.querySelector('#btnCekPin').onclick = cek;
      m.el.querySelector('#inpPinModal').addEventListener('keydown', e => { if (e.key === 'Enter') cek(); });
    },
    bukaUpgradeModal() {
      const m = this.modal({
        judul: 'Upgrade Paket Keluarga Misi Mandiri',
        isi: `<div class="stack">
          <div class="clay-card" style="background:var(--hero-peach)">
            <b>👑 VIP Smart Mom Co-Pilot (+Rp49.000 / All-In Rp149.000)</b>
            <p style="font-size:13.5px;margin-top:4px">Buka AI Co-Pilot 10 Soal SD dalam 10 Detik + Rekap WA Sore Otomatis + 60+ Misi Karakter/Ibadah + Kontrak Gadget + Akses Lifetime Database Dasar!</p>
          </div>
          <div class="field"><label>Pilih Paket Tujuan</label><select id="upTier" class="select"><option value="VIP">VIP Smart Mom Co-Pilot (Rp149.000 / Upgrade +Rp49.000)</option><option value="BUMP">Order Bump Karakter & Ibadah (+Rp35.000)</option><option value="CORE">Family Pass Core 1 Tahun (Rp99.000)</option></select></div>
          <div class="field"><label>Catatan Transfer / Referensi QRIS</label><input id="upNote" class="input" placeholder="Misal: QRIS BCA a.n. Nadya Rp49.000"></div>
        </div>`,
        kaki: `<button class="btn soft" data-tutup>Nanti Saja</button><button class="btn coral" id="btnKirimUp">Kirim Konfirmasi QRIS</button>`
      });
      m.el.querySelector('#btnKirimUp').onclick = async () => {
        try {
          const r = await T('mama.ajukanUpgrade', { tier_paket: document.getElementById('upTier').value, catatan_transfer: document.getElementById('upNote').value });
          UI.toast(r.message || 'Permintaan upgrade terkirim!', 'ok');
          m.tutup();
        } catch (err) { UI.toast(err.message, 'bad'); }
      };
    },
    async pasangPwa() {
      if (!installPrompt) { UI.toast('Gunakan menu browser → Tambahkan ke Layar Utama.', 'warn'); return; }
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') UI.toast('Misi Mandiri berhasil dipasang di layar utama! 🎉', 'ok');
      installPrompt = null;
    },
    /** Grafik Batang Kapsul Pastel 7 Hari (Pure SVG — tanpa library CDN) */
    svgBarChart(items) {
      const colors = ['#F4A261', '#F6B94E', '#8AB17D', '#F4845F', '#8FAEC9', '#4E9488', '#C8A2C8'];
      const max = Math.max(5, ...items.map(i => i.jumlah || 0));
      return `<svg viewBox="0 0 320 140" style="width:100%;height:auto;display:block">
        ${items.map((it, idx) => {
          const h = Math.max(10, Math.round(((it.jumlah || 0) / max) * 88));
          const x = 16 + idx * 43, y = 104 - h;
          return `<g>
            <rect x="${x}" y="${y}" width="24" height="${h}" rx="12" fill="${colors[idx % colors.length]}"/>
            <text x="${x + 12}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="#3D352E">${it.jumlah || 0}</text>
            <text x="${x + 12}" y="126" text-anchor="middle" font-size="11.5" font-weight="700" fill="#787066">${esc(it.label)}</text>
          </g>`;
        }).join('')}
      </svg>`;
    },
    /** Donut Chart Pastel Mapel SD (Pure SVG) */
    svgDonut(stats) {
      const colors = ['#F4845F', '#F6B94E', '#4E9488', '#8FAEC9'];
      const total = stats.reduce((s, x) => s + (x.rata || 1), 0) || 1;
      let acc = 0;
      const segs = stats.map((st, i) => {
        const val = st.rata || 25;
        const pct = (val / total) * 100;
        const dash = `${pct} ${100 - pct}`;
        const offset = 25 - acc;
        acc += pct;
        return `<circle cx="21" cy="21" r="15.915" fill="transparent" stroke="${colors[i % colors.length]}" stroke-width="6" stroke-dasharray="${dash}" stroke-dashoffset="${offset}" stroke-linecap="round"/>`;
      }).join('');
      return `<div class="row" style="justify-content:space-around">
        <svg viewBox="0 0 42 42" style="width:124px;height:124px">${segs}</svg>
        <div class="stack" style="gap:6px;font-size:13px">
          ${stats.map((s, i) => `<div class="row" style="gap:8px"><span style="width:10px;height:10px;border-radius:50%;background:${colors[i % colors.length]}"></span><b>${esc(s.mapel.replace('_', ' '))}</b><span style="color:var(--ink-2)">${s.rata ? s.rata + '/100' : 'Belum ada'}</span></div>`).join('')}
        </div>
      </div>`;
    }
  };

  /* ============================ PREFETCH NIAT (gas-scale-turbo2 §4.4) ============================ */
  const niatTerakhir = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(ev => {
    document.addEventListener(ev, e => {
      const a = e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(2).split(/[?\/]/)[0];
      const def = Halaman[id];
      if (!def || !def.muat || Date.now() - (niatTerakhir[id] || 0) < 30000) return;
      niatTerakhir[id] = Date.now();
      Data.prefetch(def.muat({}), true);
    }, { passive: true });
  });

  /* ============================ STARTUP & SERVICE WORKER ============================ */
  window.addEventListener('hashchange', () => Router.tampilkan());
  window.addEventListener('DOMContentLoaded', () => {
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    API.hangatkan('boot');
    const punyaSesi = Sesi.pulihkan();
    const bootLama = punyaSesi ? Sesi.bootTersimpan() : null;
    if (punyaSesi && bootLama) {
      // F5 tanpa menunggu (gas-scale-turbo2 §4.3)
      Sesi.terapkanBoot(bootLama);
      Data.pulihkanSesi();
      Router.tampilkan();
      API.panggil('auth.boot', {}, { diam: true }).then(b => {
        if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); Shell.gambar(); Shell.tandaiAktif(Router.aktif); }
      }).catch(() => {});
    } else if (punyaSesi) {
      API.panggil('auth.boot', {}).then(b => { Sesi.terapkanBoot(b); Router.tampilkan(); })
        .catch(() => { Sesi.hapus(); Router.tampilkan(); });
    } else {
      Router.tampilkan();
    }
  });

  global.API = API; global.Data = Data; global.Q = Q; global.T = T;
  global.Sesi = Sesi; global.Router = Router; global.Shell = Shell;
  global.UI = UI; global.esc = esc; global.IS_DEMO = IS_DEMO;
})(window);
