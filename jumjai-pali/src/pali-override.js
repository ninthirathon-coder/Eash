/* ============ PALI OVERRIDES (later function declarations replace the template's) ============ */
function ipaOf(w){ return w[1]; }
function posHtml(w){ const {p} = plPosParts(w[3]); return p ? `<span class="pos">${escapeHtml((PL_POS[p]||[p])[0])}</span>` : ''; }
function posThai(w){
  const {p, sub} = plPosParts(w[3]);
  let s = (PL_POS[p]||['',p])[1];
  if(['m','f','nt'].includes(p)) s = plKarantOf(w[0]) + ' ' + PL_GENDER_TH[p];
  if(sub && PL_SUB_LABEL[sub]) s += ' · ' + PL_SUB_LABEL[sub];
  return s;
}
function speakTextOf(w){ return String(w[0]); }
/* reading line: other script + Thai reading (optional) + part of speech */
function readHtml(w, force){
  const parts = [];
  if(PREFS.ipa || force) parts.push(`<span class="pl-alt" lang="pi">${escapeHtml(altHead(w[0]))}</span> <span class="ipa">${escapeHtml(w[1])}</span>`);
  parts.push(posHtml(w));
  return parts.join(' ');
}
function readPlain(w){ return w[1]; }
function hw(text, maxSize, maxWidth){
  const t = dispHead(text);
  const vis = t.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g,'').length;
  const size = Math.max(22, Math.min(maxSize, Math.floor((maxWidth||300) / Math.max(3, vis*0.6))));
  return `<span class="hw" lang="pi" style="font-size:${size}px">${escapeHtml(t)}</span>`;
}
function setScript(s){ PREFS.script = s; savePrefs(); }
function setAccent(){ }

