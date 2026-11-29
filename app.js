/* MixOra Go - standalone mobile PWA. Part 1: core, DB, settings, i18n, helpers. */
'use strict';

// ---------- constants ----------
const DB_NAME = 'mixora-go', DB_VER = 1;
const KGCM2_PER_MPA = 10.1971621, KN_PER_TON = 9.80665;
const SYNC_FILE_APP = 'mixora-sync', SYNC_FILE_VER = 1;
const TABLES = ['mixes', 'sets', 'specimens'];
const ECP_DEFAULTS = { singleTestMinRatio: 0.90, movingAvgCount: 3, movingAvgMinRatio: 0.95, outlierRatio: 0.85, minSpecimens: 2 };
const SET_DEFAULTS = {
  lang: 'ar', theme: 'auto', strengthUnit: 'kgcm2', loadUnit: 'ton',
  brandTitle: 'MixOra Go', brandSub: 'QC', accent: '#4f46e5', accent2: '#06b6d4',
  cubesPerSet: 6, m3PerSet: 80, ecp: ECP_DEFAULTS, lastSyncAt: 0
};

// ---------- settings (localStorage) ----------
let S = loadSettings();
function loadSettings() {
  try { const raw = JSON.parse(localStorage.getItem('mixora-go-settings') || '{}');
    return Object.assign({}, SET_DEFAULTS, raw, { ecp: Object.assign({}, ECP_DEFAULTS, raw.ecp || {}) });
  } catch (e) { return Object.assign({}, SET_DEFAULTS); }
}
function saveSettings() { localStorage.setItem('mixora-go-settings', JSON.stringify(S)); }

// ---------- i18n ----------
const STR = {
  ar: {
    home: 'الرئيسية', sets: 'المكعبات', mixes: 'الخلطات', calc: 'الحاسبة', more: 'المزيد',
    dueToday: 'مستحق الكسر اليوم', upcoming: 'قادم قريبًا', totalSets: 'التواريخ', tested: 'كسر مُدخل', avg28: 'متوسط 28 يوم',
    newSet: 'تاريخ جديد', newMix: 'خلطة جديدة', save: 'حفظ', cancel: 'إلغاء', del: 'حذف', edit: 'تعديل',
    date: 'التاريخ', mix: 'الخلطة', project: 'المشروع', label: 'الكود', count: 'عدد المكعبات', notes: 'ملاحظات',
    strength: 'المقاومة', load: 'الحمل', age: 'العمر', days: 'يوم', kgcm2: 'كجم/سم²', mpa: 'MPa', ton: 'طن', kn: 'kN',
    enterResults: 'إدخال نتائج الكسر', report: 'التقرير', share: 'مشاركة', print: 'طباعة / PDF', back: 'رجوع',
    noData: 'لا توجد بيانات بعد', noDue: 'مفيش مكعبات مستحقة النهارده', noUpcoming: 'مفيش كسر قريب خلال أسبوع', tapNew: 'اضغط جديد للبدء', settings: 'الإعدادات', sync: 'المزامنة مع الكمبيوتر',
    export: 'تصدير ملف مزامنة', import: 'استيراد ملف مزامنة', language: 'اللغة', theme: 'المظهر', dark: 'داكن', light: 'فاتح', auto: 'تلقائي',
    units: 'الوحدات', ecpTitle: 'معايير التقييم (ECP 203)', ecpNote: 'قيم يدخلها المستخدم - غير معتمدة: راجع الكود قبل الاعتماد عليها.',
    conflicts: 'تعارضات المزامنة', keepPhone: 'نسخة الهاتف', keepFile: 'نسخة الملف', importedOk: 'تم الاستيراد', backupSaved: 'تم تنزيل نسخة احتياطية قبل الاستيراد',
    kpis: 'المؤشرات', diagnosis: 'التشخيص', passRate: 'نسبة النجاح', perMix: 'حسب الخلطة',
    diagSpread: 'تشتت كبير بين مكعبات نفس العينة', diagWc: 'نسبة ماء/أسمنت مرتفعة', diagCement: 'محتوى أسمنت منخفض', diagGain: 'زيادة ضعيفة من 7 إلى 28 يوم', diagBelow: 'متوسط 28 يوم أقل من الدرجة المستهدفة', diagNone: 'لا توجد مؤشرات مشكلة واضحة',
    batchVol: 'حجم الصبّة (م³)', materials: 'الخامات المطلوبة', cement: 'أسمنت (كجم)', water: 'ماء (لتر)', sand: 'رمل (كجم)', gravel: 'زلط (كجم)', admix: 'مضاف (مل)',
    neededSets: 'عدد التواريخ المطلوبة', neededCubes: 'عدد المكعبات', target: 'المستهدف',
    result28: 'نتيجة 28 يوم', result7: 'نتيجة 7 أيام', evalTitle: 'تقييم النتائج', unverified: 'غير معتمد',
    fillRequired: 'أكمل الحقول المطلوبة', confirmDelete: 'تأكيد الحذف؟ لا يمكن التراجع.', deleted: 'تم الحذف', saved: 'تم الحفظ',
    fileBad: 'ملف غير صالح أو ليس ملف مزامنة MixOra', copied: 'تم النسخ', shareNo: 'المشاركة غير متاحة على هذا الجهاز',
    area: 'المساحة', dims: 'أبعاد المكعب (مم)', specimenN: 'مكعب رقم', add: 'إضافة', close: 'إغلاق',
    importQ: 'استيراد ملف المزامنة؟ سيتم تنزيل نسخة احتياطية أولًا ثم دمج السجلات بالأحدث.',
    status: 'الحالة', pass: 'ضمن الحدود', fail: 'تحت الحدود', pending: 'لم يُكسر', evalAdvisory: 'تقييم استرشادي غير معتمد',
    singleLow: 'نتيجة منفردة أقل من الحد', avgLow: 'متوسط متحرك أقل من الحد', outlier: 'قيمة شاذة محتملة',
    offlineReady: 'جاهز للعمل دون اتصال', search: 'بحث', all: 'الكل', chartAvg: 'متوسط 28 يوم لكل خلطة',
    aboutVer: 'MixOra Go - نسخة الويب 0.1', brand: 'اسم التطبيق', brandSubT: 'السطر الفرعي', accentT: 'لون التمييز'
  },
  en: {
    home: 'Home', sets: 'Cubes', mixes: 'Mixes', calc: 'Calculator', more: 'More',
    dueToday: 'Due for crushing today', upcoming: 'Coming soon', totalSets: 'Sets', tested: 'Results entered', avg28: '28-day average',
    newSet: 'New set', newMix: 'New mix', save: 'Save', cancel: 'Cancel', del: 'Delete', edit: 'Edit',
    date: 'Date', mix: 'Mix', project: 'Project', label: 'Code', count: 'Cubes count', notes: 'Notes',
    strength: 'Strength', load: 'Load', age: 'Age', days: 'days', kgcm2: 'kg/cm²', mpa: 'MPa', ton: 't', kn: 'kN',
    enterResults: 'Enter crushing results', report: 'Report', share: 'Share', print: 'Print / PDF', back: 'Back',
    noData: 'No data yet', noDue: 'Nothing due for crushing today', noUpcoming: 'No crushing due within a week', tapNew: 'Tap New to start', settings: 'Settings', sync: 'Sync with PC',
    export: 'Export sync file', import: 'Import sync file', language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light', auto: 'Auto',
    units: 'Units', ecpTitle: 'Evaluation criteria (ECP 203)', ecpNote: 'User-entered values - UNVERIFIED: check the code before relying on them.',
    conflicts: 'Sync conflicts', keepPhone: 'Phone copy', keepFile: 'File copy', importedOk: 'Import done', backupSaved: 'Backup downloaded before import',
    kpis: 'KPIs', diagnosis: 'Diagnosis', passRate: 'Pass rate', perMix: 'Per mix',
    diagSpread: 'High spread within the same sample', diagWc: 'High water/cement ratio', diagCement: 'Low cement content', diagGain: 'Weak 7 to 28 day gain', diagBelow: '28-day average below target grade', diagNone: 'No clear problem indicators',
    batchVol: 'Batch volume (m3)', materials: 'Required materials', cement: 'Cement (kg)', water: 'Water (L)', sand: 'Sand (kg)', gravel: 'Gravel (kg)', admix: 'Admixture (ml)',
    neededSets: 'Sets needed', neededCubes: 'Cubes needed', target: 'Target',
    result28: '28-day result', result7: '7-day result', evalTitle: 'Results evaluation', unverified: 'UNVERIFIED',
    fillRequired: 'Fill the required fields', confirmDelete: 'Confirm delete? This cannot be undone.', deleted: 'Deleted', saved: 'Saved',
    fileBad: 'Invalid file or not a MixOra sync file', copied: 'Copied', shareNo: 'Sharing not available on this device',
    area: 'Area', dims: 'Cube dims (mm)', specimenN: 'Cube no.', add: 'Add', close: 'Close',
    importQ: 'Import sync file? A backup downloads first, then records merge newest-wins.',
    status: 'Status', pass: 'Within limits', fail: 'Below limits', pending: 'Not crushed', evalAdvisory: 'Advisory evaluation, unverified',
    singleLow: 'Single result below limit', avgLow: 'Moving average below limit', outlier: 'Possible outlier',
    offlineReady: 'Ready to work offline', search: 'Search', all: 'All', chartAvg: '28-day average per mix',
    aboutVer: 'MixOra Go - web v0.1', brand: 'App name', brandSubT: 'Subtitle', accentT: 'Accent color'
  }
};
function t(k) { return (STR[S.lang] && STR[S.lang][k]) || STR.en[k] || k; }

