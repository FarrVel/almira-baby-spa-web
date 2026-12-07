/* Admin Almira — login, dashboard, dan form layanan.
   Semua data diproses server lewat /api/auth, /api/layanan, dan /api/upload.
   Validasi di sini hanya untuk kenyamanan; server tetap memvalidasi ulang. */

const MAX_FOTO_BYTES = 2 * 1024 * 1024;   // sama dengan batas di api/upload.js
const MAX_HARGA_ROWS = 10;                // sama dengan batas di api/layanan.js
const KATEGORI_LABEL = { pijat: 'Pijat', spa: 'Spa', terapi: 'Terapi', lainnya: 'Lainnya' };

const rupiah = n => 'Rp' + Number(n).toLocaleString('id-ID');

/* ---------- Pemanggil API ----------
   Mengembalikan { ok, status, body } dan tidak pernah melempar error.
   Bila server menjawab 401 (belum login / sesi 8 jam habis) di endpoint selain
   /api/auth, pengguna langsung dikirim ke halaman login. */
async function api(url, { method = 'GET', json, formData } = {}) {
  const init = { method, credentials: 'same-origin', headers: {} };
  if (json !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(json);
  }
  if (formData) init.body = formData; // JANGAN set Content-Type: browser menambah boundary sendiri

  let res;
  try {
    res = await fetch(url, init);
  } catch {
    return { ok: false, status: 0, body: { message: 'Tidak dapat terhubung ke server. Silakan coba lagi.' } };
  }

  let body = null;
  try { body = await res.json(); } catch { /* balasan bukan JSON, mis. 413 dari Vercel */ }

  if (res.status === 401 && !url.startsWith('/api/auth')) {
    location.replace('/admin');
    return new Promise(() => {}); // halaman sedang berpindah; hentikan alur pemanggil
  }
  if (!body) {
    body = { message: res.status === 413 ? 'Ukuran file terlalu besar.' : 'Terjadi kesalahan pada server.' };
  }
  return { ok: res.ok, status: res.status, body };
}

/* Membuat elemen DOM tanpa innerHTML (data dari server tidak pernah dianggap HTML). */
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...[].concat(children));
  return node;
}