/* ---- TTS: no device has a Pali voice, so a Thai voice reads the Thai reading (พุทฺโธ → พุทโธ) ---- */
function accLang(){ return 'th-th'; }
function ttsIsEnglish(v){ return (v.lang||'').toLowerCase().replace('_','-').startsWith('th'); }
function ttsScore(v){
  const n = v.name||'', l = (v.lang||'').toLowerCase().replace('_','-'); let s = 0;
  if(l==='th-th') s += 100;
  if(/natural|neural|online/i.test(n)) s += 60;
  if(/premium|enhanced/i.test(n)) s += 50;
  if(/google/i.test(n)) s += 40;
  if(/kanya|narisa|premwadee|niwat|achara|pattara/i.test(n)) s += 20;
  if(v.localService === false) s += 10;
  if(/compact|espeak/i.test(n)) s -= 80;
  return s;
}
function plToSpeech(text){
  const s = String(text||'');
  return /[a-zāīūṃṅñṭḍṇḷ]/i.test(s) ? plSpeakText(s.replace(/[“”"‘’.,;:!?()—–]/g,' ')) : s.replace(/\u0E3A/g,'');
}
function speak(text){
  try{
    if(!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance==='undefined') return false;
    const ss = window.speechSynthesis;
    if(!TTS.voice) ttsPickVoice();
    const t = plToSpeech(text).replace(/[\/|()]+/g,' ').replace(/\s+/g,' ').trim();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = TTS.voice ? TTS.voice.lang : 'th-TH';
    if(TTS.voice) u.voice = TTS.voice;
    u.rate = TTS.pref.rate || 0.85; u.pitch = 1;
    u.onend = ()=>{ if(TTS.current===u) TTS.current = null; };
    u.onerror = e=>{ if(e && (e.error==='interrupted' || e.error==='canceled')) return; showToast('เล่นเสียงไม่ได้ — ลองเปิดเสียงเครื่อง/ปิดโหมดเงียบ แล้วกดอีกครั้ง'); };
    TTS.current = u;
    clearTimeout(TTS.timer);
    const go = ()=>{ if(window.jjSay) return jjSay(u, TTS); try{ ss.resume(); }catch(e){} ss.speak(u); };
    if(ss.speaking || ss.pending){ ss.cancel(); TTS.timer = setTimeout(go, 120); } else go();
    return true;
  }catch(e){ return false; }
}
function ttsSettingsHTML(){
  if(!('speechSynthesis' in window)) return '';
  ttsPickVoice();
  const cur = TTS.voice ? TTS.voice.voiceURI : '';
  const opts = TTS.voices.length
    ? TTS.voices.map((v,i)=>`<option value="${escAttr(v.voiceURI)}" ${v.voiceURI===cur?'selected':''}>${escAttr(v.name)} (${escAttr(v.lang)})${i===0?' ★':''}</option>`).join('')
    : '<option value="">ไม่พบเสียงภาษาไทยในเครื่องนี้</option>';
  const r = TTS.pref.rate || 0.85;
  return `<div class="tts-box">
      <label class="tts-label" for="ttsVoice">เสียงอ่าน (ใช้เสียงภาษาไทยอ่านตามคำอ่านบาลีแบบไทย · ★ = เสียงที่น่าจะดีที่สุดในเครื่องนี้)</label>
      <select id="ttsVoice" class="tts-select">${opts}</select>
      <div class="seg" style="margin-top:10px;">${[[0.7,'ช้า'],[0.85,'ปกติ'],[1.0,'เร็ว']].map(([v,t])=>`<button class="seg-btn ${Math.abs(r-v)<0.01?'on':''}" data-rate="${v}">${t}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
        <button class="btn" id="ttsTest1" style="flex:1;">ลองฟัง <span lang="pi">${escapeHtml(dispHead('buddho'))}</span></button>
        <button class="btn" id="ttsTest2" style="flex:1;">ลองฟัง <span lang="pi">${escapeHtml(dispHead('dhammaṃ'))}</span></button>
      </div>
      <div class="seg-note">ถ้ายังฟังเป็นหุ่นยนต์ ให้ดาวน์โหลดเสียงภาษาไทยคุณภาพสูง: iPhone/iPad → การตั้งค่า › การช่วยการเข้าถึง › เนื้อหาที่พูด › เสียง › ไทย · Android → อัปเดต “Speech Services by Google”</div>
    </div>`;
}
function bindTtsSettings(){
  const sel = document.getElementById('ttsVoice'); if(!sel) return;
  sel.addEventListener('change', ()=>{ TTS.pref[PREFS.accent] = sel.value; lsSet(TTS_KEY, TTS.pref); ttsPickVoice(); speak('namo tassa'); });
  document.querySelectorAll('[data-rate]').forEach(b=>b.addEventListener('click', ()=>{
    TTS.pref.rate = parseFloat(b.dataset.rate); lsSet(TTS_KEY, TTS.pref);
    document.querySelectorAll('[data-rate]').forEach(x=>x.classList.toggle('on', x===b));
    speak('namo tassa');
  }));
  document.getElementById('ttsTest1').addEventListener('click', ()=>speak('buddho'));
  document.getElementById('ttsTest2').addEventListener('click', ()=>speak('dhammaṃ'));
}

/* ---- word families: same root (√) first, then compounds that contain the word ---- */
let PL_ROOT_INDEX = null;
function stemOf(word){ return plNorm(word).normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
function familyOf(lv, idx){
  if(!PL_ROOT_INDEX){
    PL_ROOT_INDEX = new Map();
    for(const l of LEVEL_ORDER) (VOCAB[l]||[]).forEach((w,i)=>{ const r = plParseExtra(w[4]).root; if(r){ const k = r.replace(/\s+/g,''); if(!PL_ROOT_INDEX.has(k)) PL_ROOT_INDEX.set(k, []); PL_ROOT_INDEX.get(k).push([l,i]); } });
  }
  const w = VOCAB[lv][idx], out = [], seen = new Set([lv+'-'+idx]);
  const r = plParseExtra(w[4]).root;
  if(r) (PL_ROOT_INDEX.get(r.replace(/\s+/g,''))||[]).forEach(([l,i])=>{ if(!seen.has(l+'-'+i) && out.length<12){ seen.add(l+'-'+i); out.push([l,i]); } });
  const base = plNorm(w[0]).replace(/[aāiīuūoṃ]$/,'');
  if(base.length >= 4 && !/\s/.test(w[0])){
    for(const l of LEVEL_ORDER){
      (VOCAB[l]||[]).forEach((x,i)=>{ if(out.length>=12 || seen.has(l+'-'+i)) return; const k = plNorm(x[0]); if(k!==plNorm(w[0]) && !/\s/.test(k) && (k.startsWith(base) || (k.length>base.length+2 && k.includes(base)))){ seen.add(l+'-'+i); out.push([l,i]); } });
    }
  }
  return out;
}
function familyBlockHtml(lv, idx){
  const fam = familyOf(lv, idx);
  if(!fam.length) return '';
  return `<div class="roots-block"><div class="roots-title">คำร่วมธาตุ / คำสมาสที่เกี่ยวข้อง · จำเป็นชุดจะจำได้เร็วขึ้น</div>${fam.map(([l,i])=>wordRowHtml(l, i, {showLv:true})).join('')}</div>`;
}

/* ---- Pali alphabet chart (replaces the IPA sound chart) ---- */
function plLetterInfo(sym){
  const v = PL_ALPHA.vowels.find(x=>x[0]===sym);
  if(v) return {sym, th:v[1], group:'สระ · '+v[2], tip:v[3], say:v[1]==='อ'?'อะ':v[1]};
  for(const [g, row] of PL_ALPHA.vagga){ const k = row.findIndex(x=>x[0]===sym); if(k>=0) return {sym, th:row[k][1], group:g, cls:PL_VAGGA_POS[k], tip:PL_LETTER_TIP[sym]||'', say:row[k][1]+'ะ'}; }
  const a = PL_ALPHA.avagga.find(x=>x[0]===sym);
  if(a) return {sym, th:a[1], group:'อวรรค · '+a[2], tip:a[3], say:sym==='ṃ'?'อัง':a[1]+'ะ'};
  return null;
}
function soundInfo(sym){ return plLetterInfo(sym); }
function soundWords(sym){
  const out = [];
  for(const lv of [1,2,3]){
    (VOCAB[lv]||[]).forEach((w,i)=>{
      if(out.length>=30 || /\s/.test(w[0])) return;
      const tk = plTokens(w[0]);
      if(sym==='ṃ' ? tk.some(t=>t.t==='m') : (tk[0] && tk[0].v===sym)) out.push([lv,i]);
    });
  }
  return out;
}
function renderBrowseSounds(){
  const cell = (rom, th)=>`<button class="snd-cell pl-cell" data-sound="${escAttr(rom)}" aria-label="อักษร ${escAttr(th)} ${escAttr(rom)}"><b lang="pi">${escapeHtml(rom==='ṃ' ? 'อํ' : th)}</b><span lang="pi">${escapeHtml(rom)}</span></button>`;
  root().innerHTML = browseHeader('อักษรบาลี (41 ตัว)', false) + `
    <div class="content">
      <div class="rad-intro"><b>อักขระบาลีมี 41 ตัว</b> = สระ 8 + พยัญชนะ 33 · เขียนด้วยอักษรไทยแบบ “บาลีไทย”: ใช้ <b>พินทุ ( ฺ )</b> ใต้ตัวที่ไม่มีสระ (เป็นตัวสะกดหรือควบ) และ <b>นิคหิต ( ํ )</b> แทนเสียง ṃ · ตัวที่ไม่มีรูปสระและไม่มีพินทุ อ่านมีเสียง อะ เช่น ธมฺม = ธัม-มะ · แตะตัวอักษรเพื่อดูวิธีออกเสียงและคำตัวอย่าง</div>
      <div class="section-title"><h2>สระ 8</h2><span style="font-size:12px;color:var(--muted);">รัสสะ (สั้น) 3 · ทีฆะ (ยาว) 5</span></div>
      <div class="snd-grid">${PL_ALPHA.vowels.map(v=>cell(v[0], v[1])).join('')}</div>
      <div class="section-title"><h2>พยัญชนะวรรค 25</h2><span style="font-size:12px;color:var(--muted);">5 วรรค × 5 ตัว</span></div>
      ${PL_ALPHA.vagga.map(([g,row])=>`<div class="seg-note" style="margin:10px 0 6px">${escapeHtml(g)}</div><div class="snd-grid pl-row5">${row.map(x=>cell(x[0], x[1])).join('')}</div>`).join('')}
      <div class="seg-note" style="margin-top:8px">แถวตั้ง: 1 สิถิล อโฆสะ · 2 ธนิต อโฆสะ · 3 สิถิล โฆสะ · 4 ธนิต โฆสะ · 5 นาสิก</div>
      <div class="section-title"><h2>อวรรค 8</h2><span style="font-size:12px;color:var(--muted);">รวมนิคหิต</span></div>
      <div class="snd-grid">${PL_ALPHA.avagga.map(a=>cell(a[0], a[1])).join('')}</div>
      <div class="section-title"><h2>หลักการอ่านบาลีแบบไทย</h2></div>
      <div class="rad-intro">• พยัญชนะที่มีพินทุ ตามหลังสระ = ตัวสะกดของพยางค์หน้า: <b lang="pi">ภิกฺขุ</b> = ภิก-ขุ<br>• พยัญชนะที่มีพินทุ อยู่ต้นคำหรือซ้อนกัน = ตัวควบ อ่านมีเสียง อะ ครึ่งเสียง: <b lang="pi">พฺราหฺมโณ</b> = พะ-ราห-มะ-โณ · <b lang="pi">ทฺวาร</b> = ทะ-วา-ระ (ตัวหน้าออกเสียง อะ ครึ่งเสียง)<br>• นิคหิต อ่านเป็น ง สะกด: <b lang="pi">พุทฺธํ</b> = พุท-ธัง · <b lang="pi">กึ</b> = กิง<br>• เอ / โอ หน้าตัวสะกดออกเสียงสั้น: <b lang="pi">เสยฺโย</b> = เสย-โย</div>
    </div>`;
  wireBrowseHeader();
  root().querySelectorAll('[data-sound]').forEach(el=>el.addEventListener('click', ()=>openSoundSheet(el.dataset.sound)));
}
function openSoundSheet(sym, fromBack){
  beforeOpenSheet({kind:'sound', sym}, fromBack);
  const s = plLetterInfo(sym); if(!s) return;
  const list = soundWords(sym);
  const bd = mountSheet(`
    <div class="snd-hero">
      <div class="snd-sym" lang="pi">${escapeHtml(sym==='ṃ' ? 'อํ' : s.th)}</div>
      <div><div style="font-family:var(--font-en);font-size:26px;font-weight:700;" lang="pi">${escapeHtml(sym)}</div>
        <button class="acc-btn" style="margin-top:8px" data-say="${escAttr(s.say)}">${SPEAK_SVG_SM} ฟังเสียง</button></div>
    </div>
    <div class="snd-tip"><b>${escapeHtml(s.group)}</b>${s.cls ? '<br>'+escapeHtml(s.cls) : ''}${s.tip ? '<br>'+escapeHtml(s.tip) : ''}</div>
    <div class="roots-block"><div class="roots-title">${sym==='ṃ' ? 'คำที่มีนิคหิต' : 'คำที่ขึ้นต้นด้วยอักษรนี้'} (บ.1–บ.3 · ${list.length}${list.length>=30?'+':''} คำ)</div>${list.map(([l,i])=>wordRowHtml(l, i)).join('') || '<div class="seg-note">—</div>'}</div>`, 'อักษร '+s.th);
  wireWordRows(bd);
  speak(s.say);
}
function browseModeToggle(){
  const m = S.browseMode||'cards';
  const tabs = [['cards','แฟลชการ์ด'],['words','รายการคำ'],['sounds','อักษรบาลี']];
  return `<div class="mode-toggle" role="tablist">${tabs.map(([k,t])=>`<button role="tab" aria-selected="${m===k}" class="${m===k?'on':''}" data-bmode="${k}">${t}</button>`).join('')}</div>`;
}

/* ---- search: roman (diacritics optional), Thai script, Thai reading or Thai meaning ---- */
function onHomeSearch(e){
  const raw = e.target.value.trim(), q = raw.toLowerCase();
  const box = document.getElementById('searchResults'), main = document.getElementById('homeMain');
  if(!q){ box.innerHTML = ''; main.classList.remove('hidden'); return; }
  main.classList.add('hidden');
  const fold = s=>plNorm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const qf = fold(q); const isLatin = /^[a-z' .\-]+$/.test(qf);
  const qth = raw.replace(/[\u0E3A\-\s]/g,'');
  const exact = [], starts = [], other = [];
  for(const lv of LEVEL_ORDER){
    const list = VOCAB[lv]||[];
    for(let i=0;i<list.length;i++){
      const w = list[i];
      if(isLatin){
        const k = fold(w[0]);
        if(k===qf) exact.push([lv,i]); else if(k.startsWith(qf)) starts.push([lv,i]); else if(qf.length>=3 && k.includes(qf)) other.push([lv,i]);
      }else{
        const th = plThai(w[0]).replace(/[\u0E3A\s]/g,''), rd = w[1].replace(/[\-\s]/g,'');
        if(th===qth || rd===qth) exact.push([lv,i]);
        else if(th.startsWith(qth) || rd.startsWith(qth)) starts.push([lv,i]);
        else if(w[2].includes(raw)) other.push([lv,i]);
      }
    }
  }
  const results = exact.concat(starts.sort((a,b)=>VOCAB[a[0]][a[1]][0].length-VOCAB[b[0]][b[1]][0].length), other).slice(0, 40);
  if(!results.length){ box.innerHTML = `<div class="empty-state"><div class="es-icon">${ICON_SVG.search}</div>ไม่พบคำศัพท์ที่ค้นหา<div class="seg-note">มีศัพท์บาลีทั้งหมด ${computeStats().totalWords.toLocaleString()} คำ · ค้นได้ทั้งอักษรโรมัน (ไม่ต้องใส่เครื่องหมาย) อักษรไทย คำอ่าน หรือความหมาย</div></div>`; return; }
  box.innerHTML = results.map(([lv,i])=>wordRowHtml(lv, i, {showLv:true})).join('');
  wireWordRows(box);
}

/* ---- spelling quiz: type romanized Pali (diacritics optional) or Thai script ---- */
function normSpell(s){ return plNorm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim(); }
function spellMask(word){ return [...plNorm(word)].map(c=>/[a-zāīūṃṅñṭḍṇḷ]/i.test(c) ? '_' : c).join(' ').replace(/\s{3}/g,'   '); }
function plSpellOk(val, w){
  if(normSpell(val)===normSpell(w[0])) return true;
  const a = String(val||'').replace(/[\u0E3A\s]/g,''), b = plThai(w[0]).replace(/[\u0E3A\s]/g,'');
  return !!a && a===b;
}

/* ---- word sheet with full grammar ---- */
function examplesHtml(w){
  const e = EXAMPLES[w[0]]; if(!e) return '';
  const one = (s, th)=>`<div class="usage-ex">
      <div class="ex-en" lang="pi">${escapeHtml(PREFS.script==='ro' ? s : plThai(s))} <button class="mini-say" data-say="${escAttr(s)}" aria-label="ฟังประโยค">${SPEAK_SVG_SM}</button></div>
      <div class="pl-ex-alt" lang="pi">${escapeHtml(PREFS.script==='ro' ? plThai(s) : s)}</div>
      <div class="pl-ex-alt">อ่านว่า ${escapeHtml(plRead(s.replace(/[“”"‘’.,;:!?()—–]/g,' ')))}</div>
      <div class="ex-th">${escapeHtml(th)}</div>
      <details class="pl-sec"><summary>แยกศัพท์ทีละคำ</summary>${plAnalyzeHtml(s)}</details>
    </div>`;
  return `<div class="ex-label">ตัวอย่างประโยค</div>${one(e[0], e[1])}${e[2] ? one(e[2], e[3]) : ''}`;
}
function openWordSheet(lv, idx, fromBack){
  beforeOpenSheet({kind:'word', lv, idx}, fromBack);
  const w = VOCAB[lv][idx], key = wordKey(lv, idx);
  ensureWordEntry(key); saveProgressDebounced(key);
  const st = S.progress.words[key];
  const ex = examplesHtml(w);
  const bd = mountSheet(`
    <div class="sheet-head">
      <div style="min-width:0">${hw(w[0], 46, 270)}
        <div class="sheet-read"><span class="pl-alt" lang="pi">${escapeHtml(altHead(w[0]))}</span> · <span class="ipa">${escapeHtml(w[1])}</span></div>
        <div class="sheet-read">${posHtml(w)} <span style="font-size:13px;color:var(--muted)">${escapeHtml(posThai(w))}</span></div>
      </div>
      <button class="sheet-star" id="starBtn" aria-label="ติดดาว">${st.starred ? '&#9733;' : '&#9734;'}</button>
    </div>
    <div class="audio-row"><button class="sheet-audio" id="audioBtn" aria-label="ฟังเสียง">${SPEAK_SVG}</button><span class="seg-note" style="margin:0">อ่านแบบไทย: <b>${escapeHtml(w[1])}</b></span></div>
    <div class="sheet-meaning">${escapeHtml(w[2])} <span class="progress-pill" style="font-size:11px;vertical-align:middle;">${LEVEL_LABELS[lv]}</span></div>
    ${plGrammarHtml(lv, idx)}
    ${ex ? `<div class="usage-box" style="margin-top:14px">${ex}</div>` : ''}
    <div class="usage-box" id="usageBox" style="margin-top:14px"></div>
    ${familyBlockHtml(lv, idx)}`, 'คำศัพท์ '+w[0]);
  bd.querySelector('#audioBtn').addEventListener('click', ()=>sayWord(w));
  bd.querySelector('#starBtn').addEventListener('click', ()=>{
    st.starred = !st.starred;
    bd.querySelector('#starBtn').innerHTML = st.starred ? '&#9733;' : '&#9734;';
    saveProgressDebounced(key);
  });
  wireWordRows(bd);
  loadUsageInto(bd.querySelector('#usageBox'), lv, idx, w, false);
}
async function generateUsageInto(box, lv, idx, w){
  const key = wordKey(lv, idx);
  box.dataset.key = key;
  box.innerHTML = `<div class="ex-label">วิธีใช้</div><div class="ex-loading" aria-live="polite">AI กำลังอธิบาย "${escapeHtml(dispHead(w[0]))}"… (ประมาณ 5–20 วินาที)</div>`;
  const prompt = `คุณเป็นอาจารย์สอนภาษาบาลี (แบบเปรียญธรรม) ให้คนไทย อธิบายศัพท์บาลี "${w[0]}" (อักษรไทย ${plThai(w[0])}, อ่านว่า ${w[1]}, ชนิดคำ ${posThai(w)}${w[4] ? ', ข้อมูลเพิ่ม: '+w[4] : ''}) ระดับ ${LEVEL_LABELS[lv]} ซึ่งในรายการคำศัพท์แปลสั้นๆ ว่า "${w[2]}" ให้ผู้เรียนเข้าใจที่มาและวิธีใช้ในพระไตรปิฎก
ตอบเป็น JSON เท่านั้น ห้ามมีข้อความอื่น รูปแบบ:
{"pos":"ชนิดคำภาษาไทย เช่น นามนาม ปุงลิงค์ อ-การันต์ / คุณนาม / กิริยาอาขยาต / กิริยากิตก์ / อัพยยศัพท์","meaning":"ความหมายภาษาไทยที่ครบขึ้น ถ้ามีหลายความหมายให้คั่นด้วย ; ","usage":"อธิบายภาษาไทย 2-4 ประโยค: วิเคราะห์ศัพท์ (ธาตุ ปัจจัย อุปสรรค หรือการตั้งวิเคราะห์สมาส) และใช้ในบริบทใดของพระไตรปิฎก","pattern":"รูปที่พบบ่อยหรือศัพท์ที่ใช้คู่กัน 2-4 แบบ เขียนเป็นบาลีอักษรโรมันพร้อมคำแปลไทยสั้นๆ ในวงเล็บ","examples":[{"en":"ประโยคบาลีสั้นๆ อักษรโรมัน จากพระไตรปิฎกหรือบทสวดถ้ามี","th":"คำแปลไทยแบบโดยอรรถ"},{"en":"","th":""}],"note":"ข้อควรระวัง เช่น ศัพท์ที่รูปคล้ายกัน การแจกวิภัตติที่มักสับสน ถ้าไม่มีให้ใส่ \\"\\""}
ใช้บาลีที่ถูกต้องตามหลักไวยากรณ์ อย่าแต่งประโยคที่ไม่ถูกหลัก`;
  try{
    const raw = await SAMPLE.json(prompt, {modelTier:'default'});
    const u = cleanUsage(raw);
    if(!u) throw {code:'bad_output'};
    S.usageCache[key] = u; saveUsageLocal();
    if(DB){ DB.doc(usageDocPath(lv, idx)).set(Object.assign({word:w[0], at:Date.now()}, u)).catch(()=>{}); }
    if(box.dataset.key===key) box.innerHTML = usageHtml(u);
  }catch(e){
    if(box.dataset.key!==key) return;
    const msg = e && e.code==='rate_limited' ? 'ใช้ AI ถี่เกินไป รอสักครู่แล้วลองใหม่'
      : e && e.code==='not_granted' ? 'ยังไม่ได้อนุญาตให้หน้านี้ใช้ AI'
      : 'สร้างคำอธิบายไม่สำเร็จ';
    box.innerHTML = `<div class="ex-label">วิธีใช้</div><div class="ex-loading">${msg}</div>${e && e.code==='not_granted' ? '' : '<button class="btn secondary block" style="margin-top:8px" data-gen-usage>ลองอีกครั้ง</button>'}`;
    const b = box.querySelector('[data-gen-usage]'); if(b) b.addEventListener('click', ev=>{ ev.stopPropagation(); generateUsageInto(box, lv, idx, w); });
  }
}