// ---------- helpers ----------
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function bdiAr(s) { return '<bdi>' + esc(s) + '</bdi>'; }
function bdiLtr(s) { return '<bdi dir="ltr">' + esc(s) + '</bdi>'; }
function uid() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function nowIso() { return new Date().toISOString(); }
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(dateStr, n) { const d = new Date(dateStr + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function fmtNum(x, dp) { if (x == null || !isFinite(x)) return '-'; return Number(x).toFixed(dp == null ? 1 : dp); }
function fmtStrength(mpa) { if (mpa == null || !isFinite(mpa)) return '-'; return S.strengthUnit === 'kgcm2' ? fmtNum(mpa * KGCM2_PER_MPA, 0) : fmtNum(mpa, 1); }
function strengthUnitLabel() { return S.strengthUnit === 'kgcm2' ? t('kgcm2') : t('mpa'); }
function loadUnitLabel() { return S.loadUnit === 'ton' ? t('ton') : t('kn'); }
function loadToKn(v) { return S.loadUnit === 'ton' ? v * KN_PER_TON : v; }
function knToLoad(kn) { return S.loadUnit === 'ton' ? kn / KN_PER_TON : kn; }
function gradeMpa(mix) { const g = parseFloat(mix && mix.grade); return isFinite(g) ? g : null; }
function dueDateFor(setDate, age) { return addDays(setDate, age); }

// ---------- IndexedDB ----------
let _db = null;
function dbOpen() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(DB_NAME, DB_VER);
    rq.onupgradeneeded = e => {
      const db = e.target.result;
      TABLES.forEach(name => { if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' }); });
    };
    rq.onsuccess = e => { _db = e.target.result; res(_db); };
    rq.onerror = () => rej(rq.error);
  });
}
function tx(store, mode, fn) {
  return new Promise((res, rej) => {
    const t2 = _db.transaction(store, mode), os = t2.objectStore(store), out = fn(os);
    t2.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined);
    t2.onerror = () => rej(t2.error);
  });
}
const dbAll = store => new Promise((res, rej) => { const rq = _db.transaction(store).objectStore(store).getAll(); rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error); });
const dbPut = (store, rec) => new Promise((res, rej) => { const t2 = _db.transaction(store, 'readwrite'); t2.objectStore(store).put(rec); t2.oncomplete = () => res(rec); t2.onerror = () => rej(t2.error); });
const dbDel = (store, id) => new Promise((res, rej) => { const t2 = _db.transaction(store, 'readwrite'); t2.objectStore(store).delete(id); t2.oncomplete = () => res(); t2.onerror = () => rej(t2.error); });

