// Parses data/L1..L6.txt into a compact VOCAB_RAW object and validates every entry.
const fs = require('fs');
const path = require('path');
eval(fs.readFileSync(path.join(__dirname, 'pali-engine.js'), 'utf8'));

const POS_OK = new Set(['m','f','nt','adj','v','ind','pron','num','pp','ger','prp','inf','pfx','phr']);
const ALLOWED = /^[a-zāīūṃṅñṭḍṇḷ \-']+$/;
function load(){
  const seen = new Set(), out = {}, problems = [];
  let total = 0;
  for(let lv=1; lv<=6; lv++){
    const lines = fs.readFileSync(path.join(__dirname, 'data', 'L'+lv+'.txt'), 'utf8').split('\n');
    out[lv] = [];
    lines.forEach((line, n)=>{
      line = line.trim();
      if(!line || line.startsWith('#')) return;
      const parts = line.split('|');
      if(parts.length < 3){ problems.push(`L${lv}:${n+1} too few fields: ${line}`); return; }
      const [roman, pos, th, extra=''] = parts.map(s=>s.trim());
      const w = plNorm(roman);
      if(!ALLOWED.test(w)) problems.push(`L${lv}:${n+1} bad chars in "${roman}"`);
      const p = pos.split(':')[0];
      if(!POS_OK.has(p)) problems.push(`L${lv}:${n+1} bad pos "${pos}"`);
      if(!th) problems.push(`L${lv}:${n+1} empty meaning`);
      if(/[^\u0E00-\u0E7F\s()0-9.,/·\-–—"'a-zA-Zāīūṃṅñṭḍṇḷ:;+=…]/.test(th)) problems.push(`L${lv}:${n+1} odd chars in meaning "${th}"`);
      const key = w+'|'+p;
      if(seen.has(key)) return;            // duplicates: keep the first (lower) level
      seen.add(key);
      // make sure the grammar helpers do not throw
      try{ plThai(w); plRead(w); if(['m','f','nt','adj','pp'].includes(p) || pos.includes(':')) plDecline(w, pos); if(p==='v') plConjugate(w, plParseExtra(extra)); }
      catch(e){ problems.push(`L${lv}:${n+1} engine error ${e}`); }
      out[lv].push([w, pos, th, extra]);
      total++;
    });
  }
  return {vocab:out, total, problems};
}
if(require.main === module){
  const r = load();
  r.problems.forEach(p=>console.log('!', p));
  for(const lv in r.vocab) console.log('level', lv, r.vocab[lv].length);
  console.log('total', r.total);
}
module.exports = {load};
