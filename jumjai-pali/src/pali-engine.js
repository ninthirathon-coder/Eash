/* ============ PALI ENGINE (romanized Pali -> Thai script, Thai reading, declension, conjugation) ============ */
const PL_CONS = {k:'ก',kh:'ข',g:'ค',gh:'ฆ','ṅ':'ง',c:'จ',ch:'ฉ',j:'ช',jh:'ฌ','ñ':'ญ','ṭ':'ฏ','ṭh':'ฐ','ḍ':'ฑ','ḍh':'ฒ','ṇ':'ณ',t:'ต',th:'ถ',d:'ท',dh:'ธ',n:'น',p:'ป',ph:'ผ',b:'พ',bh:'ภ',m:'ม',y:'ย',r:'ร',l:'ล',v:'ว',s:'ส',h:'ห','ḷ':'ฬ'};
const PL_VOW = ['a','ā','i','ī','u','ū','e','o'];
const PL_VSIGN = {a:'',ā:'า',i:'ิ',ī:'ี',u:'ุ',ū:'ู'};
const PL_VINIT = {a:'อ',ā:'อา',i:'อิ',ī:'อี',u:'อุ',ū:'อู',e:'เอ',o:'โอ'};
function plNorm(s){ return String(s||'').normalize('NFC').toLowerCase().replace(/ṁ/g,'ṃ').replace(/ŋ/g,'ṃ'); }
/* tokens: {t:'c'|'v'|'m'|'x', v:...} — c consonant, v vowel, m niggahita, x other (space, hyphen...) */
function plTokens(word){
  const s = plNorm(word), out = [];
  for(let i=0;i<s.length;){
    const two = s.slice(i,i+2), one = s[i];
    if(two.length===2 && two[1]==='h' && PL_CONS[two]){ out.push({t:'c',v:two}); i+=2; continue; }
    if(PL_CONS[one]){ out.push({t:'c',v:one}); i++; continue; }
    if(PL_VOW.includes(one)){ out.push({t:'v',v:one}); i++; continue; }
    if(one==='ṃ'){ out.push({t:'m'}); i++; continue; }
    out.push({t:'x',v:one}); i++;
  }
  return out;
}
/* Thai Pali script with pinthu (ฺ) and nikkhahit (ํ), e.g. buddho -> พุทฺโธ, kiṃ -> กึ */
function plThai(word){
  const tk = plTokens(word); let out = '';
  for(let i=0;i<tk.length;i++){
    const a = tk[i], n = tk[i+1];
    if(a.t==='c'){
      const ch = PL_CONS[a.v];
      if(n && n.t==='v'){
        if(n.v==='e') out += 'เ'+ch; else if(n.v==='o') out += 'โ'+ch; else out += ch + PL_VSIGN[n.v];
        i++;
        if(tk[i+1] && tk[i+1].t==='m'){ i++; if(n.v==='i') out = out.slice(0,-1)+'ึ'; else out += 'ํ'; }
      } else if(n && n.t==='m'){ out += ch+'ํ'; i++; }
      else if(n && n.t==='c') out += ch+'ฺ';
      else out += ch+'ฺ';
    } else if(a.t==='v'){
      out += PL_VINIT[a.v];
      if(n && n.t==='m'){ i++; if(a.v==='i') out = out.slice(0,-1)+'ึ'; else out += 'ํ'; }
    } else if(a.t==='m'){ out += 'ํ'; }
    else out += a.v;
  }
  return out;
}
/* syllables of one word: [{on:[cons...], v, coda:cons|'ṃ'|null}] */
function plSyllables(word){
  const tk = plTokens(word).filter(x=>x.t!=='x');
  const syl = []; let pend = [];
  for(let i=0;i<tk.length;i++){
    const a = tk[i];
    if(a.t==='c') pend.push(a.v);
    else if(a.t==='v'){
      if(syl.length && pend.length>1){ syl[syl.length-1].coda = syl[syl.length-1].coda || pend.shift(); }
      else if(syl.length && pend.length===0){ /* vowel hiatus */ }
      syl.push({on:pend, v:a.v, coda:null}); pend = [];
    } else if(a.t==='m'){ if(syl.length) syl[syl.length-1].coda = 'ṃ'; }
  }
  if(pend.length && syl.length && !syl[syl.length-1].coda) syl[syl.length-1].coda = pend.shift();
  return syl;
}
/* Thai reading, e.g. dhammo -> ธัม-โม, buddhaṃ -> พุท-ธัง, dvāra -> ทะ-วา-ระ */
function plReadWord(word){
  const parts = [];
  for(const s of plSyllables(word)){
    const on = s.on.slice();
    while(on.length>1){ parts.push(PL_CONS[on.shift()]+'ะ'); }
    const C = on.length ? PL_CONS[on[0]] : 'อ';
    const K = s.coda==='ṃ' ? 'ง' : (s.coda ? PL_CONS[s.coda] : '');
    let x;
    if(!K){ x = s.v==='a' ? C+'ะ' : s.v==='e' ? 'เ'+C : s.v==='o' ? 'โ'+C : C+PL_VSIGN[s.v]; }
    else { x = s.v==='a' ? C+'ั'+K : s.v==='e' ? 'เ'+C+K : s.v==='o' ? 'โ'+C+K : C+PL_VSIGN[s.v]+K; }
    parts.push(x);
  }
  return parts;
}
function plRead(text, sep){ sep = sep==null ? '-' : sep; return plNorm(text).split(/[\s]+/).filter(Boolean).map(w=>w.split('-').map(p=>plReadWord(p).join(sep)).join(sep)).join(' '); }
function plSpeakText(text){ return plRead(text, ''); }