document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const showAlert = (box, message) => {
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
  };

  /* Menandai kolom salah. `message` (opsional) menggantikan teks bawaan dari HTML,
     dipakai untuk pesan dari server. */
  const setError = (fieldId, on, message) => {
    const f = document.getElementById(fieldId);
    if (!f) return;
    f.classList.toggle('has-error', on);
    const msg = $('.field-error', f);
    if (!msg) return;
    if (msg.dataset.default === undefined) msg.dataset.default = msg.textContent;
    msg.textContent = on && message ? message : msg.dataset.default;
    msg.hidden = !on;
  };

  /* ================= KELUAR (dashboard & form) ================= */
  const logout = $('#btn-logout');
  if (logout) {
    logout.addEventListener('click', async e => {
      e.preventDefault();
      await api('/api/auth', { method: 'DELETE' });
      location.replace('/admin/login');
    });
  }

  /* ================= LOGIN ================= */
  const loginForm = $('#login-form');
  if (loginForm) {
    const alertBox = $('#login-alert');

    // Sudah login? Langsung ke dashboard.
    api('/api/auth').then(r => { if (r.ok) location.replace('/admin/dashboard'); });

    loginForm.addEventListener('submit', async e => {
      e.preventDefault();

      const u = $('#username').value.trim();
      const p = $('#password').value;

      setError('f-username', !u);
      setError('f-password', !p);
      if (!u || !p) return;

      alertBox.hidden = true;
      const submitButton = loginForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;

      const r = await api('/api/auth', { method: 'POST', json: { username: u, password: p } });
      submitButton.disabled = false;

      if (!r.ok) {
        const errs = r.body.errors || {};
        if (errs.username) setError('f-username', true, errs.username);
        if (errs.password) setError('f-password', true, errs.password);
        showAlert(alertBox, r.body.message || 'Login gagal. Periksa username dan password.');
        return;
      }
      // Cookie sesi sudah dibuat server. /admin/dashboard hanya dikirim bila cookie valid.
      location.replace('/admin/dashboard');
    });
  }

  /* ================= DIALOG HAPUS (daftar & form) ================= */
  const dlg = $('#dlg-delete');
  let onConfirm = null;
  const openDelete = (nama, cb) => {
    $('#dlg-name').textContent = nama;
    onConfirm = cb;
    dlg.showModal();
  };
  if (dlg) {
    $('#dlg-cancel').addEventListener('click', () => dlg.close());
    $('#dlg-confirm').addEventListener('click', () => { dlg.close(); onConfirm && onConfirm(); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  /* ================= DAFTAR LAYANAN (dashboard) ================= */
  const rows = $('#rows');
  if (rows) {
    const q = $('#q'), fk = $('#f-kategori'), fs = $('#f-status'), empty = $('#empty');
    const pageAlert = $('#page-alert');

    const apply = () => {
      const term = q.value.trim().toLowerCase();
      let shown = 0;
      $$('tr', rows).forEach(tr => {
        const ok =
          (!term || tr.dataset.nama.toLowerCase().includes(term)) &&
          (!fk.value || tr.dataset.kategori === fk.value) &&
          (!fs.value || tr.dataset.status === fs.value);
        tr.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      empty.style.display = shown ? 'none' : 'block';
    };
    [q, fk, fs].forEach(node => node.addEventListener('input', apply));

    const buildRow = s => {
      const aktif = s.status_aktif;
      const prices = s.harga_layanan.map(h => Number(h.harga));
      const hargaText = prices.length
        ? (prices.length > 1 ? 'Mulai ' : '') + rupiah(Math.min(...prices))
        : '-';

      const thumb = el('div', { class: 'thumb' },
        s.foto_path
          ? [el('img', { src: s.foto_path, alt: s.alt_text || s.nama_layanan, loading: 'lazy' })]
          : ['foto']);

      const status = el('label', { class: 'status' }, [
        el('span', { class: 'switch' }, [
          el('input', { type: 'checkbox', class: 'toggle', checked: aktif, 'aria-label': `Aktifkan ${s.nama_layanan}` }),
          el('span', { class: 'track' })
        ]),
        el('span', { class: 'status-text', text: aktif ? 'Aktif' : 'Nonaktif' })
      ]);

      return el('tr', {
        'data-id': s.id,
        'data-nama': s.nama_layanan,
        'data-kategori': s.kategori,
        'data-status': aktif ? 'aktif' : 'nonaktif'
      }, [
        el('td', {}, [thumb]),
        el('td', { class: 'name', text: s.nama_layanan }),
        el('td', {}, [el('span', { class: 'pill', text: KATEGORI_LABEL[s.kategori] || s.kategori })]),
        el('td', { text: hargaText }),
        el('td', {}, [status]),
        el('td', {}, [el('div', { class: 'actions' }, [
          el('a', { class: 'btn btn-outline btn-sm', href: `/admin/form?id=${s.id}`, text: 'Ubah' }),
          el('button', { class: 'btn btn-danger btn-sm btn-delete', type: 'button', text: 'Hapus' })
        ])])
      ]);
    };

    const load = async () => {
      empty.textContent = 'Memuat data layanan...';
      empty.style.display = 'block';
      const r = await api('/api/layanan?all=1');
      if (!r.ok) {
        empty.textContent = 'Gagal memuat data layanan. Muat ulang halaman.';
        showAlert(pageAlert, r.body.message || 'Gagal memuat data layanan.');
        return;
      }
      rows.replaceChildren(...r.body.data.map(buildRow));
      empty.textContent = 'Layanan tidak ditemukan.';
      apply();
    };
    load();

    // Aktif / nonaktif -> PATCH
    rows.addEventListener('change', async e => {
      if (!e.target.classList.contains('toggle')) return;
      const input = e.target;
      const tr = input.closest('tr');
      const on = input.checked;

      pageAlert.hidden = true;
      input.disabled = true;
      const r = await api(`/api/layanan?id=${tr.dataset.id}`, { method: 'PATCH', json: { status_aktif: on } });
      input.disabled = false;

      if (!r.ok) {
        input.checked = !on; // kembalikan tampilan seperti semula
        showAlert(pageAlert, r.body.message || 'Gagal mengubah status layanan.');
        return;
      }
      tr.dataset.status = on ? 'aktif' : 'nonaktif';
      $('.status-text', tr).textContent = on ? 'Aktif' : 'Nonaktif';
      apply();
    });

    // Hapus -> DELETE
    rows.addEventListener('click', e => {
      const btn = e.target.closest('.btn-delete');
      if (!btn) return;
      const tr = btn.closest('tr');
      openDelete(tr.dataset.nama, async () => {
        pageAlert.hidden = true;
        const r = await api(`/api/layanan?id=${tr.dataset.id}`, { method: 'DELETE' });
        if (!r.ok) {
          showAlert(pageAlert, r.body.message || 'Gagal menghapus layanan.');
          return;
        }
        tr.remove();
        apply();
      });
    });
  }

  /* ================= FORM TAMBAH / UBAH ================= */
  const form = $('#service-form');
  if (form) {
    const idParam = new URLSearchParams(location.search).get('id');
    const isEdit = idParam !== null;
    const alertBox = $('#form-alert');
    const desk = $('#deskripsi'), count = $('#count');
    const file = $('#foto'), dz = $('#dropzone');
    const saveBtn = form.querySelector('button[type="submit"]');
    const hargaList = $('#harga-list'), hargaAdd = $('#harga-add'), hargaError = $('#harga-error');

    let existingPhoto = null; // foto_path dari server (mode ubah)
    let selectedFile = null;  // file baru yang dipilih pengguna
    let uploaded = null;      // { file, path }: ingat hasil unggah agar tidak mengunggah dua kali saat simpan diulang

    const updateCount = () => { count.textContent = desk.value.length; };
    desk.addEventListener('input', updateCount);

    /* ----- Daftar harga (banyak baris) ----- */
    const hargaRows = () => $$('.harga-row', hargaList);

    const refreshHargaControls = () => {
      const n = hargaRows().length;
      $$('.harga-del', hargaList).forEach(b => { b.disabled = n <= 1; });
      hargaAdd.hidden = n >= MAX_HARGA_ROWS;
    };

    const setRowError = (row, message) => {
      row.classList.toggle('has-error', Boolean(message));
      const p = $('.harga-row-error', row);
      p.textContent = message || '';
      p.hidden = !message;
    };

    const addHargaRow = (namaHarga = '', harga = '') => {
      if (hargaRows().length >= MAX_HARGA_ROWS) return;
      hargaList.append(el('div', { class: 'harga-row' }, [
        el('input', { class: 'input', type: 'text', 'data-role': 'nama_harga', maxlength: 150,
          placeholder: 'mis. 0–1 th atau Per sesi', 'aria-label': 'Nama harga', value: namaHarga }),
        el('input', { class: 'input', type: 'text', inputmode: 'numeric', 'data-role': 'harga',
          placeholder: 'mis. 85000', 'aria-label': 'Nominal harga (Rp)', value: harga }),
        el('button', { class: 'btn btn-gray btn-sm harga-del', type: 'button',
          'aria-label': 'Hapus baris harga', text: '✕' }),
        el('p', { class: 'field-error harga-row-error', hidden: true })
      ]));
      refreshHargaControls();
    };

    hargaAdd.addEventListener('click', () => addHargaRow());
    hargaList.addEventListener('click', e => {
      const btn = e.target.closest('.harga-del');
      if (!btn || hargaRows().length <= 1) return;
      btn.closest('.harga-row').remove();
      refreshHargaControls();
    });
    hargaList.addEventListener('input', e => {
      const row = e.target.closest('.harga-row');
      if (row) setRowError(row, '');
      hargaError.hidden = true;
    });

    /* Membaca semua baris harga. "Rp 35.000" -> 35000. Hanya bilangan bulat > 0 yang valid. */
    const collectHarga = () => {
      let valid = true;
      const tiers = hargaRows().map(row => {
        const nama = $('[data-role="nama_harga"]', row).value.trim();
        const raw = $('[data-role="harga"]', row).value.replace(/[.\s]/g, '');
        const harga = /^\d+$/.test(raw) ? Number(raw) : NaN;
        let message = '';
        if (!nama) message = 'Nama harga wajib diisi.';
        else if (!Number.isInteger(harga) || harga <= 0) message = 'Harga harus berupa angka lebih dari 0.';
        setRowError(row, message);
        if (message) valid = false;
        return { nama_harga: nama, harga };
      });
      return { tiers, valid };
    };

    /* ----- Foto ----- */
    const hasPhoto = () => Boolean(selectedFile || existingPhoto);

    const showPreview = src => {
      const img = new Image();
      img.alt = 'Pratinjau foto layanan';
      img.src = src;
      dz.replaceChildren(img);
    };

    const pickFile = f => {
      if (!f) return;
      const reject = message => {
        file.value = '';
        selectedFile = null;
        setError('f-foto', true, message);
      };
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return reject('Format foto harus JPG, PNG, atau WebP.');
      if (f.size > MAX_FOTO_BYTES) return reject('Ukuran foto maksimal 2 MB.');
      selectedFile = f;
      showPreview(URL.createObjectURL(f));
      setError('f-foto', false);
    };

    $('#pick').addEventListener('click', () => file.click());
    file.addEventListener('change', () => pickFile(file.files[0]));
    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
    dz.addEventListener('drop', e => {
      const f = e.dataTransfer.files[0];
      if (f) { const dt = new DataTransfer(); dt.items.add(f); file.files = dt.files; pickFile(f); }
    });

    /* ----- Mode ubah: isi form dari server ----- */
    const loadForEdit = async () => {
      $('#form-title').textContent = 'Ubah Layanan';
      saveBtn.disabled = true;

      const r = await api(`/api/layanan?id=${encodeURIComponent(idParam)}`);
      if (!r.ok) {
        showAlert(alertBox, r.status === 404 ? 'Layanan tidak ditemukan.' : (r.body.message || 'Gagal memuat data layanan.'));
        return;
      }
      const s = r.body.data;

      $('#nama').value = s.nama_layanan;
      $('#kategori').value = s.kategori;
      desk.value = s.deskripsi;
      $('#alt').value = s.alt_text || '';
      $('#status').checked = s.status_aktif;
      updateCount();

      s.harga_layanan.forEach(h => addHargaRow(h.nama_harga, String(h.harga)));
      if (hargaRows().length === 0) addHargaRow();

      if (s.foto_path) {
        existingPhoto = s.foto_path;
        showPreview(s.foto_path);
      }

      const del = $('#btn-delete');
      del.hidden = false;
      del.addEventListener('click', () =>
        openDelete(s.nama_layanan, async () => {
          const d = await api(`/api/layanan?id=${s.id}`, { method: 'DELETE' });
          if (!d.ok) return showAlert(alertBox, d.body.message || 'Gagal menghapus layanan.');
          location.assign('/admin/dashboard');
        }));

      saveBtn.disabled = false;
    };

    if (isEdit) loadForEdit();
    else addHargaRow();

    /* ----- Pesan error dari server -> tampil di bawah kolom yang bersangkutan ----- */
    const FIELD_MAP = {
      nama_layanan: 'f-nama', kategori: 'f-kategori', deskripsi: 'f-deskripsi',
      foto_path: 'f-foto', foto: 'f-foto', alt_text: 'f-alt'
    };
    const showServerErrors = r => {
      for (const [key, message] of Object.entries(r.body.errors || {})) {
        if (FIELD_MAP[key]) {
          setError(FIELD_MAP[key], true, message);
        } else if (key === 'harga_layanan') {
          hargaError.textContent = message;
          hargaError.hidden = false;
        } else {
          const m = key.match(/^harga_layanan\.(\d+)\./);
          const row = m && hargaRows()[Number(m[1])];
          if (row) setRowError(row, message);
        }
      }
      showAlert(alertBox, r.body.message || 'Gagal menyimpan layanan.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /* ----- Simpan ----- */
    form.addEventListener('submit', async e => {
      e.preventDefault();
      alertBox.hidden = true;
      hargaError.hidden = true;

      const { tiers, valid: hargaValid } = collectHarga();
      const checks = {
        'f-nama': !!$('#nama').value.trim(),
        'f-deskripsi': !!desk.value.trim(),
        'f-foto': hasPhoto(),
        'f-alt': !!$('#alt').value.trim()
      };
      let bad = hargaValid ? 0 : 1;
      Object.entries(checks).forEach(([fid, ok]) => { setError(fid, !ok); if (!ok) bad++; });

      if (bad) {
        showAlert(alertBox, `Periksa kembali: ${bad} kolom belum valid.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Menyimpan...';
      try {
        // 1) Unggah foto baru (bila ada). Hasil unggah diingat supaya kalau simpan gagal
        //    lalu diulang, foto yang sama tidak diunggah lagi.
        if (selectedFile && (!uploaded || uploaded.file !== selectedFile)) {
          const fd = new FormData();
          fd.append('foto', selectedFile);
          const up = await api('/api/upload', { method: 'POST', formData: fd });
          if (!up.ok) return showServerErrors(up);
          uploaded = { file: selectedFile, path: up.body.data.foto_path };
        }

        // 2) Simpan data layanan (tambah = POST, ubah = PUT)
        const payload = {
          nama_layanan: $('#nama').value.trim(),
          kategori: $('#kategori').value,
          deskripsi: desk.value.trim(),
          foto_path: selectedFile ? uploaded.path : existingPhoto,
          alt_text: $('#alt').value.trim(),
          status_aktif: $('#status').checked,
          harga_layanan: tiers
        };
        const r = isEdit
          ? await api(`/api/layanan?id=${encodeURIComponent(idParam)}`, { method: 'PUT', json: payload })
          : await api('/api/layanan', { method: 'POST', json: payload });
        if (!r.ok) return showServerErrors(r);

        location.assign('/admin/dashboard');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Simpan';
      }
    });

    // Hapus pesan error saat pengguna mulai memperbaiki
    $$('.input, .textarea, .select', form).forEach(field => {
      const wrapper = field.closest('.field');
      if (wrapper && wrapper.id !== 'f-harga') {
        field.addEventListener('input', () => setError(wrapper.id, false));
      }
    });
  }
});