// ---------- toast + modal ----------
function toast(msg) {
  const root = $('#toastRoot'); const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg; root.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function openModal(html) {
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-ov"><div class="modal-box">' + html + '</div></div>';
  $('.modal-ov', root).addEventListener('click', e => { if (e.target.classList.contains('modal-ov')) closeModal(); });
  return $('.modal-box', root);
}
function closeModal() { $('#modalRoot').innerHTML = ''; }
function confirmDlg(msg) {
  return new Promise(res => {
    const box = openModal('<h3>' + esc(msg) + '</h3><div class="row-actions"><button class="btn danger" id="cfYes">' + t('del') + '</button><button class="btn sec" id="cfNo">' + t('cancel') + '</button></div>');
    $('#cfYes', box).onclick = () => { closeModal(); res(true); };
    $('#cfNo', box).onclick = () => { closeModal(); res(false); };
  });
}

// ---------- domain: evaluation + diagnosis ----------
function specCode(set, sp) { return set.label + '-' + sp.age_days + 'd-' + sp.n; }
function groupByAge(specs) { const m = {}; specs.forEach(sp => { (m[sp.age_days] = m[sp.age_days] || []).push(sp); }); return m; }
function groupStrengths(list) { return list.map(sp => sp.strength_mpa).filter(v => v != null && isFinite(v)); }
function avg(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null; }

function evalSet(specs, mix) {
  const g = gradeMpa(mix), e = S.ecp, findings = [];
  const groups = groupByAge(specs);
  let status = 'pending', tested = 0, total = specs.length;
  Object.keys(groups).forEach(age => {
    const vals = groups[age].map(sp => sp.strength_mpa);
    tested += vals.filter(v => v != null).length;
  });
  if (!g || !tested) return { status: tested ? 'pending' : 'pending', findings, tested, total };
  status = 'pass';
  Object.keys(groups).forEach(age => {
    if (parseInt(age) < 28) return; // acceptance is judged on 28-day results only
    const list = groups[age].filter(sp => sp.strength_mpa != null).sort((a, b) => a.n - b.n);
    const vals = list.map(sp => sp.strength_mpa);
    if (!vals.length) return;
    if (vals.length < e.minSpecimens) findings.push({ key: 'minSpecimens', age, note: vals.length + ' < ' + e.minSpecimens });
    vals.forEach(v => {
      if (v < g * e.outlierRatio) { findings.push({ key: 'outlier', age, note: fmtStrength(v) + ' ' + strengthUnitLabel() }); status = 'fail'; }
      else if (v < g * e.singleTestMinRatio) { findings.push({ key: 'singleLow', age, note: fmtStrength(v) + ' ' + strengthUnitLabel() }); status = 'fail'; }
    });
    for (let i = 0; i + e.movingAvgCount <= vals.length; i++) {
      const w = vals.slice(i, i + e.movingAvgCount);
      if (avg(w) < g * e.movingAvgMinRatio) { findings.push({ key: 'avgLow', age, note: fmtStrength(avg(w)) + ' ' + strengthUnitLabel() }); status = 'fail'; break; }
    }
  });
  if (tested < total) status = 'pending';
  return { status, findings, tested, total };
}

function diagnose(specs, mix) {
  const out = [], groups = groupByAge(specs);
  Object.keys(groups).forEach(age => {
    const vals = groupStrengths(groups[age]);
    if (vals.length >= 2) {
      const a = avg(vals), mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
      if (a && (mx - mn) / a > 0.10) out.push('diagSpread');
    }
  });
  if (mix) {
    const wc = parseFloat(mix.wc), cem = parseFloat(mix.cement_kg);
    if (isFinite(wc) && wc > 0.55) out.push('diagWc');
    if (isFinite(cem) && cem > 0 && cem < 250) out.push('diagCement');
    const g = gradeMpa(mix);
    const v7 = groups[7] ? avg(groupStrengths(groups[7])) : null;
    const v28 = groups[28] ? avg(groupStrengths(groups[28])) : null;
    if (v7 && v28 && v28 < v7 * 1.25) out.push('diagGain');
    if (v28 && g && v28 < g) out.push('diagBelow');
  }
  return out;
}

function summarizeFindings(findings) {
  const by = {};
  findings.forEach(f => { const k = f.key; by[k] = by[k] || { ages: new Set(), count: 0 }; by[k].ages.add(f.age); by[k].count++; });
  return Object.keys(by).map(k => t(k) + (by[k].count > 1 ? ' ×' + by[k].count : '') + ' (' + Array.from(by[k].ages).map(a => a + 'd').join('، ') + ')');
}

// ---------- data ops ----------
async function createSet(rec) {
  const set = Object.assign({ id: uid(), created_at: nowIso(), updated_at: nowIso() }, rec);
  await dbPut('sets', set);
  const count = parseInt(set.cast_count) || 6;
  const specs = [];
  let n7 = 0, n28 = count;
  if (count >= 4) { n7 = Math.floor(count / 2); n28 = count - n7; }
  for (let i = 1; i <= n7; i++) specs.push(mkSpec(set.id, 7, i));
  for (let i = 1; i <= n28; i++) specs.push(mkSpec(set.id, 28, i));
  for (const sp of specs) await dbPut('specimens', sp);
  return set;
}
function mkSpec(set_id, age, n) {
  return { id: uid(), set_id, age_days: age, n, dims_mm: 150, area_mm2: 150 * 150, load_kn: null, strength_mpa: null, created_at: nowIso(), updated_at: nowIso() };
}
async function setWithDetails(setId) {
  const [sets, mixes, specs] = await Promise.all([dbAll('sets'), dbAll('mixes'), dbAll('specimens')]);
  const set = sets.find(s => s.id === setId);
  return { set, mix: mixes.find(m => m.id === (set && set.mix_id)), specs: specs.filter(s => s.set_id === setId).sort((a, b) => a.age_days - b.age_days || a.n - b.n) };
}
async function deleteSetDeep(setId) {
  const specs = await dbAll('specimens');
  for (const sp of specs.filter(s => s.set_id === setId)) await dbDel('specimens', sp.id);
  await dbDel('sets', setId);
}

// ---------- KPIs ----------
async function computeKpis() {
  const [sets, mixes, specs] = await Promise.all([dbAll('sets'), dbAll('mixes'), dbAll('specimens')]);
  const tested = specs.filter(s => s.strength_mpa != null).length;
  let pass = 0, evald = 0; const perMix = {};
  sets.forEach(set => {
    const mix = mixes.find(m => m.id === set.mix_id);
    const sp = specs.filter(s => s.set_id === set.id);
    const ev = evalSet(sp, mix);
    if (ev.tested) { evald++; if (ev.status !== 'fail') pass++; }
    if (mix) {
      const g28 = sp.filter(s => s.age_days === 28 && s.strength_mpa != null).map(s => s.strength_mpa);
      if (g28.length) {
        perMix[mix.id] = perMix[mix.id] || { name: mix.name, vals: [] };
        perMix[mix.id].vals.push(avg(g28));
      }
    }
  });
  const avg28all = []; Object.keys(perMix).forEach(k => { const p = perMix[k]; p.avg = avg(p.vals); if (p.avg != null) avg28all.push(p.avg); });
  return { totalSets: sets.length, totalSpecs: specs.length, tested, passRate: evald ? Math.round(pass * 100 / evald) : null, perMix, avg28: avg(avg28all) };
}
function dueLists(sets, specs) {
  const today = todayStr(), due = [], upcoming = [];
  const testedIds = new Set(specs.filter(s => s.strength_mpa != null).map(s => s.id));
  sets.forEach(set => {
    [7, 28].forEach(age => {
      const group = specs.filter(s => s.set_id === set.id && s.age_days === age);
      if (!group.length) return;
      const allTested = group.every(s => testedIds.has(s.id));
      if (allTested) return;
      const d = dueDateFor(set.date, age);
      if (d <= today) due.push({ set, age, due: d, remaining: group.filter(s => !testedIds.has(s.id)).length });
      else if (addDays(today, 7) >= d) upcoming.push({ set, age, due: d, remaining: group.filter(s => !testedIds.has(s.id)).length });
    });
  });
  due.sort((a, b) => a.due < b.due ? -1 : 1); upcoming.sort((a, b) => a.due < b.due ? -1 : 1);
  return { due, upcoming };
}

// ---------- shell + theme/lang ----------
let VIEW = { tab: 'home', param: null };
function applyShell() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--accent', S.accent);
  document.documentElement.style.setProperty('--accent2', S.accent2);
  const theme = S.theme === 'auto' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.theme;
  document.documentElement.dataset.theme = theme;
  $('#brandName').textContent = S.brandTitle;
  $('#brandSub').textContent = S.brandSub;
  $('#langBtn').textContent = S.lang === 'ar' ? 'EN' : 'ع';
  renderNav();
}
function renderNav() {
  const svg = (p) => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  const tabs = [
    ['home', svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'), t('home')],
    ['sets', svg('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>'), t('sets')],
    ['mixes', svg('<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>'), t('mixes')],
    ['calc', svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 7h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'), t('calc')],
    ['more', svg('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>'), t('more')]
  ];
  $('#bottomnav').innerHTML = tabs.map(x =>
    '<button data-tab="' + x[0] + '" class="' + (VIEW.tab === x[0] || (VIEW.tab === 'setDetail' && x[0] === 'sets') ? 'on' : '') + '"><span class="ico">' + x[1] + '</span><span>' + x[2] + '</span></button>').join('');
  $$('#bottomnav button').forEach(b => b.onclick = () => go(b.dataset.tab));
}
function go(tab, param) { VIEW = { tab, param: param || null }; renderNav(); render(); window.scrollTo(0, 0); }

// ---------- views ----------
async function render() {
  const main = $('#main');
  if (VIEW.tab === 'home') return renderHome(main);
  if (VIEW.tab === 'sets') return renderSets(main);
  if (VIEW.tab === 'setDetail') return renderSetDetail(main, VIEW.param);
  if (VIEW.tab === 'mixes') return renderMixes(main);
  if (VIEW.tab === 'calc') return renderCalc(main);
  if (VIEW.tab === 'more') return renderMore(main);
}

async function renderHome(main) {
  const [sets, specs] = await Promise.all([dbAll('sets'), dbAll('specimens')]);
  const k = await computeKpis();
  const { due, upcoming } = dueLists(sets, specs);
  let html = '<div class="kpis">'
    + kpi(fmtNum(k.totalSets, 0), t('totalSets')) + kpi(k.tested + '/' + k.totalSpecs, t('tested'))
    + kpi(k.avg28 != null ? fmtStrength(k.avg28) : '-', t('avg28') + (k.avg28 != null ? ' ' + strengthUnitLabel() : '')) + '</div>';
  html += '<div class="card"><h2>' + t('dueToday') + '</h2>';
  if (!due.length) html += '<div class="empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5.5-6.5"/></svg><br>' + t('noDue') + '</div>';
  due.forEach(d => {
    html += '<div class="list-item tap" data-set="' + d.set.id + '"><div class="li-main"><div class="li-title">' + bdiAr(d.set.label) + ' <span class="badge warn">' + d.age + ' ' + t('days') + '</span></div>'
      + '<div class="li-sub">' + bdiAr(d.set.project || '') + ' · ' + bdiLtr(d.due) + ' · ' + d.remaining + ' ⏳</div></div><span>›</span></div>';
  });
  html += '</div><div class="card"><h2>' + t('upcoming') + '</h2>';
  if (!upcoming.length) html += '<div class="empty">' + t('noUpcoming') + '</div>';
  upcoming.forEach(d => {
    html += '<div class="list-item tap" data-set="' + d.set.id + '"><div class="li-main"><div class="li-title">' + bdiAr(d.set.label) + ' <span class="badge info">' + d.age + ' ' + t('days') + '</span></div>'
      + '<div class="li-sub">' + bdiLtr(d.due) + '</div></div><span>›</span></div>';
  });
  html += '</div><button class="btn block" id="hmNew">' + t('newSet') + '</button>';
  main.innerHTML = html;
  $('#hmNew').onclick = () => setForm();
  $$('.list-item[data-set]', main).forEach(el => el.onclick = () => go('setDetail', el.dataset.set));
}
function kpi(big, small) { return '<div class="kpi"><div class="big">' + big + '</div><small>' + small + '</small></div>'; }

async function renderSets(main) {
  const [sets, mixes, specs] = await Promise.all([dbAll('sets'), dbAll('mixes'), dbAll('specimens')]);
  sets.sort((a, b) => (b.date + (b.created_at || '')).localeCompare(a.date + (a.created_at || '')));
  let html = '<div class="row-actions" style="margin:0 0 12px"><button class="btn" id="stNew">' + t('newSet') + '</button><input id="stQ" placeholder="' + t('search') + '" style="flex:1;margin:0"></div>';
  html += '<div class="note" style="margin-bottom:8px">' + t('evalAdvisory') + '</div><div id="stList"></div>';
  main.innerHTML = html;
  $('#stNew').onclick = () => setForm();
  const draw = q => {
    const list = sets.filter(s => !q || (s.label + ' ' + (s.project || '')).toLowerCase().includes(q.toLowerCase()));
    let h = '';
    if (!list.length) h = '<div class="empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/></svg><br>' + t('noData') + '<br>' + t('tapNew') + '</div>';
    list.forEach(set => {
      const mix = mixes.find(m => m.id === set.mix_id);
      const sp = specs.filter(s => s.set_id === set.id);
      const ev = evalSet(sp, mix);
      const badge = ev.status === 'pass' ? '<span class="badge ok">' + t('pass') + '</span>' : ev.status === 'fail' ? '<span class="badge bad">' + t('fail') + '</span>' : '<span class="badge mut">' + t('pending') + '</span>';
      h += '<div class="list-item tap" data-set="' + set.id + '"><div class="li-main"><div class="li-title">' + bdiAr(set.label) + ' ' + badge + '</div>'
        + '<div class="li-sub">' + bdiLtr(set.date) + ' · ' + bdiAr(mix ? mix.name : '-') + ' · ' + bdiAr(set.project || '') + ' · ' + ev.tested + '/' + ev.total + '</div></div><span>›</span></div>';
    });
    $('#stList').innerHTML = h;
    $$('#stList .list-item').forEach(el => el.onclick = () => go('setDetail', el.dataset.set));
  };
  draw('');
  $('#stQ').oninput = e => draw(e.target.value);
}

function setForm(existing) {
  dbAll('mixes').then(mixes => {
    const e = existing || {};
    const opts = '<option value="">-</option>' + mixes.map(m => '<option value="' + m.id + '"' + (e.mix_id === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>').join('');
    const box = openModal('<h3>' + (existing ? t('edit') : t('newSet')) + '</h3>'
      + '<label>' + t('label') + ' <span class="req">*</span></label><input id="sfLabel" value="' + esc(e.label || '') + '" placeholder="P1-S1">'
      + '<div class="grid2"><div><label>' + t('date') + ' <span class="req">*</span></label><input id="sfDate" type="date" value="' + esc(e.date || todayStr()) + '"></div>'
      + '<div><label>' + t('count') + '</label><input id="sfCount" type="number" inputmode="numeric" value="' + esc(e.cast_count || 6) + '"' + (existing ? ' disabled' : '') + '></div></div>'
      + '<label>' + t('mix') + '</label><select id="sfMix">' + opts + '</select>'
      + '<label>' + t('project') + '</label><input id="sfProj" value="' + esc(e.project || '') + '">'
      + '<label>' + t('notes') + '</label><input id="sfNotes" value="' + esc(e.notes || '') + '">'
      + '<div class="row-actions"><button class="btn" id="sfSave">' + t('save') + '</button><button class="btn sec" id="sfCancel">' + t('cancel') + '</button></div>');
    $('#sfCancel', box).onclick = closeModal;
    $('#sfSave', box).onclick = async () => {
      const label = $('#sfLabel', box).value.trim(), date = $('#sfDate', box).value;
      if (!label || !date) { toast(t('fillRequired')); return; }
      if (existing) {
        Object.assign(existing, { label, date, mix_id: $('#sfMix', box).value || null, project: $('#sfProj', box).value.trim(), notes: $('#sfNotes', box).value.trim(), updated_at: nowIso() });
        await dbPut('sets', existing);
      } else {
        await createSet({ label, date, mix_id: $('#sfMix', box).value || null, project: $('#sfProj', box).value.trim(), notes: $('#sfNotes', box).value.trim(), cast_count: parseInt($('#sfCount', box).value) || 6 });
      }
      closeModal(); toast(t('saved')); render();
    };
  });
}

// ---------- set detail ----------
async function renderSetDetail(main, setId) {
  const { set, mix, specs } = await setWithDetails(setId);
  if (!set) { go('sets'); return; }
  const ev = evalSet(specs, mix), g = gradeMpa(mix);
  const diags = diagnose(specs, mix);
  const badge = ev.status === 'pass' ? '<span class="badge ok">' + t('pass') + '</span>' : ev.status === 'fail' ? '<span class="badge bad">' + t('fail') + '</span>' : '<span class="badge mut">' + t('pending') + '</span>';
  let html = '<div class="row-actions noprint" style="margin:0 0 12px"><button class="btn sec small" id="sdBack">‹ ' + t('back') + '</button>'
    + '<button class="btn sec small" id="sdEdit">' + t('edit') + '</button><button class="btn danger small" id="sdDel">' + t('del') + '</button></div>';
  html += '<div class="card"><h2>' + bdiAr(set.label) + ' ' + badge + '</h2><div class="note" style="margin-bottom:6px">' + t('evalAdvisory') + '</div><div class="note">'
    + bdiLtr(set.date) + ' · ' + bdiAr(mix ? mix.name : '-') + (g ? ' (' + fmtStrength(g) + ' ' + strengthUnitLabel() + ')' : '')
    + (set.project ? ' · ' + bdiAr(set.project) : '') + (set.notes ? '<br>' + bdiAr(set.notes) : '') + '</div></div>';
  html += '<div class="card"><h3>' + t('enterResults') + ' <span class="badge mut">' + ev.tested + '/' + ev.total + '</span></h3><div class="tbl"><table><thead><tr>'
    + '<th>' + t('label') + '</th><th class="n">' + t('load') + ' (' + loadUnitLabel() + ')</th><th class="n">' + t('strength') + ' (' + strengthUnitLabel() + ')</th></tr></thead><tbody>';
  specs.forEach(sp => {
    const code = specCode(set, sp);
    const loadDisp = sp.load_kn != null ? fmtNum(knToLoad(sp.load_kn), 2) : '';
    html += '<tr><td>' + bdiLtr(code) + '</td>'
      + '<td class="n"><input type="number" inputmode="decimal" step="any" data-spec="' + sp.id + '" value="' + loadDisp + '" placeholder="-" style="width:96px;text-align:center"></td>'
      + '<td class="n"><bdi dir="ltr">' + fmtStrength(sp.strength_mpa) + '</bdi></td></tr>';
  });
  html += '</tbody></table></div><div class="msg info noprint">' + t('area') + ': 150×150 = 22500 mm² · ' + t('load') + ': ' + loadUnitLabel() + '</div></div>';
  const groups = groupByAge(specs);
  html += '<div class="card"><h3>' + t('evalTitle') + ' <span class="badge warn">' + t('unverified') + '</span></h3>';
  Object.keys(groups).forEach(age => {
    const vals = groupStrengths(groups[age]);
    if (!vals.length) return;
    html += '<div class="note">' + bdiLtr(age + 'd') + ': ' + t('avg28').split(' ')[0] + ' <bdi dir="ltr">' + fmtStrength(avg(vals)) + ' ' + strengthUnitLabel() + '</bdi> (' + vals.length + ')</div>';
  });
  if (!ev.findings.length && ev.tested) html += '<div class="msg ok">✓</div>';
  summarizeFindings(ev.findings).forEach(line => { html += '<div class="msg warn">' + esc(line) + '</div>'; });
  html += '<div class="msg warn">' + t('ecpNote') + '</div></div>';
  html += '<div class="card"><h3>' + t('diagnosis') + '</h3>';
  if (!diags.length) html += '<div class="note">' + t('diagNone') + '</div>';
  else html += '<ul class="diag">' + diags.map(d => '<li>' + t(d) + '</li>').join('') + '</ul>';
  html += '</div>';
  html += '<div class="row-actions noprint"><button class="btn" id="sdReport">' + t('report') + '</button></div>';
  main.innerHTML = html;
  $('#sdBack').onclick = () => go('sets');
  $('#sdEdit').onclick = () => setForm(set);
  $('#sdDel').onclick = async () => { if (await confirmDlg(t('confirmDelete'))) { await deleteSetDeep(set.id); toast(t('deleted')); go('sets'); } };
  $('#sdReport').onclick = () => reportView(set, mix, specs, ev, diags);
  $$('input[data-spec]', main).forEach(inp => {
    inp.onchange = async () => {
      const sp = specs.find(x => x.id === inp.dataset.spec);
      const v = parseFloat(inp.value);
      if (inp.value.trim() === '' || !isFinite(v) || v <= 0) { sp.load_kn = null; sp.strength_mpa = null; }
      else { sp.load_kn = loadToKn(v); sp.strength_mpa = sp.load_kn * 1000 / (sp.area_mm2 || 22500); }
      sp.updated_at = nowIso();
      await dbPut('specimens', sp);
      renderSetDetail(main, setId);
    };
  });
}

// ---------- report ----------
async function reportView(set, mix, specs, ev, diags) {
  const g = gradeMpa(mix);
  const groups = groupByAge(specs);
  let rows = '';
  specs.forEach(sp => {
    rows += '<tr><td>' + esc(specCode(set, sp)) + '</td><td class="n">' + bdiLtr(sp.age_days + '') + '</td>'
      + '<td class="n">' + (sp.load_kn != null ? bdiLtr(fmtNum(sp.load_kn, 1)) : '-') + '</td>'
      + '<td class="n">' + (sp.strength_mpa != null ? bdiLtr(fmtNum(sp.strength_mpa, 2)) : '-') + '</td>'
      + '<td class="n">' + (sp.strength_mpa != null ? bdiLtr(fmtNum(sp.strength_mpa * KGCM2_PER_MPA, 0)) : '-') + '</td></tr>';
  });
  let avgs = '';
  Object.keys(groups).forEach(age => {
    const vals = groupStrengths(groups[age]);
    if (vals.length) avgs += '<tr><td class="n">' + bdiLtr(age + '') + '</td><td class="n">' + bdiLtr(fmtNum(avg(vals), 2)) + '</td><td class="n">' + bdiLtr(fmtNum(avg(vals) * KGCM2_PER_MPA, 0)) + '</td></tr>';
  });
  const evalTxt = ev.findings.length ? summarizeFindings(ev.findings).join(' · ') : (ev.tested ? t('pass') + ' (' + t('unverified') + ')' : t('pending'));
  const diagTxt = diags.length ? diags.map(d => t(d)).join(' · ') : t('diagNone');
  const box = openModal(
    '<div class="report-doc"><div class="rep-head"><div class="rep-title">' + esc(S.brandTitle) + '</div>'
    + '<div class="rep-meta">' + t('report') + ' - ' + esc(set.label) + '</div></div>'
    + '<div class="tbl"><table><tbody>'
    + '<tr><th>' + t('date') + '</th><td>' + esc(set.date) + '</td><th>' + t('mix') + '</th><td>' + esc(mix ? mix.name : '-') + '</td></tr>'
    + '<tr><th>' + t('project') + '</th><td>' + esc(set.project || '-') + '</td><th>' + t('target') + '</th><td>' + (g ? bdiLtr(fmtNum(g, 1) + ' MPa / ' + fmtNum(g * KGCM2_PER_MPA, 0) + ' kg/cm²') : '-') + '</td></tr>'
    + (mix ? '<tr><th>' + t('cement') + '</th><td>' + esc(mix.cement_kg || '-') + '</td><th>w/c</th><td>' + esc(mix.wc || '-') + '</td></tr>' : '')
    + '</tbody></table></div>'
    + '<div class="tbl"><table><thead><tr><th>' + t('label') + '</th><th class="n">' + t('age') + '</th><th class="n">kN</th><th class="n">MPa</th><th class="n">kg/cm²</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
    + '<h3>' + t('avg28').split(' ')[0] + '</h3><div class="tbl"><table><thead><tr><th class="n">' + t('age') + '</th><th class="n">MPa</th><th class="n">kg/cm²</th></tr></thead><tbody>' + avgs + '</tbody></table></div>'
    + '<h3>' + t('evalTitle') + '</h3><div class="msg warn">' + esc(evalTxt) + '</div><div class="msg warn">' + t('ecpNote') + '</div>'
    + '<h3>' + t('diagnosis') + '</h3><p>' + esc(diagTxt) + '</p>'
    + '<div class="rep-sig"><div>QC<br><br>________</div><div>Lab<br><br>________</div><div>PM<br><br>________</div></div></div>'
    + '<div class="row-actions noprint" style="margin-top:14px"><button class="btn" id="rpPrint">' + t('print') + '</button><button class="btn sec" id="rpShare">' + t('share') + '</button><button class="btn sec" id="rpClose">' + t('close') + '</button></div>');
  $('#rpClose', box).onclick = closeModal;
  $('#rpPrint', box).onclick = () => window.print();
  const summary = S.brandTitle + ' - ' + set.label + ' (' + set.date + ')\n' + (mix ? mix.name + ' ' : '') + evalTxt;
  $('#rpShare', box).onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: set.label, text: summary }); } catch (e) {} }
    else { try { await navigator.clipboard.writeText(summary); toast(t('copied')); } catch (e) { toast(t('shareNo')); } }
  };
}

