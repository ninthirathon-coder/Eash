// Builds dist/pi/index.html (+ patched root index.html and i18n.js) from the Spanish template.
// Usage: node src/build.js
const fs = require('fs');
const path = require('path');
const SRC = __dirname, DIST = path.join(SRC, '..', 'dist');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
eval(read('pali-engine.js'));
const {load} = require('./build-data.js');

/* ---------- data ---------- */
const data = load();
if(data.problems.length){ data.problems.forEach(p=>console.error('!', p)); process.exit(1); }
const vocabRaw = {};
for(const lv in data.vocab) vocabRaw[lv] = data.vocab[lv].map(([w,pos,th,ex])=>ex ? [w,pos,th,ex] : [w,pos,th]);
const heads = new Set(Object.values(data.vocab).flat().map(e=>e[0]));

const examples = {}, missing = [];
read('data/examples.txt').split('\n').forEach((line, n)=>{
  line = line.trim(); if(!line || line.startsWith('#')) return;
  const [h, s1, t1, s2='', t2=''] = line.split('|').map(s=>s.trim());
  const k = plNorm(h);
  if(!heads.has(k)) missing.push(`examples:${n+1} "${h}" is not a headword`);
  if(!s1 || !t1) missing.push(`examples:${n+1} missing sentence`);
  examples[k] = s2 ? [s1, t1, s2, t2] : [s1, t1];
});
const exams = {1:[],2:[],3:[],4:[],5:[],6:[]};
read('data/exams.txt').split('\n').forEach((line, n)=>{
  line = line.trim(); if(!line || line.startsWith('#')) return;
  const f = line.split('|').map(s=>s.trim());
  if(f.length < 7){ missing.push(`exams:${n+1} too few fields`); return; }
  const [lv, type, stem, c, w1, w2, w3, expl=''] = f;
  if(!exams[lv] || !'FMRP'.includes(type)) { missing.push(`exams:${n+1} bad level/type`); return; }
  const opts = [c, w1, w2, w3];
  if(new Set(opts).size !== 4) missing.push(`exams:${n+1} duplicate options`);
  exams[lv].push([type, stem, opts, expl]);
});
if(missing.length){ missing.forEach(p=>console.error('!', p)); process.exit(1); }

/* ---------- template edits ---------- */
let html = read('template.html');
function rep(from, to, all){
  if(from instanceof RegExp){
    const m = html.match(from); if(!m) throw new Error('regex not found: '+from);
    html = html.replace(from, to); return;
  }
  if(typeof to === 'function') to = to();
  const n = html.split(from).length - 1;
  if(n === 0) throw new Error('not found: '+from.slice(0,80));
  if(n > 1 && !all) throw new Error(`found ${n}x: `+from.slice(0,80));
  html = html.split(from).join(to);
}

// data + engine (consts) go where VOCAB was
rep(/\/\* word, IPA \(Spain\)[^\n]*\n\/\*@@VOCAB@@\*\//, () =>
  '/* Pali vocabulary: [romanized headword, part of speech(:paradigm), Thai meaning, extra "√root; pp:..; ger:..; note"] — reading and Thai script are computed by the engine */\n' +
  read('pali-engine.js') + '\n' +
  'const VOCAB_RAW = ' + JSON.stringify(vocabRaw) + ';\n' +
  'const VOCAB = {}; for(const lv in VOCAB_RAW) VOCAB[lv] = VOCAB_RAW[lv].map(e=>[e[0], plRead(e[0]), e[2], e[1], e[3]||\'\']);');
