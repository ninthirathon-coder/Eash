/* ============ PALI UI DATA + HELPERS (placed before the app code) ============ */
const PL_SUB_LABEL = {raja:'แจกแบบ ราช ศัพท์ (พิเศษ)', atta:'แจกแบบ อตฺต ศัพท์ (พิเศษ)', brahma:'แจกแบบ พฺรหฺม ศัพท์ (พิเศษ)', go:'แจกแบบ โค ศัพท์ (พิเศษ)',
  satthu:'อุ-การันต์ แบบ สตฺถุ (ศัพท์ผู้กระทำ)', pitu:'อุ-การันต์ แบบ ปิตุ (ศัพท์ญาติ)', matu:'อุ-การันต์ แบบ มาตุ (ศัพท์ญาติ)', vant:'อนฺตุ-การันต์ (วนฺตุ / มนฺตุ ปัจจัย)', manas:'มโนคณะ (แจกได้ 2 แบบ)',
  amha:'ปุริสสัพพนาม บุรุษที่ 1', tumha:'ปุริสสัพพนาม บุรุษที่ 2', ta:'วิเสสนสัพพนาม ต (นั้น)', ya:'วิเสสนสัพพนาม ย (ใด)', ka:'วิเสสนสัพพนาม กึ (อะไร/ใคร)', eta:'วิเสสนสัพพนาม เอต (นี่/นั่น)', ima:'วิเสสนสัพพนาม อิม (นี้)', sabba:'วิเสสนสัพพนาม สพฺพ (ทั้งปวง)'};
