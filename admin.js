/* Hidden control panel. Entry: URL hash #admin (or #control) or Ctrl+Shift+A. */
(() => {
  const PIN_DEFAULT = '1407';
  const KEY = 'ah-controls';
  const AUTH = 'ah-admin-auth';
  const root = document.documentElement;
  const metaDesc = document.querySelector('meta[name="description"]');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const textNodes = Array.from(document.querySelectorAll('[data-en][data-ar]'));
  const cards = Array.from(document.querySelectorAll('.portfolio-card'));
  const sectionIds = ['about', 'services', 'work', 'expertise', 'experience', 'contact'];
  const sectionLabels = { about: 'نبذة عني', services: 'الخدمات', work: 'معرض المشاريع', expertise: 'الأدوات', experience: 'الخبرة', contact: 'التواصل' };
  const groupLabels = { header: 'الهيدر', hero: 'المقدمة', about: 'نبذة', services: 'الخدمات', work: 'المشاريع', expertise: 'الأدوات', experience: 'الخبرة', contact: 'التواصل', footer: 'الفوتر', other: 'أخرى' };
  const groupOrder = ['header', 'hero', 'about', 'services', 'work', 'expertise', 'experience', 'contact', 'footer', 'other'];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  const state = Object.assign({ texts: {}, meta: {}, hidden: [], contact: {}, projects: {}, theme: {}, pin: '' }, load());
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));

  const defaults = {
    contact: { email: 'ahmed.01065149085@gmail.com', phone: '+201065149085', whatsapp: 'https://wa.me/201065149085' },
    meta: {
      titleEn: 'Ahmed Abdelhalim — Senior Graphic Designer',
      titleAr: 'أحمد عبد الحليم — مصمم جرافيك أول',
      descEn: 'Ahmed Abdelhalim — Senior Graphic Designer shaping bold visual identities and digital experiences.',
      descAr: 'أحمد عبد الحليم — مصمم جرافيك أول يصمم هويات بصرية وتجارب رقمية لافتة.'
    }
  };

  const projectsDefault = {};
  cards.forEach((card) => {
    const id = card.dataset.project;
    const nameEl = card.querySelector('.portfolio-name');
    const typeEl = card.querySelector('.portfolio-type');
    const img = card.querySelector('.portfolio-image img');
    projectsDefault[id] = {
      name: nameEl ? nameEl.textContent.trim() : id,
      typeEn: typeEl ? typeEl.dataset.en : '',
      typeAr: typeEl ? typeEl.dataset.ar : '',
      cover: img ? img.getAttribute('src') : '',
      full: typeof projectData !== 'undefined' && projectData[id] ? projectData[id].fullImage : '',
      hidden: false
    };
  });

  /* ---------- Apply saved changes to the page ---------- */
  function applyTexts() {
    textNodes.forEach((node, i) => {
      const t = state.texts['t' + i];
      if (!t) return;
      if (t.en !== undefined) node.dataset.en = t.en;
      if (t.ar !== undefined) node.dataset.ar = t.ar;
    });
    const lang = root.lang === 'ar' ? 'ar' : 'en';
    textNodes.forEach((node) => { node.innerHTML = node.dataset[lang]; });
  }

  function applyMeta() {
    const m = Object.assign({}, defaults.meta, state.meta);
    if (root.lang === 'ar') {
      document.title = m.titleAr;
      if (metaDesc) metaDesc.content = m.descAr;
    } else {
      document.title = m.titleEn;
      if (metaDesc) metaDesc.content = m.descEn;
    }
  }

  function applyContact() {
    const c = Object.assign({}, defaults.contact, state.contact);
    document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
      a.href = 'mailto:' + c.email;
      if (a.closest('.contact-details')) a.innerHTML = c.email + ' <span>↗</span>';
    });
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      a.href = 'tel:' + c.phone;
      if (a.closest('.contact-details')) {
        a.innerHTML = c.phone + ' <span>↗</span>';
        a.setAttribute('aria-label', 'اتصل على ' + c.phone);
      }
    });
    document.querySelectorAll('.wa-float, .contact-actions a[href*="wa.me"]').forEach((a) => { a.href = c.whatsapp; });
  }

  function applyProjects() {
    const lang = root.lang === 'ar' ? 'ar' : 'en';
    cards.forEach((card) => {
      const id = card.dataset.project;
      const p = Object.assign({}, projectsDefault[id], state.projects[id] || {});
      card.style.display = p.hidden ? 'none' : '';
      const nameEl = card.querySelector('.portfolio-name');
      const typeEl = card.querySelector('.portfolio-type');
      const img = card.querySelector('.portfolio-image img');
      if (nameEl) nameEl.textContent = p.name;
      if (typeEl) {
        typeEl.dataset.en = p.typeEn;
        typeEl.dataset.ar = p.typeAr;
        typeEl.innerHTML = lang === 'ar' ? p.typeAr : p.typeEn;
      }
      if (img && p.cover) img.src = p.cover;
      if (state.projects[id] && img && state.projects[id].name) img.alt = p.name + (lang === 'ar' ? ' — هوية بصرية' : ' brand identity');
      if (typeof projectData !== 'undefined' && projectData[id]) {
        const customFull = state.projects[id] && state.projects[id].full;
        projectData[id].fullImage = customFull || projectsDefault[id].full;
        if (customFull) projectData[id].images = [customFull];
        projectData[id].name = p.name;
        projectData[id].ar = p.name + ' — ' + p.typeAr;
      }
    });
  }

  function applySections() {
    const hidden = state.hidden || [];
    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) sec.style.display = hidden.includes(id) ? 'none' : '';
    });
    document.querySelectorAll('.desktop-nav a').forEach((a) => {
      const target = (a.getAttribute('href') || '').replace('#', '');
      if (sectionIds.includes(target)) a.style.display = hidden.includes(target) ? 'none' : '';
    });
  }

  function applyTheme() {
    const t = state.theme || {};
    const map = { accent: '--accent', accentLight: '--accent-light', accentHighlight: '--accent-highlight', bg: '--bg', bgSoft: '--bg-soft' };
    Object.keys(map).forEach((k) => {
      if (t[k]) root.style.setProperty(map[k], t[k]);
      else root.style.removeProperty(map[k]);
    });
  }

  function applyAll() {
    applyTexts();
    applyMeta();
    applyContact();
    applyProjects();
    applySections();
    applyTheme();
  }
  applyAll();
  window.addEventListener('portfolio:language', () => { applyMeta(); applyProjects(); });

  /* ---------- Panel UI ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let savedTimer = null;
  function flashSaved() {
    const el = document.getElementById('admSaved');
    if (!el) return;
    el.classList.add('show');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => el.classList.remove('show'), 1200);
  }
  function commit() { save(); flashSaved(); }

  const overlay = document.createElement('div');
  overlay.className = 'adm-overlay';
  document.body.appendChild(overlay);

  const panel = document.createElement('aside');
  panel.className = 'adm-panel';
  panel.dir = 'rtl';
  panel.lang = 'ar';
  panel.innerHTML =
    '<div class="adm-head"><strong>لوحة التحكم</strong><span class="adm-saved" id="admSaved">تم الحفظ</span><button class="adm-x" id="admClose" type="button" aria-label="إغلاق">×</button></div>' +
    '<div class="adm-tabs" id="admTabs">' +
    '<button type="button" data-tab="texts" class="on">النصوص</button>' +
    '<button type="button" data-tab="sections">الأقسام</button>' +
    '<button type="button" data-tab="projects">المشاريع</button>' +
    '<button type="button" data-tab="contact">التواصل</button>' +
    '<button type="button" data-tab="theme">المظهر</button>' +
    '<button type="button" data-tab="backup">نسخة احتياطية</button>' +
    '</div><div class="adm-body" id="admBody"></div>';
  document.body.appendChild(panel);
  const body = panel.querySelector('#admBody');

  /* Texts tab */
  const paneTexts = document.createElement('section');
  paneTexts.dataset.pane = 'texts';
  paneTexts.className = 'on';
  paneTexts.innerHTML = '<input class="adm-search" id="admSearch" type="search" placeholder="ابحث في النصوص…" />' +
    '<div class="adm-group">عنوان الصفحة ووصف محركات البحث</div>' +
    '<div class="adm-field"><div class="adm-field-label">العنوان (إنجليزي)</div><input class="adm-in" id="metaTitleEn" dir="ltr"></div>' +
    '<div class="adm-field"><div class="adm-field-label">العنوان (عربي)</div><input class="adm-in" id="metaTitleAr" dir="rtl"></div>' +
    '<div class="adm-field"><div class="adm-field-label">الوصف (إنجليزي)</div><input class="adm-in" id="metaDescEn" dir="ltr"></div>' +
    '<div class="adm-field"><div class="adm-field-label">الوصف (عربي)</div><input class="adm-in" id="metaDescAr" dir="rtl"></div>' +
    '<div id="admTextGroups"></div>';
  body.appendChild(paneTexts);

  const metaInputs = {
    titleEn: paneTexts.querySelector('#metaTitleEn'),
    titleAr: paneTexts.querySelector('#metaTitleAr'),
    descEn: paneTexts.querySelector('#metaDescEn'),
    descAr: paneTexts.querySelector('#metaDescAr')
  };
  Object.keys(metaInputs).forEach((k) => {
    metaInputs[k].value = (state.meta && state.meta[k]) || defaults.meta[k];
    metaInputs[k].addEventListener('input', () => {
      state.meta[k] = metaInputs[k].value;
      applyMeta();
      commit();
    });
  });

  const groupsBox = paneTexts.querySelector('#admTextGroups');
  const textRows = [];
  const groupNodes = {};
  groupOrder.forEach((g) => {
    const box = document.createElement('div');
    box.dataset.group = g;
    const title = document.createElement('div');
    title.className = 'adm-group';
    title.textContent = groupLabels[g];
    box.appendChild(title);
    groupNodes[g] = { box, count: 0 };
    groupsBox.appendChild(box);
  });
  textNodes.forEach((node, i) => {
    const sec = node.closest('section[id]');
    const group = sec ? sec.id : (node.closest('.hero') ? 'hero' : node.closest('.site-header') ? 'header' : node.closest('.site-footer') ? 'footer' : 'other');
    const g = groupNodes[group] ? group : 'other';
    const row = document.createElement('div');
    row.className = 'adm-field';
    const label = document.createElement('div');
    label.className = 'adm-field-label';
    label.innerHTML = '<b>#' + (i + 1) + '</b><span>' + esc((node.dataset.ar || node.dataset.en || '').slice(0, 46)) + '</span>';
    row.appendChild(label);
    const en = document.createElement('input');
    en.className = 'adm-in';
    en.dir = 'ltr';
    en.placeholder = 'English';
    en.value = node.dataset.en || '';
    const ar = document.createElement('input');
    ar.className = 'adm-in';
    ar.dir = 'rtl';
    ar.placeholder = 'العربية';
    ar.value = node.dataset.ar || '';
    const onInput = () => {
      const t = state.texts['t' + i] || (state.texts['t' + i] = {});
      t.en = en.value;
      t.ar = ar.value;
      node.dataset.en = t.en;
      node.dataset.ar = t.ar;
      node.innerHTML = root.lang === 'ar' ? t.ar : t.en;
      label.lastElementChild.textContent = (t.ar || t.en || '').slice(0, 46);
      commit();
    };
    en.addEventListener('input', onInput);
    ar.addEventListener('input', onInput);
    row.appendChild(en);
    row.appendChild(ar);
    row.dataset.search = ((node.dataset.en || '') + ' ' + (node.dataset.ar || '') + ' ' + groupLabels[g]).toLowerCase();
    groupNodes[g].box.appendChild(row);
    groupNodes[g].count++;
    textRows.push(row);
  });
  groupOrder.forEach((g) => { if (!groupNodes[g].count) groupNodes[g].box.remove(); });
  paneTexts.querySelector('#admSearch').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    textRows.forEach((row) => { row.style.display = !q || row.dataset.search.includes(q) ? '' : 'none'; });
  });

  /* Sections tab */
  const paneSections = document.createElement('section');
  paneSections.dataset.pane = 'sections';
  paneSections.innerHTML = '<p class="adm-note">ألغِ التحديد لإخفاء القسم من الصفحة والقائمة.</p>' +
    sectionIds.map((id) => '<label class="adm-row"><input type="checkbox" data-sec="' + id + '" ' + ((state.hidden || []).includes(id) ? '' : 'checked') + '><span>' + sectionLabels[id] + '</span></label>').join('');
  body.appendChild(paneSections);
  paneSections.querySelectorAll('input[data-sec]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const hidden = new Set(state.hidden || []);
      if (cb.checked) hidden.delete(cb.dataset.sec); else hidden.add(cb.dataset.sec);
      state.hidden = Array.from(hidden);
      applySections();
      commit();
    });
  });

  /* Projects tab */
  const paneProjects = document.createElement('section');
  paneProjects.dataset.pane = 'projects';
  paneProjects.innerHTML = '<p class="adm-note">عدّل الاسم والنوع والصور، أو أخفِ المشروع. مسارات الصور نسبية من مجلد الموقع.</p>';
  Object.keys(projectsDefault).forEach((id) => {
    const d = projectsDefault[id];
    const p = Object.assign({}, d, state.projects[id] || {});
    const card = document.createElement('div');
    card.className = 'adm-card';
    card.innerHTML = '<h4>' + esc(d.name) + '</h4>' +
      '<label>اسم المشروع</label><input class="adm-in" data-f="name" value="' + esc(p.name) + '">' +
      '<label>النوع (إنجليزي)</label><input class="adm-in" data-f="typeEn" dir="ltr" value="' + esc(p.typeEn) + '">' +
      '<label>النوع (عربي)</label><input class="adm-in" data-f="typeAr" dir="rtl" value="' + esc(p.typeAr) + '">' +
      '<label>صورة الغلاف</label><input class="adm-in" data-f="cover" dir="ltr" value="' + esc(p.cover) + '">' +
      '<label>صورة اللوحة الكاملة (تفتح عند الضغط)</label><input class="adm-in" data-f="full" dir="ltr" value="' + esc(p.full) + '">' +
      '<label class="adm-row"><input type="checkbox" data-f="hidden" ' + (p.hidden ? 'checked' : '') + '><span>إخفاء من المعرض</span></label>';
    card.querySelectorAll('[data-f]').forEach((input) => {
      const ev = input.type === 'checkbox' ? 'change' : 'input';
      input.addEventListener(ev, () => {
        const o = state.projects[id] || (state.projects[id] = {});
        o[input.dataset.f] = input.type === 'checkbox' ? input.checked : input.value;
        applyProjects();
        commit();
      });
    });
    paneProjects.appendChild(card);
  });
  body.appendChild(paneProjects);

  /* Contact tab */
  const paneContact = document.createElement('section');
  paneContact.dataset.pane = 'contact';
  const c = Object.assign({}, defaults.contact, state.contact);
  paneContact.innerHTML = '<p class="adm-note">تُطبق هذه البيانات على أزرار البريد والهاتف وواتساب في الصفحة.</p>' +
    '<label class="adm-field"><div class="adm-field-label">البريد الإلكتروني</div><input class="adm-in" id="cEmail" dir="ltr" value="' + esc(c.email) + '"></label>' +
    '<label class="adm-field"><div class="adm-field-label">رقم الهاتف (بصيغة دولية)</div><input class="adm-in" id="cPhone" dir="ltr" value="' + esc(c.phone) + '"></label>' +
    '<label class="adm-field"><div class="adm-field-label">رابط واتساب</div><input class="adm-in" id="cWa" dir="ltr" value="' + esc(c.whatsapp) + '"></label>';
  body.appendChild(paneContact);
  const cFields = { email: paneContact.querySelector('#cEmail'), phone: paneContact.querySelector('#cPhone'), whatsapp: paneContact.querySelector('#cWa') };
  Object.keys(cFields).forEach((k) => {
    cFields[k].addEventListener('input', () => {
      state.contact[k] = cFields[k].value;
      applyContact();
      commit();
    });
  });

  /* Theme tab */
  const paneTheme = document.createElement('section');
  paneTheme.dataset.pane = 'theme';
  const t = state.theme || {};
  const colorRow = (key, label, fallback) => '<label class="adm-field"><div class="adm-field-label">' + label + '</div><input class="adm-in" type="color" data-color="' + key + '" value="' + esc(t[key] || fallback) + '"></label>';
  paneTheme.innerHTML = '<p class="adm-note">الألوان هنا تلغي ألوان الثيم الداكن الافتراضية. اضغط «استعادة» للرجوع للأصل.</p>' +
    colorRow('accent', 'اللون الأساسي (أزرق)', '#2f7bff') +
    colorRow('accentLight', 'اللون الفاتح المساند', '#6aa8ff') +
    colorRow('accentHighlight', 'لون الإبراز (العبارة)', '#b3d4ff') +
    colorRow('bg', 'لون الخلفية الداكنة', '#050a1b') +
    colorRow('bgSoft', 'لون الخلفية الثانية', '#081229') +
    '<div class="adm-actions"><button type="button" class="adm-btn" id="admThemeReset">استعادة الألوان الافتراضية</button></div>';
  body.appendChild(paneTheme);
  paneTheme.querySelectorAll('input[data-color]').forEach((input) => {
    input.addEventListener('input', () => {
      state.theme[input.dataset.color] = input.value;
      applyTheme();
      commit();
    });
  });
  paneTheme.querySelector('#admThemeReset').addEventListener('click', () => {
    state.theme = {};
    applyTheme();
    paneTheme.querySelectorAll('input[data-color]').forEach((input) => {
      const fb = { accent: '#2f7bff', accentLight: '#6aa8ff', accentHighlight: '#b3d4ff', bg: '#050a1b', bgSoft: '#081229' };
      input.value = fb[input.dataset.color];
    });
    commit();
  });

  /* Backup tab */
  const paneBackup = document.createElement('section');
  paneBackup.dataset.pane = 'backup';
  paneBackup.innerHTML = '<p class="adm-note">كل التعديلات محفوظة في هذا المتصفح فقط. صدّر نسخة احتياطية لنقلها إلى متصفح أو جهاز آخر.</p>' +
    '<div class="adm-card"><h4>رمز الدخول</h4><label>رمز جديد (اتركه فارغًا للافتراضي ' + PIN_DEFAULT + ')</label><input class="adm-in" id="admPinSet" inputmode="numeric" placeholder="' + esc(state.pin || '') + '"><div class="adm-actions"><button type="button" class="adm-btn" id="admPinSave">حفظ الرمز</button></div></div>' +
    '<div class="adm-actions"><button type="button" class="adm-btn primary" id="admExport">تصدير نسخة احتياطية</button><label class="adm-btn" for="admImport" style="margin:0">استيراد نسخة<input type="file" id="admImport" accept="application/json,.json" hidden></label></div>' +
    '<div class="adm-actions"><button type="button" class="adm-btn danger" id="admReset">حذف كل التعديلات والعودة للأصل</button></div>';
  body.appendChild(paneBackup);
  paneBackup.querySelector('#admPinSave').addEventListener('click', () => {
    const v = paneBackup.querySelector('#admPinSet').value.trim();
    state.pin = v;
    paneBackup.querySelector('#admPinSet').placeholder = v || PIN_DEFAULT;
    paneBackup.querySelector('#admPinSet').value = '';
    commit();
  });
  paneBackup.querySelector('#admExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ahmed-portfolio-controls.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  paneBackup.querySelector('#admImport').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        localStorage.setItem(KEY, JSON.stringify(data));
        location.reload();
      } catch (err) { alert('الملف غير صالح.'); }
    };
    reader.readAsText(file);
  });
  paneBackup.querySelector('#admReset').addEventListener('click', () => {
    if (!confirm('حذف كل التعديلات والعودة للصفحة الأصلية؟')) return;
    localStorage.removeItem(KEY);
    location.reload();
  });

  /* Tabs + open/close */
  panel.querySelector('#admTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    panel.querySelectorAll('#admTabs button').forEach((b) => b.classList.toggle('on', b === btn));
    body.querySelectorAll('section[data-pane]').forEach((s) => s.classList.toggle('on', s.dataset.pane === btn.dataset.tab));
    body.scrollTop = 0;
  });
  function openPanel() {
    panel.classList.add('open');
    overlay.classList.add('open');
  }
  function closePanel() {
    panel.classList.remove('open');
    overlay.classList.remove('open');
  }
  panel.querySelector('#admClose').addEventListener('click', closePanel);
  overlay.addEventListener('click', () => { overlay.classList.remove('open'); login.classList.remove('open'); });

  /* Login */
  const login = document.createElement('div');
  login.className = 'adm-login';
  login.dir = 'rtl';
  login.lang = 'ar';
  login.innerHTML = '<strong>لوحة التحكم</strong><p>أدخل رمز الدخول للمتابعة.</p>' +
    '<input class="adm-in" id="admPin" type="password" inputmode="numeric" autocomplete="off" placeholder="رمز الدخول">' +
    '<div class="adm-err" id="admErr"></div>' +
    '<div class="adm-login-actions"><button type="button" class="adm-btn primary" id="admLoginBtn">دخول</button><button type="button" class="adm-btn" id="admCancel">إلغاء</button></div>';
  document.body.appendChild(login);

  function tryLogin() {
    const value = login.querySelector('#admPin').value.trim();
    const expected = state.pin || PIN_DEFAULT;
    if (value === String(expected)) {
      sessionStorage.setItem(AUTH, '1');
      login.classList.remove('open');
      overlay.classList.remove('open');
      login.querySelector('#admPin').value = '';
      login.querySelector('#admErr').textContent = '';
      openPanel();
    } else {
      login.querySelector('#admErr').textContent = 'رمز الدخول غير صحيح.';
      login.querySelector('#admPin').select();
    }
  }
  login.querySelector('#admLoginBtn').addEventListener('click', tryLogin);
  login.querySelector('#admPin').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryLogin(); });
  login.querySelector('#admCancel').addEventListener('click', () => { login.classList.remove('open'); overlay.classList.remove('open'); });

  function openLogin() {
    overlay.classList.add('open');
    login.classList.add('open');
    setTimeout(() => login.querySelector('#admPin').focus(), 50);
  }
  function trigger() {
    if (sessionStorage.getItem(AUTH) === '1') { openPanel(); return; }
    openLogin();
  }

  function checkHash() {
    if (location.hash === '#admin' || location.hash === '#control') {
      history.replaceState(null, '', location.pathname + location.search);
      trigger();
    }
  }
  checkHash();
  window.addEventListener('hashchange', checkHash);
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyA') { e.preventDefault(); trigger(); }
    if (e.key === 'Escape') {
      if (login.classList.contains('open')) { login.classList.remove('open'); overlay.classList.remove('open'); }
      else if (panel.classList.contains('open')) closePanel();
    }
  });
})();