rep('/*@@EXAMPLES@@*/', () => 'const EXAMPLES = ' + JSON.stringify(examples) + ';');
rep('/*@@EXAM_DATA@@*/', () => 'const EXAM_DATA = ' + JSON.stringify(exams) + ';');
rep("const LEVEL_LABELS = {1:'A1',2:'A2',3:'B1',4:'B2',5:'C1',6:'C2'};", "const LEVEL_LABELS = {1:'บ.1',2:'บ.2',3:'บ.3',4:'บ.4',5:'บ.5',6:'บ.6'};");
rep("const LEVEL_NAMES = {1:'เริ่มต้น',2:'พื้นฐาน',3:'กลาง',4:'กลาง-สูง',5:'สูง',6:'สูงสุด'};",
    "const LEVEL_NAMES = {1:'บทสวดมนต์·ศัพท์พื้นฐาน',2:'ชีวิตประจำวัน',3:'คำในพระสูตร',4:'ธรรมบท·ชาดก',5:'หลักธรรม',6:'อภิธรรม·ไวยากรณ์ขั้นสูง'};");
rep("{ipa:true, accent:'uk'}", "{ipa:true, accent:'uk', script:'th'}");
// Pali UI helpers right after the state helpers (they use PREFS at call time only)
rep('/* ============ STORE (db capability', () => read('pali-ui.js') + '\n/* ============ STORE (db capability');
// overriding function declarations at the end of the main script
rep('</script>\n<script id="jumjai-exam">', () => read('pali-override.js') + '\n</script>\n<script id="jumjai-exam">');

// head
rep('<html lang="th" data-app="es">', '<html lang="th" data-app="pi">');
rep('<title>JUMJAI (สเปน)</title>', '<title>JUMJAI (บาลี)</title>');
rep("localStorage.setItem('jumjai_lang','es')", "localStorage.setItem('jumjai_lang','pi')");
rep('family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&', 'family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&family=Noto+Serif+Thai:wght@500;600;700&');
rep('<link rel="stylesheet" href="/theme.css?v=3">', `<link rel="stylesheet" href="/theme.css?v=3">
<style>
  /* Pali: saffron robe accent; serif for romanized Pali with a Thai serif for บาลีไทย script */
  :root[data-app="pi"]{--accent:#B3620F;--accent-dark:#874607;--accent-wash:#F8E9D2;--seal:#C0701A;--seal-wash:#F8E9D2;--rule:rgba(192,112,26,.4);
    --font-en:'Source Serif 4','Noto Serif Thai','IBM Plex Sans Thai',Georgia,serif;}
  @media (prefers-color-scheme: dark){ :root[data-app="pi"]:not([data-theme="light"]){--accent:#F2A54A;--accent-dark:#FFD39C;--accent-wash:#3D2A12;--seal:#F2A54A;--seal-wash:#3D2A12;--rule:rgba(242,165,74,.45);} }
  :root[data-app="pi"][data-theme="dark"]{--accent:#F2A54A;--accent-dark:#FFD39C;--accent-wash:#3D2A12;--seal:#F2A54A;--seal-wash:#3D2A12;--rule:rgba(242,165,74,.45);}
  [lang="pi"]{font-family:var(--font-en);}
  .ipa{font-family:var(--font-th);}
  .brand-mark{font-family:var(--font-th);font-size:16px;}
  .pl-alt{font-family:var(--font-en);color:var(--muted);}
  .pl-gram{margin-top:14px;border:1px solid var(--hair,var(--border));border-radius:14px;padding:12px 12px 4px;background:var(--surface);}
  .pl-info{display:grid;grid-template-columns:max-content 1fr;gap:6px 12px;margin:6px 0 10px;font-size:14px;line-height:1.5;}
  .pl-info dt{color:var(--muted);} .pl-info dd{margin:0;min-width:0;overflow-wrap:anywhere;}
  .pl-big{font-size:20px;}
  .pl-sec{border-top:1px solid var(--hair,var(--border));padding:8px 0;}
  .pl-sec>summary{cursor:pointer;font-weight:600;font-size:14px;list-style-position:inside;}
  .pl-sec>summary small{font-weight:400;color:var(--muted);font-size:12px;}
  .pl-tbl{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px;table-layout:fixed;}
  .pl-tbl th,.pl-tbl td{border-top:1px solid var(--hair,var(--border));padding:6px 4px;text-align:left;vertical-align:top;}
  .pl-tbl thead th{font-size:12px;color:var(--muted);font-weight:600;border-top:0;}
  .pl-tbl tbody th{width:27%;font-weight:600;font-size:13px;}
  .pl-tbl th small{display:block;font-weight:400;color:var(--muted);font-size:11px;}
  .pf{display:inline-flex;flex-direction:column;margin:0 10px 4px 0;cursor:pointer;line-height:1.25;}
  .pf b{font-family:var(--font-en);font-size:16px;font-weight:600;color:var(--ink);}
  .pf small{font-size:11px;color:var(--muted);font-family:var(--font-en);}
  .pf:hover b,.pf:focus b{color:var(--accent);}
  .pl-an-list{margin-top:6px;}
  .pl-an{display:flex;gap:10px;align-items:baseline;padding:6px 0;border-top:1px dashed var(--hair,var(--border));font-size:14px;}
  .pl-an-w{font-family:var(--font-en);font-weight:700;min-width:28%;cursor:pointer;}
  .pl-an-r{flex:1;min-width:0;}
  .pl-an-r small{display:block;color:var(--muted);font-size:12px;}
  .pl-an-link{border:0;background:none;padding:0;color:var(--ink);text-align:left;font:inherit;cursor:pointer;text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:3px;}
  .pl-an-or{display:block;font-size:11px;color:var(--muted);margin:2px 0;}
  .pl-ex-alt{font-size:13px;color:var(--muted);margin-top:2px;font-family:var(--font-en);}
  .pl-cell b{font-family:var(--font-en);font-size:26px;}
  .pl-row5{grid-template-columns:repeat(5,1fr);}
</style>`);
rep('[lang="es"]{font-family:var(--font-en);}', '[lang="pi"]{font-family:var(--font-en);}');
rep('/* ============ ENGLISH TEXT HELPERS ============ */', '/* ============ PALI TEXT HELPERS (template versions; Pali overrides are at the end of this script) ============ */');
rep('/* ============ TEXT-TO-SPEECH (Spanish, Spain or Latin America) ============ */', '/* ============ TEXT-TO-SPEECH (Thai voice reading the Thai reading of Pali; see overrides) ============ */');