const PL_GENDER_TH = {m:'ปุงลิงค์', f:'อิตถีลิงค์', nt:'นปุงสกลิงค์'};
const PL_PERSON_SHORT = ['ป.บุ.','ม.บุ.','อุ.บุ.'];
/* Pali alphabet: [roman, Thai, base/group, sound class, Thai-learner tip] */
const PL_ALPHA = {
  vowels:[['a','อ','รัสสะ (เสียงสั้น)','อ่าน อะ'],['ā','อา','ทีฆะ (เสียงยาว)','อ่าน อา — มีขีดบน = เสียงยาว'],['i','อิ','รัสสะ','อ่าน อิ'],['ī','อี','ทีฆะ','อ่าน อี'],['u','อุ','รัสสะ','อ่าน อุ'],['ū','อู','ทีฆะ','อ่าน อู'],['e','เอ','ทีฆะ (ถ้ามีตัวสะกดซ้อนตามหลังจะออกเสียงสั้นลง)','อ่าน เอ'],['o','โอ','ทีฆะ (ถ้ามีตัวสะกดซ้อนตามหลังจะออกเสียงสั้นลง)','อ่าน โอ']],
  vagga:[
    ['ก วรรค · กัณฐชะ (เกิดที่คอ)', [['k','ก'],['kh','ข'],['g','ค'],['gh','ฆ'],['ṅ','ง']]],
    ['จ วรรค · ตาลุชะ (เกิดที่เพดาน)', [['c','จ'],['ch','ฉ'],['j','ช'],['jh','ฌ'],['ñ','ญ']]],
    ['ฏ วรรค · มุทธชะ (เกิดที่ปุ่มเหงือก ม้วนลิ้น)', [['ṭ','ฏ'],['ṭh','ฐ'],['ḍ','ฑ'],['ḍh','ฒ'],['ṇ','ณ']]],
    ['ต วรรค · ทันตชะ (เกิดที่ฟัน)', [['t','ต'],['th','ถ'],['d','ท'],['dh','ธ'],['n','น']]],
    ['ป วรรค · โอฏฐชะ (เกิดที่ริมฝีปาก)', [['p','ป'],['ph','ผ'],['b','พ'],['bh','ภ'],['m','ม']]]
  ],
  avagga:[['y','ย','ตาลุชะ','เสียง ย'],['r','ร','มุทธชะ','เสียง ร (รัวลิ้น)'],['l','ล','ทันตชะ','เสียง ล'],['v','ว','ทันโตฏฐชะ (ฟัน+ริมฝีปาก)','เสียง ว (บางสำนักออกเสียงคล้าย v)'],['s','ส','ทันตชะ','เสียง ส'],['h','ห','กัณฐชะ','เสียง ห'],['ḷ','ฬ','มุทธชะ','เสียง ล แบบม้วนลิ้น'],['ṃ','ํ','นาสิกฐาน (นิคหิต)','เขียนเป็นวงกลมเล็กบนตัวอักษร อ่านเป็นเสียง ง สะกด เช่น ธมฺมํ = ธัม-มัง']]
};
const PL_VAGGA_POS = [
  'แถวที่ 1 · สิถิล อโฆสะ — เสียงเบา ไม่ก้อง ไม่มีลม',
  'แถวที่ 2 · ธนิต อโฆสะ — เสียงหนัก มีลมพ่น ไม่ก้อง',
  'แถวที่ 3 · สิถิล โฆสะ — เสียงเบา ก้อง (สายเสียงสั่น)',
  'แถวที่ 4 · ธนิต โฆสะ — เสียงหนัก ก้อง มีลมพ่น',
  'แถวที่ 5 · นาสิก — เสียงขึ้นจมูก ก้อง'
];
const PL_LETTER_TIP = {
  g:'ตามแบบไทยอ่านเป็น ค แต่เสียงบาลีเดิมคือ /g/ คล้าย g ใน go', gh:'ตามแบบไทยอ่าน ฆ (ค) — เสียงเดิม /gʱ/', j:'ตามแบบไทยอ่าน ช — เสียงเดิม /dʑ/ คล้าย j ใน jam', jh:'ตามแบบไทยอ่าน ฌ (ช) — เสียงเดิม /dʑʱ/',
  c:'เสียง จ', ch:'เสียง ฉ (จ มีลม)', ñ:'เสียง ญ ขึ้นจมูก คล้าย ny ใน canyon', ṭ:'เสียง ต ม้วนลิ้น', ṭh:'เสียง ฐ (ถ ม้วนลิ้น)', ḍ:'ตามแบบไทยอ่าน ฑ เป็น ท หรือ ด — เสียงเดิม /ɖ/ ด ม้วนลิ้น',
  ḍh:'ตามแบบไทยอ่าน ฒ (ท) — เสียงเดิม ด ม้วนลิ้นมีลม', ṇ:'เสียง น ม้วนลิ้น', d:'ตามแบบไทยอ่าน ท — เสียงเดิม /d/ คล้าย ด', dh:'ตามแบบไทยอ่าน ธ (ท) — เสียงเดิม /dʱ/',
  b:'ตามแบบไทยอ่าน พ — เสียงเดิม /b/ คล้าย บ', bh:'ตามแบบไทยอ่าน ภ (พ) — เสียงเดิม /bʱ/', k:'เสียง ก', kh:'เสียง ข (ก มีลม)', ṅ:'เสียง ง ใช้เป็นตัวสะกดหน้า ก วรรค เช่น สงฺฆ', t:'เสียง ต', th:'เสียง ถ (ต มีลม)', n:'เสียง น', p:'เสียง ป', ph:'เสียง ผ (ป มีลม)', m:'เสียง ม'
};
function dispHead(t){ return PREFS.script==='ro' ? String(t) : plThai(t); }
function altHead(t){ return PREFS.script==='ro' ? plThai(t) : String(t); }
function plMeaningShort(th){ return String(th||'').split(/[;,·]/)[0].trim(); }