/* ---- declension ---- */
const PL_CASES = [['ปฐมา','อันว่า'],['ทุติยา','ซึ่ง · สู่'],['ตติยา','ด้วย · โดย'],['จตุตถี','แก่ · เพื่อ'],['ปัญจมี','จาก · แต่'],['ฉัฏฐี','แห่ง · ของ'],['สัตตมี','ใน · ที่'],['อาลปนะ','ดูก่อน · แน่ะ']];
/* each paradigm: 8 cases x [sg endings, pl endings]; endings are appended to base (stem minus final vowel) */
const PL_PARA = {
  'a-m':[[['o'],['ā']],[['aṃ'],['e']],[['ena'],['ehi','ebhi']],[['assa','āya'],['ānaṃ']],[['ā','amhā','asmā'],['ehi','ebhi']],[['assa'],['ānaṃ']],[['e','amhi','asmiṃ'],['esu']],[['a'],['ā']]],
  'a-nt':[[['aṃ'],['āni','ā']],[['aṃ'],['āni','e']],[['ena'],['ehi','ebhi']],[['assa','āya'],['ānaṃ']],[['ā','amhā','asmā'],['ehi','ebhi']],[['assa'],['ānaṃ']],[['e','amhi','asmiṃ'],['esu']],[['a'],['āni','ā']]],
  'ā-f':[[['ā'],['ā','āyo']],[['aṃ'],['ā','āyo']],[['āya'],['āhi','ābhi']],[['āya'],['ānaṃ']],[['āya'],['āhi','ābhi']],[['āya'],['ānaṃ']],[['āya','āyaṃ'],['āsu']],[['e'],['ā','āyo']]],
  'i-m':[[['i'],['ī','ayo']],[['iṃ'],['ī','ayo']],[['inā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['inā','imhā','ismā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['imhi','ismiṃ'],['īsu']],[['i'],['ī','ayo']]],
  'i-f':[[['i'],['ī','iyo']],[['iṃ'],['ī','iyo']],[['iyā'],['īhi','ībhi']],[['iyā'],['īnaṃ']],[['iyā'],['īhi','ībhi']],[['iyā'],['īnaṃ']],[['iyā','iyaṃ'],['īsu']],[['i'],['ī','iyo']]],
  'i-nt':[[['i','iṃ'],['īni','ī']],[['iṃ'],['īni','ī']],[['inā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['inā','imhā','ismā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['imhi','ismiṃ'],['īsu']],[['i'],['īni','ī']]],
  'ī-m':[[['ī'],['ī','ino']],[['inaṃ','iṃ'],['ī','ino']],[['inā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['inā','imhā','ismā'],['īhi','ībhi']],[['ino','issa'],['īnaṃ']],[['ini','imhi','ismiṃ'],['īsu']],[['i'],['ī','ino']]],
  'ī-f':[[['ī'],['ī','iyo']],[['iṃ'],['ī','iyo']],[['iyā'],['īhi','ībhi']],[['iyā'],['īnaṃ']],[['iyā'],['īhi','ībhi']],[['iyā'],['īnaṃ']],[['iyā','iyaṃ'],['īsu']],[['i'],['ī','iyo']]],
  'u-m':[[['u'],['ū','avo']],[['uṃ'],['ū','avo']],[['unā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['unā','umhā','usmā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['umhi','usmiṃ'],['ūsu']],[['u'],['ū','ave','avo']]],
  'u-f':[[['u'],['ū','uyo']],[['uṃ'],['ū','uyo']],[['uyā'],['ūhi','ūbhi']],[['uyā'],['ūnaṃ']],[['uyā'],['ūhi','ūbhi']],[['uyā'],['ūnaṃ']],[['uyā','uyaṃ'],['ūsu']],[['u'],['ū','uyo']]],
  'u-nt':[[['u','uṃ'],['ūni','ū']],[['uṃ'],['ūni','ū']],[['unā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['unā','umhā','usmā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['umhi','usmiṃ'],['ūsu']],[['u'],['ūni','ū']]],
  'ū-m':[[['ū'],['ū','uno']],[['uṃ'],['ū','uno']],[['unā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['unā'],['ūhi','ūbhi']],[['uno','ussa'],['ūnaṃ']],[['umhi','usmiṃ'],['ūsu']],[['u'],['ū','uno']]],
  'ū-f':[[['ū'],['ū','uyo']],[['uṃ'],['ū','uyo']],[['uyā'],['ūhi','ūbhi']],[['uyā'],['ūnaṃ']],[['uyā'],['ūhi','ūbhi']],[['uyā'],['ūnaṃ']],[['uyā','uyaṃ'],['ūsu']],[['u'],['ū','uyo']]],
  'satthu':[[['ā'],['āro']],[['āraṃ'],['āro']],[['ārā','unā'],['ārehi','ūhi']],[['u','uno','ussa'],['ārānaṃ','ānaṃ','ūnaṃ']],[['ārā'],['ārehi','ūhi']],[['u','uno','ussa'],['ārānaṃ','ānaṃ','ūnaṃ']],[['ari'],['āresu','ūsu']],[['a','ā'],['āro']]],
  'pitu':[[['ā'],['aro']],[['araṃ'],['aro','are']],[['arā','unā'],['arehi','ūhi']],[['u','uno','ussa'],['arānaṃ','ūnaṃ','ānaṃ']],[['arā'],['arehi','ūhi']],[['u','uno','ussa'],['arānaṃ','ūnaṃ','ānaṃ']],[['ari'],['aresu','ūsu']],[['a','ā'],['aro']]],
  'matu':[[['ā'],['aro']],[['araṃ'],['aro','are']],[['arā','uyā'],['arehi','ūhi']],[['u','uyā'],['arānaṃ','ūnaṃ']],[['arā','uyā'],['arehi','ūhi']],[['u','uyā'],['arānaṃ','ūnaṃ']],[['ari','uyā'],['aresu','ūsu']],[['a','ā'],['aro']]],
  'vant':[[['ā'],['anto','antā']],[['antaṃ'],['ante']],[['atā','antena'],['antehi']],[['ato','antassa'],['ataṃ','antānaṃ']],[['atā','antamhā','antasmā'],['antehi']],[['ato','antassa'],['ataṃ','antānaṃ']],[['ati','ante','antamhi','antasmiṃ'],['antesu']],[['a','ā'],['anto','antā']]],
  'manas':[[['o','aṃ'],['āni']],[['o','aṃ'],['āni','e']],[['asā','ena'],['ehi']],[['aso','assa'],['ānaṃ']],[['asā','ā','asmā'],['ehi']],[['aso','assa'],['ānaṃ']],[['asi','e','asmiṃ'],['esu']],[['a'],['āni']]]
};
/* whole-word irregular paradigms */
const PL_IRR = {
  rāja:[[['rājā'],['rājāno']],[['rājānaṃ','rājaṃ'],['rājāno']],[['raññā','rājena'],['rājūhi','rājehi']],[['rañño','rājino'],['raññaṃ','rājūnaṃ','rājānaṃ']],[['raññā'],['rājūhi','rājehi']],[['rañño','rājino'],['raññaṃ','rājūnaṃ','rājānaṃ']],[['raññe','rājini'],['rājūsu','rājesu']],[['rāja','rājā'],['rājāno']]],
  atta:[[['attā'],['attāno']],[['attānaṃ','attaṃ'],['attāno']],[['attanā','attena'],['attanehi']],[['attano'],['attānaṃ']],[['attanā'],['attanehi']],[['attano'],['attānaṃ']],[['attani'],['attanesu']],[['atta','attā'],['attāno']]],
  brahma:[[['brahmā'],['brahmāno']],[['brahmānaṃ'],['brahmāno']],[['brahmunā'],['brahmehi']],[['brahmuno','brahmassa'],['brahmānaṃ']],[['brahmunā'],['brahmehi']],[['brahmuno','brahmassa'],['brahmānaṃ']],[['brahme','brahmani'],['brahmesu']],[['brahme'],['brahmāno']]],
  go:[[['go'],['gāvo','gavo']],[['gāvaṃ','gavaṃ','gāvuṃ'],['gāvo','gavo']],[['gāvena','gavena'],['gohi','gobhi']],[['gāvassa','gavassa'],['gavaṃ','gunnaṃ','gonaṃ']],[['gāvā','gavā'],['gohi','gobhi']],[['gāvassa','gavassa'],['gavaṃ','gunnaṃ','gonaṃ']],[['gāve','gave'],['gāvesu','gavesu','gosu']],[['go'],['gāvo','gavo']]],
  amha:[[['ahaṃ'],['mayaṃ','amhe']],[['maṃ','mamaṃ'],['amhe','amhākaṃ','no']],[['mayā','me'],['amhehi','no']],[['mama','mayhaṃ','me'],['amhaṃ','amhākaṃ','no']],[['mayā'],['amhehi']],[['mama','mayhaṃ','me'],['amhaṃ','amhākaṃ','no']],[['mayi'],['amhesu']],[['—'],['—']]],
  tumha:[[['tvaṃ','tuvaṃ'],['tumhe']],[['taṃ','tavaṃ','tvaṃ'],['tumhe','tumhākaṃ','vo']],[['tvayā','tayā','te'],['tumhehi','vo']],[['tava','tuyhaṃ','te'],['tumhaṃ','tumhākaṃ','vo']],[['tvayā','tayā'],['tumhehi']],[['tava','tuyhaṃ','te'],['tumhaṃ','tumhākaṃ','vo']],[['tvayi','tayi'],['tumhesu']],[['—'],['—']]],
  ta:[[['so'],['te']],[['taṃ'],['te']],[['tena'],['tehi']],[['tassa'],['tesaṃ','tesānaṃ']],[['tamhā','tasmā'],['tehi']],[['tassa'],['tesaṃ','tesānaṃ']],[['tamhi','tasmiṃ'],['tesu']],[['—'],['—']]],
  ya:[[['yo'],['ye']],[['yaṃ'],['ye']],[['yena'],['yehi']],[['yassa'],['yesaṃ','yesānaṃ']],[['yamhā','yasmā'],['yehi']],[['yassa'],['yesaṃ','yesānaṃ']],[['yamhi','yasmiṃ'],['yesu']],[['—'],['—']]],
  ka:[[['ko'],['ke']],[['kaṃ'],['ke']],[['kena'],['kehi']],[['kassa','kissa'],['kesaṃ','kesānaṃ']],[['kamhā','kasmā'],['kehi']],[['kassa','kissa'],['kesaṃ','kesānaṃ']],[['kamhi','kasmiṃ','kimhi','kismiṃ'],['kesu']],[['—'],['—']]],
  eta:[[['eso'],['ete']],[['etaṃ'],['ete']],[['etena'],['etehi']],[['etassa'],['etesaṃ','etesānaṃ']],[['etamhā','etasmā'],['etehi']],[['etassa'],['etesaṃ','etesānaṃ']],[['etamhi','etasmiṃ'],['etesu']],[['—'],['—']]],
  ima:[[['ayaṃ'],['ime']],[['imaṃ'],['ime']],[['iminā','anena'],['imehi','ehi']],[['imassa','assa'],['imesaṃ','esaṃ']],[['imamhā','imasmā','asmā'],['imehi','ehi']],[['imassa','assa'],['imesaṃ','esaṃ']],[['imamhi','imasmiṃ','asmiṃ'],['imesu','esu']],[['—'],['—']]],
  sabba:[[['sabbo'],['sabbe']],[['sabbaṃ'],['sabbe']],[['sabbena'],['sabbehi']],[['sabbassa'],['sabbesaṃ','sabbesānaṃ']],[['sabbamhā','sabbasmā'],['sabbehi']],[['sabbassa'],['sabbesaṃ','sabbesānaṃ']],[['sabbamhi','sabbasmiṃ'],['sabbesu']],[['sabba'],['sabbe']]],
  atthi:null
};
const PL_POS = {
  m:['ปุํ.','นามนาม · ปุงลิงค์ (เพศชาย)'], f:['อิต.','นามนาม · อิตถีลิงค์ (เพศหญิง)'], nt:['นปุํ.','นามนาม · นปุงสกลิงค์ (ไม่ใช่ชายไม่ใช่หญิง)'],
  adj:['คุณ.','คุณนาม (คำคุณศัพท์) · เปลี่ยนรูปได้ทั้ง 3 ลิงค์ตามนามที่ขยาย'], v:['ก.','กิริยาอาขยาต (คำกริยา)'], ind:['อัพ.','อัพยยศัพท์ (คำที่ไม่เปลี่ยนรูป: นิบาต อุปสรรค ฯลฯ)'],
  pron:['สัพ.','สัพพนาม (คำแทนนาม)'], num:['สํ.','สังขยา (คำบอกจำนวน)'], pp:['กิตก์','กิริยากิตก์ อดีตกาล (ต ปัจจัย) · ใช้เป็นกริยาหรือคุณศัพท์'],
  ger:['ตฺวา','กิริยากิตก์ · ปุพพกาลกิริยา (ทำแล้วจึง…)'], prp:['อนฺต','กิริยากิตก์ ปัจจุบันกาล (อนฺต/มาน ปัจจัย) · กำลัง…'],
  inf:['ตุํ','กิริยากิตก์ · ตุมัตถะ (เพื่อจะ…)'], pfx:['อุป.','อุปสรรค (คำเติมหน้า)'], phr:['วลี','วลี / บทสวด']
};
const PL_KARANT = {a:'อ-การันต์',ā:'อา-การันต์',i:'อิ-การันต์',ī:'อี-การันต์',u:'อุ-การันต์',ū:'อู-การันต์',o:'โอ-การันต์'};
function plPosParts(pos){ const [p, sub] = String(pos||'').split(':'); return {p, sub:sub||''}; }
function plParadigm(word, pos){
  const {p, sub} = plPosParts(pos);
  const w = plNorm(word);
  if(sub && PL_IRR[sub] !== undefined && PL_IRR[sub]) return {forms:PL_IRR[sub], base:null, label:sub};
  let gender = p==='adj' || p==='pp' || p==='prp' ? 'm' : p;
  if(!['m','f','nt'].includes(gender)) return null;
  const last = w.slice(-1);
  let key;
  if(sub==='vant'){ if(!w.endsWith('antu')) return null; return {forms:PL_PARA.vant, base:w.slice(0,-4), label:'vant'}; }
  if(sub==='satthu' || sub==='pitu' || sub==='matu' || sub==='manas'){ key = sub; }
  else if(last==='a') key = gender==='nt' ? 'a-nt' : gender==='f' ? 'ā-f' : 'a-m';
  else if(last==='ā') key = 'ā-f';
  else if(last==='i') key = gender==='nt' ? 'i-nt' : gender==='f' ? 'i-f' : 'i-m';
  else if(last==='ī') key = gender==='f' ? 'ī-f' : 'ī-m';
  else if(last==='u') key = gender==='nt' ? 'u-nt' : gender==='f' ? 'u-f' : 'u-m';
  else if(last==='ū') key = gender==='f' ? 'ū-f' : 'ū-m';
  if(!key || !PL_PARA[key]) return null;
  return {forms:PL_PARA[key], base:w.slice(0,-1), label:key};
}
function plDecline(word, pos){
  const pd = plParadigm(word, pos); if(!pd) return null;
  return pd.forms.map(([sg, pl])=>[sg.map(e=>pd.base==null ? e : pd.base+e), pl.map(e=>pd.base==null ? e : pd.base+e)]);
}
/* feminine / neuter hints for adjectives */
function plAdjGenders(word){
  const w = plNorm(word), last = w.slice(-1);
  if(w.endsWith('antu')){ const b = w.slice(0,-4); return {m:b+'ā', f:b+'antī', nt:b+'antaṃ'}; }
  if(last==='a') return {m:w.slice(0,-1)+'o', f:w.slice(0,-1)+'ā', nt:w+'ṃ'};
  if(last==='ī') return {m:w, f:w.slice(0,-1)+'inī', nt:w.slice(0,-1)+'i'};
  if(last==='u') return {m:w, f:w, nt:w};
  return null;
}
/* ---- conjugation ---- */
const PL_PERSONS = ['ปฐมบุรุษ (เขา/เธอ)','มัชฌิมบุรุษ (ท่าน/เธอ)','อุตตมบุรุษ (ฉัน/เรา)'];
const PL_TENSES = [['วัตตมานา','ปัจจุบันกาล · ย่อม…/กำลัง…'],['ปัญจมี','คำสั่ง ขอร้อง อวยพร · จง…'],['สัตตมี','ความเป็นไปได้ · ควร…/พึง…'],['ภวิสสันติ','อนาคตกาล · จัก…']];
const PL_IRR_VERB = {
  atthi:[[['atthi','santi'],['asi','attha'],['asmi','amhi','asma','amha']],[['atthu','santu'],['āhi','attha'],['asmi','asma']],[['siyā','assa','siyuṃ'],['assa','assatha'],['assaṃ','assāma']],[['bhavissati','bhavissanti'],['bhavissasi','bhavissatha'],['bhavissāmi','bhavissāma']]]
};
function plConjugate(word, extra){
  const w = plNorm(word);
  if(PL_IRR_VERB[w]){ const t = PL_IRR_VERB[w]; return t.map(rows=>rows.map(r=>r.length>2 ? [r.slice(0,Math.ceil(r.length/2)), r.slice(Math.ceil(r.length/2))] : [[r[0]],[r[1]]])); }
  if(!/ti$/.test(w)) return null;
  const st = w.slice(0,-2), last = st.slice(-1);
  if(!['a','ā','e','o'].includes(last)) return null;
  const sh = last==='ā' ? st.slice(0,-1)+'a' : st;          // vowel shortened before -nti
  const lng = last==='a' ? st.slice(0,-1)+'ā' : st;          // lengthened before -mi/-ma
  const b = st.slice(0,-1);
  const pres = [[[st+'ti'],[sh+'nti']],[[st+'si'],[st+'tha']],[[lng+'mi'],[lng+'ma']]];
  const imp = [[[st+'tu'],[sh+'ntu']],[last==='a' ? [st, lng+'hi'] : [st+'hi'],[st+'tha']],[[lng+'mi'],[lng+'ma']]];
  const opt = [[[b+'eyya'],[b+'eyyuṃ']],[[b+'eyyāsi'],[b+'eyyātha']],[[b+'eyyāmi'],[b+'eyyāma']]];
  let fut3 = (extra && extra.fut) ? plNorm(extra.fut) : (last==='e' ? st+'ssati' : b+'issati');
  const fb = fut3.replace(/ssati$/,'ss');
  const fut = [[[fb+'ati'],[fb+'anti']],[[fb+'asi'],[fb+'atha']],[[fb+'āmi'],[fb+'āma']]];
  return [pres, imp, opt, fut];
}
/* "√gam · pp:gata · ger:gantvā · fut:gamissati · note" */
function plParseExtra(x){
  const out = {root:'', pp:'', ger:'', fut:'', inf:'', aor:'', note:'', from:''};
  if(!x) return out;
  String(x).split(/\s*;\s*/).forEach(part=>{
    const m = part.match(/^(pp|ger|fut|inf|aor|from):\s*(.+)$/);
    if(m) out[m[1]] = m[2].trim();
    else if(/^√/.test(part)) out.root = part.trim();
    else if(part.trim()) out.note += (out.note ? ' · ' : '') + part.trim();
  });
  return out;
}