// home
rep('<div class="brand-mark" lang="es">Ñ</div>', '<div class="brand-mark" lang="th">บา</div>');
rep('<span>จดจำคำศัพท์สเปน CEFR A1–C2</span>', '<span>ศัพท์บาลี บ.1–บ.6 · ไวยากรณ์ครบ</span>');
rep(`<button class="chip-toggle" id="accentToggle" aria-label="สลับสำเนียง">\${PREFS.accent==='us'?'LatAm':'ES'}</button>`,
    `<button class="chip-toggle" id="accentToggle" aria-label="สลับอักษรไทย/โรมัน">\${PREFS.script==='ro'?'โรมัน':'ไทย'}</button>`);
rep(/document\.getElementById\('accentToggle'\)\.addEventListener\('click', \(\)=>\{[^\n]*\n/,
    "document.getElementById('accentToggle').addEventListener('click', ()=>{ setScript(PREFS.script==='ro'?'th':'ro'); renderHome(); showToast(PREFS.script==='ro' ? 'แสดงศัพท์เป็นอักษรโรมัน' : 'แสดงศัพท์เป็นอักษรไทย (บาลีไทย)'); });\n");
rep('placeholder="ค้นหาคำสเปน หรือความหมายภาษาไทย"', 'placeholder="ค้นหาศัพท์บาลี (โรมัน/อักษรไทย) หรือความหมาย"');
rep('<h2>ระดับ CEFR</h2>', '<h2>ระดับชั้น บ.1–บ.6</h2>');
rep('${ICON_SVG.sound}เสียง IPA</button>', '${ICON_SVG.sound}อักษรบาลี</button>');
rep('เรียง A–Z', 'เรียงตามหมวด');

// flashcards + quiz
rep("{v:'rd',t:'คำ + IPA'}", "{v:'rd',t:'คำ + คำอ่าน'}");
rep('<h2>IPA บนโจทย์</h2>', '<h2>คำอ่านบนโจทย์</h2>');
rep("[{v:'rd',t:'แสดง IPA'},{v:'w',t:'ซ่อน IPA'}]", "[{v:'rd',t:'แสดงคำอ่าน'},{v:'w',t:'ซ่อนคำอ่าน'}]");
rep("'แสดงคำพร้อมคำอ่าน IPA'", "'แสดงศัพท์พร้อมอักษรอีกแบบและคำอ่านไทย'");
rep('· พิมพ์คำภาษาสเปนให้ถูกต้อง</div>', '· พิมพ์คำภาษาสเปนให้ถูกต้อง</div><div class="seg-note" style="margin:4px 0 0">พิมพ์อักษรโรมัน เช่น buddho (ไม่ต้องใส่เครื่องหมาย ā ṃ) หรืออักษรไทยแบบบาลีไทยก็ได้</div>');
rep('const ok = normSpell(val)===normSpell(w[0]);', 'const ok = plSpellOk(val, w);');

// settings
rep(/<div class="switch-row"><div><b>สำเนียง<\/b>[\s\S]*?(?=\$\{ttsSettingsHTML\(\)\})/, () =>
  `<div class="switch-row"><div><b>อักษรที่ใช้แสดงศัพท์</b><span>บาลีไทย (พินทุ ฺ นิคหิต ํ) หรืออักษรโรมัน</span></div>
        <div class="seg" style="flex:0 0 auto"><button class="seg-btn \${PREFS.script!=='ro'?'on':''}" data-script="th">ไทย</button><button class="seg-btn \${PREFS.script==='ro'?'on':''}" data-script="ro">โรมัน</button></div></div>
      <div class="switch-row"><div><b>แสดงอักษรอีกแบบ + คำอ่านในรายการคำ</b><span>เช่น <span lang="pi">\${escapeHtml(altHead('dhammo'))}</span> <span class="ipa">ธัม-โม</span></span></div>
        <button class="chip-toggle \${PREFS.ipa?'on':''}" id="ipaSwitch" aria-pressed="\${PREFS.ipa}">\${PREFS.ipa?'เปิด':'ปิด'}</button></div>
      `);
rep("root().querySelectorAll('[data-accent]').forEach(b=>b.addEventListener('click', ()=>{ setAccent(b.dataset.accent); renderStats(); speak('cerveza'); }));",
    "root().querySelectorAll('[data-script]').forEach(b=>b.addEventListener('click', ()=>{ setScript(b.dataset.script); renderStats(); }));");
rep(/<div class="seg-note" style="margin-top:14px">คำศัพท์ภาษาสเปนที่ใช้บ่อย[^\n]*\n/, () =>
  '<div class="seg-note" style="margin-top:14px">ศัพท์บาลี ' + data.total.toLocaleString('en-US') + ' คำ จัดระดับ บ.1–บ.6 ตั้งแต่บทสวดมนต์ไปจนถึงอภิธรรม · อักษรไทยแบบบาลีไทยและคำอ่านคำนวณจากอักษรโรมันอัตโนมัติ · ตารางแจกวิภัตติและอาขยาตสร้างตามแบบในบาลีไวยากรณ์ (ศัพท์ที่แจกพิเศษจะระบุไว้) · ตัวอย่างประโยคส่วนใหญ่มาจากบทสวดมนต์และธรรมบท</div>\n');

// usage box: examples are drawn in the sheet itself
rep("if(!SAMPLE){ const ex = examplesHtml(w); if(ex){ box.classList.remove('hidden'); box.innerHTML = ex; wireSay(box); } else { box.innerHTML = ''; box.classList.add('hidden'); } return; }",
    "if(!SAMPLE){ box.innerHTML = ''; box.classList.add('hidden'); return; }");

rep("R:'การอ่าน / ออกเสียง'", "R:'รูปศัพท์ / อักษร'");

// generic: storage keys, language tags, display of headwords
rep('jumjai_es_', 'jumjai_pi_', true);
rep("function docPrefix(){ return 'es_'; }", "function docPrefix(){ return 'pi_'; }");
rep("'usage/es_w_'", "'usage/pi_w_'");
rep("const EXAM_LANG = 'es';", "const EXAM_LANG = 'pi';");
rep('lang="es"', 'lang="pi"', true);
rep('escapeHtml(w[0])', 'escapeHtml(dispHead(w[0]))', true);
rep('escapeHtml(o[0])', 'escapeHtml(dispHead(o[0]))', true);
rep('ภาษาสเปน', 'ภาษาบาลี', true);
rep('สเปน', 'บาลี', true);

// scripts: no Spanish gloss/usage/idiom/cloud-voice files
rep(/<script src="usage-en\.js[^\n]*<script src="\/i18n\.js\?v=7" defer><\/script>/,
    '<script src="/speak.js?v=1" defer></script><script src="/i18n.js?v=8" defer></script>');

/* ---------- checks ---------- */
const left = html.match(/.{0,40}(IPA|Spanish|zapato|cerveza|LatAm|CEFR).{0,40}/g) || [];
left.forEach(s=>console.log('leftover:', s));

/* ---------- root index + i18n ---------- */
let root = read('root-index.orig.html');
const r1 = (from, to)=>{ if(!root.includes(from)) throw new Error('root: '+from); root = root.replace(from, to); };
r1("l === 'es') location.replace", "l === 'es' || l === 'pi') location.replace");
r1('--es:#D9531E;', '--es:#D9531E; --pi:#C0701A;');
r1('--es:#FF8A4C; }', '--es:#FF8A4C; --pi:#F2A54A; }');
r1('.lang.es{--c:var(--es);}', '.lang.es{--c:var(--es);} .lang.pi{--c:var(--pi);}');
r1(".es .glyph{font-family:'Fraunces',Georgia,serif;font-size:30px;}", ".es .glyph{font-family:'Fraunces',Georgia,serif;font-size:30px;}\n  .pi .glyph{font-family:'Mitr',sans-serif;font-size:24px;}");
const esCardEnd = root.indexOf('</a>', root.indexOf('<a class="lang es"')) + 4;
root = root.slice(0, esCardEnd) + `

  <a class="lang pi" href="/pi/" data-lang="pi">
    <div class="glyph" lang="th">บา</div>
    <div class="meta">
      <b>ภาษาบาลี</b>
      <small>ศัพท์บาลี ${data.total.toLocaleString('en-US')} คำ บ.1–บ.6 อักษรไทย-โรมัน คำอ่าน แจกวิภัตติ-อาขยาตทุกคำ</small>
    </div>
    <span class="go" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
  </a>` + root.slice(esCardEnd);

let i18n = read('i18n.orig.js');
const r2 = (from, to)=>{ if(!i18n.includes(from)) throw new Error('i18n: '+from); i18n = i18n.replace(from, to); };
r2("es:'Spanish', en:'English'}[APP]", "es:'Spanish', en:'English', pi:'Pali'}[APP]");
r2("es:'สเปน',en:'อังกฤษ'};", "es:'สเปน',en:'อังกฤษ',pi:'บาลี'};");

fs.mkdirSync(path.join(DIST, 'pi'), {recursive:true});
fs.writeFileSync(path.join(DIST, 'pi', 'index.html'), html);
fs.writeFileSync(path.join(DIST, 'index.html'), root);
fs.writeFileSync(path.join(DIST, 'i18n.js'), i18n);
console.log('words', data.total, '· examples', Object.keys(examples).length, '· exam', Object.values(exams).map(a=>a.length).join('/'), '· pi/index.html', (html.length/1024).toFixed(0)+'KB');