// ---------- mixes ----------
async function renderMixes(main) {
  const [mixes, specs, sets] = await Promise.all([dbAll('mixes'), dbAll('specimens'), dbAll('sets')]);
  mixes.sort((a, b) => a.name.localeCompare(b.name));
  let html = '<div class="row-actions" style="margin:0 0 12px"><button class="btn" id="mxNew">' + t('newMix') + '</button></div>';
  if (!mixes.length) html += '<div class="empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></svg><br>' + t('noData') + '<br>' + t('tapNew') + '</div>';
  mixes.forEach(m => {
    const g = gradeMpa(m);
    const setIds = sets.filter(s => s.mix_id === m.id).map(s => s.id);
    const v28 = specs.filter(sp => setIds.includes(sp.set_id) && sp.age_days === 28 && sp.strength_mpa != null).map(sp => sp.strength_mpa);
    html += '<div class="list-item"><div class="li-main"><div class="li-title">' + bdiAr(m.name) + (g ? ' <span class="badge info">' + bdiLtr(fmtNum(g, 1)) + ' MPa</span>' : '') + '</div>'
      + '<div class="li-sub">w/c ' + esc(m.wc || '-') + ' · ' + esc(m.cement_kg || '-') + ' kg'
      + (v28.length ? ' · 28d ' + bdiLtr(fmtStrength(avg(v28)) + ' ' + strengthUnitLabel()) + ' (' + v28.length + ')' : '') + '</div>'
      + '<div class="row-actions"><button class="btn sec small" data-edit="' + m.id + '">' + t('edit') + '</button><button class="btn danger small" data-del="' + m.id + '">' + t('del') + '</button></div></div></div>';
  });
  main.innerHTML = html;
  $('#mxNew').onclick = () => mixForm();
  $$('[data-edit]', main).forEach(b => b.onclick = () => mixForm(mixes.find(m => m.id === b.dataset.edit)));
  $$('[data-del]', main).forEach(b => b.onclick = async () => {
    if (await confirmDlg(t('confirmDelete'))) { await dbDel('mixes', b.dataset.del); toast(t('deleted')); render(); }
  });
}
function mixForm(existing) {
  const e = existing || {};
  const box = openModal('<h3>' + (existing ? t('edit') : t('newMix')) + '</h3>'
    + '<label>' + t('mix') + ' <span class="req">*</span></label><input id="mfName" value="' + esc(e.name || '') + '" placeholder="C35-A">'
    + '<div class="grid2"><div><label>' + t('target') + ' (MPa) <span class="req">*</span></label><input id="mfGrade" type="number" inputmode="decimal" step="any" value="' + esc(e.grade || '') + '"></div>'
    + '<div><label>w/c</label><input id="mfWc" type="number" inputmode="decimal" step="any" value="' + esc(e.wc || '') + '"></div></div>'
    + '<div class="grid2"><div><label>' + t('cement') + '</label><input id="mfCem" type="number" inputmode="decimal" step="any" value="' + esc(e.cement_kg || '') + '"></div>'
    + '<div><label>' + t('water') + '</label><input id="mfWat" type="number" inputmode="decimal" step="any" value="' + esc(e.water_l || '') + '"></div></div>'
    + '<div class="grid2"><div><label>' + t('sand') + '</label><input id="mfSand" type="number" inputmode="decimal" step="any" value="' + esc(e.sand_kg || '') + '"></div>'
    + '<div><label>' + t('gravel') + '</label><input id="mfGravel" type="number" inputmode="decimal" step="any" value="' + esc(e.gravel_kg || '') + '"></div></div>'
    + '<label>' + t('admix') + '</label><input id="mfAdmix" type="number" inputmode="decimal" step="any" value="' + esc(e.admixture_ml || '') + '">'
    + '<label>' + t('notes') + '</label><input id="mfNotes" value="' + esc(e.notes || '') + '">'
    + '<div class="row-actions"><button class="btn" id="mfSave">' + t('save') + '</button><button class="btn sec" id="mfCancel">' + t('cancel') + '</button></div>');
  $('#mfCancel', box).onclick = closeModal;
  $('#mfSave', box).onclick = async () => {
    const name = $('#mfName', box).value.trim(), grade = parseFloat($('#mfGrade', box).value);
    if (!name || !isFinite(grade)) { toast(t('fillRequired')); return; }
    const rec = existing || { id: uid(), created_at: nowIso() };
    Object.assign(rec, {
      name, grade,
      wc: numOrNull($('#mfWc', box).value), cement_kg: numOrNull($('#mfCem', box).value), water_l: numOrNull($('#mfWat', box).value),
      sand_kg: numOrNull($('#mfSand', box).value), gravel_kg: numOrNull($('#mfGravel', box).value), admixture_ml: numOrNull($('#mfAdmix', box).value),
      notes: $('#mfNotes', box).value.trim(), updated_at: nowIso()
    });
    await dbPut('mixes', rec); closeModal(); toast(t('saved')); render();
  };
}
function numOrNull(v) { const x = parseFloat(v); return isFinite(x) ? x : null; }