/* ---- form index: every declined / conjugated form -> headwords (for word-by-word analysis) ---- */
let PL_FORM_INDEX = null;
function plAddForm(map, form, lv, i, lab){
  const k = plNorm(form); if(!k || k==='—') return;
  let a = map.get(k); if(!a){ a = []; map.set(k, a); }
  if(a.length < 4 && !a.some(x=>x.lv===lv && x.i===i)) a.push({lv, i, lab});
}
function plBuildFormIndex(){
  if(PL_FORM_INDEX) return PL_FORM_INDEX;
  const map = new Map();
  for(const lv of LEVEL_ORDER){
    (VOCAB[lv]||[]).forEach((w,i)=>{
      const roman = w[0], pos = w[3], p = pos.split(':')[0];
      plAddForm(map, roman, lv, i, 'ศัพท์เดิม');
      // special forms mentioned in the note, e.g. "ปฐมา arahaṃ · ฉัฏฐี arahato"
      const pre = plNorm(roman).slice(0, 4);
      if(w[4] && pre.length===4) (plNorm(w[4]).match(/[a-zāīūṃṅñṭḍṇḷ]+/g)||[]).forEach(f=>{ if(f!==plNorm(roman) && f.startsWith(pre)) plAddForm(map, f, lv, i, 'รูปพิเศษ'); });
      const addTable = (tbl, gtag)=>{ if(!tbl) return; tbl.forEach((r,c)=>{ r[0].forEach(f=>plAddForm(map, f, lv, i, PL_CASES[c][0]+' เอก.'+gtag)); r[1].forEach(f=>plAddForm(map, f, lv, i, PL_CASES[c][0]+' พหุ.'+gtag)); }); };
      try{
        if(['m','f','nt','pron','num'].includes(p) || pos.includes(':')) addTable(plDecline(roman, pos), '');
        if(['adj','pp','prp'].includes(p)){
          addTable(plDecline(roman, 'm'), ' ปุํ.');
          if(/a$/.test(roman)){ addTable(plDecline(roman.slice(0,-1)+'ā', 'f'), ' อิต.'); addTable(plDecline(roman, 'nt'), ' นปุํ.'); }
          if(/antu$/.test(roman)) addTable(plDecline(roman, 'adj:vant'), ' ปุํ.');
        }
        if(p==='v'){
          const ex = plParseExtra(w[4]);
          const cj = plConjugate(roman, ex);
          if(cj) cj.forEach((t,ti)=>t.forEach((r,pi)=>{ r[0].forEach(f=>plAddForm(map, f, lv, i, PL_TENSES[ti][0]+' '+PL_PERSON_SHORT[pi]+' เอก.')); r[1].forEach(f=>plAddForm(map, f, lv, i, PL_TENSES[ti][0]+' '+PL_PERSON_SHORT[pi]+' พหุ.')); }));
          [['pp','กิตก์ ต (…แล้ว)'],['ger','ตฺวา (…แล้วจึง)'],['inf','ตุํ (เพื่อจะ…)'],['aor','อัชชัตตนี (ได้…แล้ว)'],['fut','ภวิสสันติ']].forEach(([k,lab])=>{ if(ex[k]) ex[k].split(/\s*[,/]\s*/).forEach(f=>plAddForm(map, f, lv, i, lab)); });
          if(ex.pp){ const pp = ex.pp.split(/\s*[,/]\s*/)[0]; if(/a$/.test(plNorm(pp))){ addTable(plDecline(pp, 'm'), ' (กิตก์)'); addTable(plDecline(plNorm(pp).slice(0,-1)+'ā', 'f'), ' (กิตก์ อิต.)'); addTable(plDecline(pp, 'nt'), ' (กิตก์ นปุํ.)'); } }
        }
      }catch(e){}
    });
  }
  PL_FORM_INDEX = map;
  return map;
}
function plLookupToken(tok){
  const map = plBuildFormIndex();
  const t = plNorm(tok).replace(/[^a-zāīūṃṅñṭḍṇḷ]/g,'');
  if(!t) return {t, hits:[]};
  const cands = [t];
  if(/nti$/.test(t)) cands.push(t.replace(/nti$/,'ṃ'));                 // arahanti = arahaṃ + iti
  if(/(ā|ī|ū)ti$/.test(t)) cands.push(t.replace(/ti$/,''));
  if(/ti$/.test(t)) cands.push(t.slice(0,-2));
  if(/mpi$/.test(t)) cands.push(t.replace(/mpi$/,'ṃ'));                 // dutiyampi = dutiyaṃ + pi
  if(/(pi|va|ca)$/.test(t) && t.length>4) cands.push(t.slice(0,-2));
  if(/āya$/.test(t)) cands.push(t.replace(/āya$/,'a'));
  for(const c of cands){ const h = map.get(c); if(h && h.length) return {t, hits:h}; }
  // compound (สมาส): first member as a stem or form + last member as a declined form
  for(let i=t.length-3; i>=2; i--){
    const a = t.slice(0,i), b = t.slice(i);
    const ah = map.get(a) || map.get(a+'a') || map.get(a.replace(/ā$/,'a'));
    const bh = map.get(b);
    if(ah && bh) return {t, comp:true, hits:[{lv:ah[0].lv, i:ah[0].i, lab:'บทหน้าของสมาส'}, {lv:bh[0].lv, i:bh[0].i, lab:'บทหลังของสมาส · '+bh[0].lab}]};
  }
  return {t, hits:[]};
}
function plAnalyzeHtml(text){
  const toks = String(text).split(/\s+/).filter(Boolean);
  return `<div class="pl-an-list">${toks.map(tok=>{
    const {t, hits, comp} = plLookupToken(tok);
    if(!t) return '';
    const right = hits.length ? hits.slice(0,2).map(h=>{ const w = VOCAB[h.lv][h.i]; return `<button class="pl-an-link" data-word-lv="${h.lv}" data-word-idx="${h.i}"><b lang="pi">${escapeHtml(dispHead(w[0]))}</b> ${escapeHtml(plMeaningShort(w[2]))}</button><small>${escapeHtml(h.lab)}</small>`; }).join(comp ? '<span class="pl-an-or">+</span>' : '<span class="pl-an-or">หรือ</span>') : '<small>ยังไม่มีในคลังศัพท์</small>';
    return `<div class="pl-an"><span class="pl-an-w" lang="pi" data-say="${escAttr(t)}">${escapeHtml(dispHead(t))}</span><span class="pl-an-r">${right}</span></div>`;
  }).join('')}</div>`;
}