// ---------- calculator ----------
async function renderCalc(main) {
  const mixes = await dbAll('mixes');
  mixes.sort((a, b) => a.name.localeCompare(b.name));
  const opts = '<option value="">-</option>' + mixes.map(m => '<option value="' + m.id + '">' + esc(m.name) + '</option>').join('');
  main.innerHTML = '<div class="card"><h2>' + t('calc') + '</h2>'
    + '<label>' + t('mix') + ' <span class="req">*</span></label><select id="clMix">' + opts + '</select>'
    + '<label>' + t('batchVol') + ' <span class="req">*</span></label><input id="clVol" type="number" inputmode="decimal" step="any" placeholder="12">'
    + '<div id="clOut"></div></div>';
  const out = () => {
    const m = mixes.find(x => x.id === $('#clMix').value), vol = parseFloat($('#clVol').value);
    if (!m || !isFinite(vol) || vol <= 0) { $('#clOut').innerHTML = ''; return; }
    const rows = [['cement', m.cement_kg, 'kg'], ['water', m.water_l, 'L'], ['sand', m.sand_kg, 'kg'], ['gravel', m.gravel_kg, 'kg'], ['admix', m.admixture_ml, 'ml']];
    const setsN = Math.max(1, Math.ceil(vol / (S.m3PerSet || 80)));
    const cubesN = setsN * (S.cubesPerSet || 6);
    let h = '<h3>' + t('materials') + ' · ' + bdiLtr(fmtNum(vol, 2)) + ' m³</h3><div class="tbl"><table><tbody>';
    rows.forEach(r => { h += '<tr><th>' + t(r[0]) + '</th><td class="n">' + (r[1] != null ? bdiLtr(fmtNum(r[1] * vol, 0) + ' ' + r[2]) : '-') + '</td></tr>'; });
    h += '</tbody></table></div>'
      + '<div class="kpis" style="margin-top:10px">' + kpi(setsN, t('neededSets')) + kpi(cubesN, t('neededCubes')) + kpi(bdiLtr(S.m3PerSet + ' m³'), t('all')) + '</div>'
      + '<div class="msg warn">' + t('ecpNote') + '</div>';
    $('#clOut').innerHTML = h;
  };
  $('#clMix').onchange = out; $('#clVol').oninput = out;
}

// ---------- more: KPIs, settings, sync ----------
async function renderMore(main) {
  const k = await computeKpis();
  let html = '<div class="card"><h2>' + t('kpis') + '</h2><div class="kpis">'
    + kpi(fmtNum(k.totalSets, 0), t('totalSets')) + kpi(k.tested + '/' + k.totalSpecs, t('tested'))
    + kpi(k.passRate != null ? k.passRate + '%' : '-', t('passRate')) + '</div>'
    + '<h3>' + t('chartAvg') + '</h3><canvas class="chart" id="kpiChart" width="600" height="220"></canvas></div>';
  html += '<div class="card"><h2>' + t('sync') + '</h2><div class="note">' + t('importQ') + '</div>'
    + '<div class="row-actions"><button class="btn" id="syExport">' + t('export') + '</button><button class="btn sec" id="syImportBtn">' + t('import') + '</button></div>'
    + '<input type="file" id="syFile" accept=".json,application/json" style="display:none"></div>';
  html += '<div class="card"><h2>' + t('settings') + '</h2>'
    + '<label>' + t('language') + '</label><select id="stLang"><option value="ar"' + (S.lang === 'ar' ? ' selected' : '') + '>العربية</option><option value="en"' + (S.lang === 'en' ? ' selected' : '') + '>English</option></select>'
    + '<label>' + t('theme') + '</label><select id="stTheme"><option value="auto"' + (S.theme === 'auto' ? ' selected' : '') + '>' + t('auto') + '</option><option value="light"' + (S.theme === 'light' ? ' selected' : '') + '>' + t('light') + '</option><option value="dark"' + (S.theme === 'dark' ? ' selected' : '') + '>' + t('dark') + '</option></select>'
    + '<label>' + t('units') + '</label><div class="grid2"><select id="stSU"><option value="kgcm2"' + (S.strengthUnit === 'kgcm2' ? ' selected' : '') + '>' + t('kgcm2') + '</option><option value="mpa"' + (S.strengthUnit === 'mpa' ? ' selected' : '') + '>' + t('mpa') + '</option></select>'
    + '<select id="stLU"><option value="ton"' + (S.loadUnit === 'ton' ? ' selected' : '') + '>' + t('ton') + '</option><option value="kn"' + (S.loadUnit === 'kn' ? ' selected' : '') + '>' + t('kn') + '</option></select></div>'
    + '<h3>' + t('brand') + '</h3><div class="grid2"><div><label>' + t('brand') + '</label><input id="stBrand" value="' + esc(S.brandTitle) + '"></div>'
    + '<div><label>' + t('brandSubT') + '</label><input id="stBrandSub" value="' + esc(S.brandSub) + '"></div></div>'
    + '<label>' + t('accentT') + '</label><input id="stAccent" type="color" value="' + esc(S.accent) + '" style="padding:4px;height:52px">'
    + '<h3>' + t('ecpTitle') + ' <span class="badge warn">' + t('unverified') + '</span></h3><div class="msg warn">' + t('ecpNote') + '</div>'
    + '<div class="grid2"><div><label>singleTestMinRatio</label><input id="ecS" type="number" step="any" value="' + S.ecp.singleTestMinRatio + '"></div>'
    + '<div><label>movingAvgCount</label><input id="ecC" type="number" value="' + S.ecp.movingAvgCount + '"></div>'
    + '<div><label>movingAvgMinRatio</label><input id="ecM" type="number" step="any" value="' + S.ecp.movingAvgMinRatio + '"></div>'
    + '<div><label>outlierRatio</label><input id="ecO" type="number" step="any" value="' + S.ecp.outlierRatio + '"></div>'
    + '<div><label>minSpecimens</label><input id="ecN" type="number" value="' + S.ecp.minSpecimens + '"></div>'
    + '<div><label>m3 / set</label><input id="ecM3" type="number" value="' + S.m3PerSet + '"></div></div>'
    + '<div class="row-actions"><button class="btn" id="stSave">' + t('save') + '</button></div>'
    + '<div class="note" style="margin-top:12px">' + t('aboutVer') + '</div></div>';
  main.innerHTML = html;
  drawKpiChart($('#kpiChart'), k.perMix);
  $('#syExport').onclick = syncExport;
  $('#syImportBtn').onclick = () => $('#syFile').click();
  $('#syFile').onchange = e => { if (e.target.files[0]) syncImport(e.target.files[0]); e.target.value = ''; };
  $('#stSave').onclick = () => {
    S.lang = $('#stLang').value; S.theme = $('#stTheme').value;
    S.strengthUnit = $('#stSU').value; S.loadUnit = $('#stLU').value;
    S.brandTitle = $('#stBrand').value.trim() || 'MixOra Go'; S.brandSub = $('#stBrandSub').value.trim();
    S.accent = $('#stAccent').value || '#4f46e5';
    S.ecp = { singleTestMinRatio: parseFloat($('#ecS').value) || ECP_DEFAULTS.singleTestMinRatio, movingAvgCount: parseInt($('#ecC').value) || ECP_DEFAULTS.movingAvgCount, movingAvgMinRatio: parseFloat($('#ecM').value) || ECP_DEFAULTS.movingAvgMinRatio, outlierRatio: parseFloat($('#ecO').value) || ECP_DEFAULTS.outlierRatio, minSpecimens: parseInt($('#ecN').value) || ECP_DEFAULTS.minSpecimens };
    S.m3PerSet = parseInt($('#ecM3').value) || SET_DEFAULTS.m3PerSet;
    saveSettings(); applyShell(); toast(t('saved')); render();
  };
}
function drawKpiChart(cv, perMix) {
  if (!cv) return;
  const keys = Object.keys(perMix).filter(k => perMix[k].avg != null);
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
  if (!keys.length) return;
  const max = Math.max.apply(null, keys.map(k => perMix[k].avg)) * 1.15 || 1;
  const bw = Math.min(80, (cv.width - 40) / keys.length - 16);
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4f46e5';
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--mut').trim() || '#888';
  keys.forEach((k, i) => {
    const p = perMix[k], h = (p.avg / max) * (cv.height - 50);
    const x = 24 + i * (bw + 18), y = cv.height - 28 - h;
    ctx.fillStyle = accent; ctx.beginPath();
    const r = Math.min(8, bw / 2);
    ctx.moveTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.arcTo(x + bw, y, x + bw, y + r, r);
    ctx.lineTo(x + bw, cv.height - 28); ctx.lineTo(x, cv.height - 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ink; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(fmtNum(p.avg, 1), x + bw / 2, y - 6);
    ctx.fillText(p.name.slice(0, 10), x + bw / 2, cv.height - 10);
  });
}

// ---------- sync engine ----------
async function syncExport() {
  const tables = {};
  for (const name of TABLES) tables[name] = await dbAll(name);
  const payload = { app: SYNC_FILE_APP, version: SYNC_FILE_VER, exported_at: nowIso(), tables };
  downloadJson(payload, 'mixora-sync-' + todayStr() + '.json');
  toast(t('saved'));
}
function downloadJson(obj, fname) {
  const blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = fname;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function sameContent(a, b) {
  const strip = r => { const c = Object.assign({}, r); delete c.updated_at; return JSON.stringify(Object.keys(c).sort().map(k => [k, c[k]])); };
  return strip(a) === strip(b);
}
async function syncImport(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { toast(t('fileBad')); return; }
  if (!data || data.app !== SYNC_FILE_APP || !data.tables) { toast(t('fileBad')); return; }
  // 1) backup first
  const backup = {};
  for (const name of TABLES) backup[name] = await dbAll(name);
  downloadJson({ app: SYNC_FILE_APP, version: SYNC_FILE_VER, exported_at: nowIso(), note: 'auto-backup-before-import', tables: backup }, 'mixora-backup-before-import-' + todayStr() + '.json');
  // 2) merge: newer updated_at wins; both changed since lastSyncAt + different content => conflict
  const conflicts = []; let added = 0, updated = 0, skipped = 0;
  for (const name of TABLES) {
    const localRows = await dbAll(name), localMap = {};
    localRows.forEach(r => localMap[r.id] = r);
    for (const inc of (data.tables[name] || [])) {
      if (!inc || !inc.id) continue;
      const loc = localMap[inc.id];
      if (!loc) { await dbPut(name, inc); added++; continue; }
      const lt = Date.parse(loc.updated_at || 0) || 0, it = Date.parse(inc.updated_at || 0) || 0;
      if (sameContent(loc, inc)) { skipped++; continue; }
      if (lt > S.lastSyncAt && it > S.lastSyncAt) { conflicts.push({ table: name, local: loc, incoming: inc }); continue; }
      if (it > lt) { await dbPut(name, inc); updated++; } else skipped++;
    }
  }
  if (conflicts.length) return showConflicts(conflicts, { added, updated, skipped });
  S.lastSyncAt = Date.now(); saveSettings();
  toast(t('importedOk') + ' (+' + added + ' ↑' + updated + ')'); toast(t('backupSaved')); render();
}
function showConflicts(conflicts, stats) {
  let html = '<h3>' + t('conflicts') + ' (' + conflicts.length + ')</h3><div class="note">' + t('importQ') + '</div>';
  conflicts.forEach((c, i) => {
    const lab = c.local.label || c.local.name || c.local.id;
    html += '<div class="conf-row"><div><b>' + bdiAr(lab) + '</b><br><span class="note">' + t('keepPhone') + ' ' + bdiLtr((c.local.updated_at || '').slice(0, 16)) + ' · ' + t('keepFile') + ' ' + bdiLtr((c.incoming.updated_at || '').slice(0, 16)) + '</span></div>'
      + '<div class="row-actions"><button class="btn sec small" data-pick="local" data-i="' + i + '">' + t('keepPhone') + '</button><button class="btn small" data-pick="incoming" data-i="' + i + '">' + t('keepFile') + '</button></div></div>';
  });
  html += '<div class="row-actions"><button class="btn" id="cfApply">' + t('save') + '</button></div>';
  const box = openModal(html);
  conflicts.forEach(c => c.pick = 'incoming');
  $$('[data-pick]', box).forEach(b => b.onclick = () => {
    const i = +b.dataset.i; conflicts[i].pick = b.dataset.pick;
    $$('[data-i="' + i + '"]', box).forEach(x => x.className = x.dataset.pick === b.dataset.pick ? (x.dataset.pick === 'incoming' ? 'btn small' : 'btn sec small') : 'btn sec small');
    b.className = b.dataset.pick === 'incoming' ? 'btn small' : 'btn small';
    $$('[data-i="' + i + '"]', box).forEach(x => { x.style.outline = x.dataset.pick === conflicts[i].pick ? '2px solid var(--accent)' : 'none'; });
  });
  $('#cfApply', box).onclick = async () => {
    for (const c of conflicts) if (c.pick === 'incoming') await dbPut(c.table, c.incoming);
    S.lastSyncAt = Date.now(); saveSettings();
    closeModal(); toast(t('importedOk') + ' (+' + stats.added + ' ↑' + (stats.updated + conflicts.length) + ')'); render();
  };
}

// ---------- boot ----------
async function boot() {
  await dbOpen();
  applyShell();
  $('#themeBtn').onclick = () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyShell(); };
  $('#langBtn').onclick = () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; saveSettings(); applyShell(); render(); };
  if ('serviceWorker' in navigator) { try { await navigator.serviceWorker.register('sw.js'); } catch (e) {} }
  render();
}
document.addEventListener('DOMContentLoaded', boot);