/* ---- grammar block for the word sheet ---- */
function plFormHtml(f){
  if(!f || f==='—') return '<span class="pf-none">—</span>';
  return `<span class="pf" data-say="${escAttr(f)}" role="button" tabindex="0"><b lang="pi">${escapeHtml(dispHead(f))}</b><small>${escapeHtml(altHead(f))}</small></span>`;
}
function plDeclTableHtml(tbl){
  return `<table class="pl-tbl"><thead><tr><th>วิภัตติ</th><th>เอกวจนะ</th><th>พหุวจนะ</th></tr></thead><tbody>${tbl.map((r,i)=>`<tr><th>${PL_CASES[i][0]}<small>${PL_CASES[i][1]}</small></th><td>${r[0].map(plFormHtml).join('')}</td><td>${r[1].map(plFormHtml).join('')}</td></tr>`).join('')}</tbody></table>`;
}
function plConjTableHtml(t){
  return `<table class="pl-tbl"><thead><tr><th>บุรุษ</th><th>เอกวจนะ</th><th>พหุวจนะ</th></tr></thead><tbody>${t.map((r,i)=>`<tr><th>${PL_PERSONS[i].replace(' (','<small>(').replace(')',')</small>')}</th><td>${r[0].map(plFormHtml).join('')}</td><td>${r[1].map(plFormHtml).join('')}</td></tr>`).join('')}</tbody></table>`;
}
function plKarantOf(roman){
  const w = plNorm(roman);
  if(/antu$/.test(w)) return 'อนฺตุ-การันต์';
  return PL_KARANT[w.slice(-1)] || '';
}
function plGrammarHtml(lv, idx){
  const w = VOCAB[lv][idx], roman = w[0], pos = w[3];
  const {p, sub} = plPosParts(pos);
  const ex = plParseExtra(w[4]);
  const info = [];
  info.push(['อักษรไทย', `<b lang="pi" class="pl-big">${escapeHtml(plThai(roman))}</b>`]);
  info.push(['อักษรโรมัน', `<b lang="pi">${escapeHtml(roman)}</b>`]);
  info.push(['อ่านว่า', escapeHtml(w[1])]);
  let type = (PL_POS[p]||['',''])[1];
  if(['m','f','nt'].includes(p)) type = plKarantOf(roman) + ' · ' + PL_GENDER_TH[p] + (sub ? ' · ' + (PL_SUB_LABEL[sub]||sub) : '');
  else if(sub && PL_SUB_LABEL[sub]) type += ' · ' + PL_SUB_LABEL[sub];
  info.push(['ชนิดคำ', escapeHtml(type)]);
  if(ex.root) info.push(['ธาตุ (รากศัพท์)', `<b lang="pi">${escapeHtml(ex.root)}</b>`]);
  if(ex.from) info.push(['มาจาก', `<span lang="pi">${escapeHtml(ex.from)}</span>`]);
  if(ex.note) info.push(['วิเคราะห์ / หมายเหตุ', escapeHtml(ex.note)]);
  let body = '';
  const sec = (title, html, open)=>`<details class="pl-sec" ${open?'open':''}><summary>${title}</summary>${html}</details>`;
  try{
    if(['m','f','nt'].includes(p) || (p==='pron' && sub) || (p==='num' && sub)){
      const tbl = plDecline(roman, pos);
      if(tbl) body += sec('แจกวิภัตติ (8 วิภัตติ × 2 วจนะ)', plDeclTableHtml(tbl), true);
    }else if(['adj','pp','prp'].includes(p)){
      const g = plAdjGenders(roman);
      if(g) info.push(['3 ลิงค์ (ปฐมา เอก.)', `ปุํ. ${plFormHtml(g.m)} อิต. ${plFormHtml(g.f)} นปุํ. ${plFormHtml(g.nt)}`]);
      const tbl = plDecline(roman, /antu$/.test(roman) ? 'adj:vant' : 'm');
      if(tbl) body += sec('แจกวิภัตติแบบปุงลิงค์', plDeclTableHtml(tbl), true);
      if(/a$/.test(roman)){
        const tf = plDecline(roman.slice(0,-1)+'ā', 'f'); if(tf) body += sec('แจกวิภัตติแบบอิตถีลิงค์', plDeclTableHtml(tf), false);
        const tn = plDecline(roman, 'nt'); if(tn) body += sec('แจกวิภัตติแบบนปุงสกลิงค์', plDeclTableHtml(tn), false);
      }
    }else if(p==='v'){
      const cj = plConjugate(roman, ex);
      const extra = [['pp','อดีตกิตก์ (ต ปัจจัย) · …แล้ว'],['ger','ปุพพกาลกิริยา (ตฺวา) · …แล้วจึง'],['inf','ตุมัตถะ (ตุํ) · เพื่อจะ…'],['aor','อัชชัตตนี · ได้…แล้ว']].filter(([k])=>ex[k]);
      extra.forEach(([k,lab])=>info.push([lab, ex[k].split(/\s*[,/]\s*/).map(plFormHtml).join('')]));
      if(cj) cj.forEach((t,ti)=>{ body += sec(`${PL_TENSES[ti][0]} <small>${PL_TENSES[ti][1]}</small>`, plConjTableHtml(t), ti===0); });
    }
    if(p==='phr' || /\s/.test(roman)) body += sec('แยกศัพท์ทีละคำ', plAnalyzeHtml(roman), true);
  }catch(e){ console.error(e); }
  return `<div class="pl-gram"><div class="roots-title">ไวยากรณ์ละเอียด · แตะคำเพื่อฟังเสียง</div><dl class="pl-info">${info.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${body}</div>`;
}
