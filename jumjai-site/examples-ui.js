/* JUMJAI · example sentences (shared by zh / ja / en / ko)
   Shows up to 2 example sentences after each quiz answer and in the word card.
   Data: window.JJ_EXAMPLES = { headword: [[sentence, reading, thai], ...] } from each app's examples.js.
   Chinese also falls back to the sentence already built into the app (offlineUsage). */
(function(){
  var LANG = (document.documentElement.getAttribute('data-app') || location.pathname.split('/')[1] || '').toLowerCase();
  var SPK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a3 3 0 0 1 0 6"/></svg>';

  var css = document.createElement('style');
  css.textContent =
    '.jj-ex{margin-top:14px;background:var(--surface,#fff);border:1px solid var(--border,#ddd);border-radius:14px;padding:12px 14px;text-align:left;}' +
    '.jj-ex-label{font-size:12px;font-weight:700;color:var(--muted,#777);margin-bottom:6px;}' +
    '.jj-ex-item + .jj-ex-item{margin-top:10px;padding-top:10px;border-top:1px dashed var(--border,#ddd);}' +
    '.jj-ex-s{font-size:16px;line-height:1.5;color:var(--ink,#222);display:flex;gap:8px;align-items:flex-start;}' +
    '.jj-ex-s span{flex:1;min-width:0;overflow-wrap:anywhere;}' +
    '.jj-ex-r{font-size:12.5px;color:var(--muted,#777);margin-top:2px;}' +
    '.jj-ex-t{font-size:14px;color:var(--muted,#666);margin-top:2px;line-height:1.5;}' +
    '.jj-ex-say{width:30px;height:30px;flex:0 0 auto;border-radius:50%;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--accent,#c0392b);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;}';
  document.head.appendChild(css);

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function data(){ return window.JJ_EXAMPLES || {}; }
  function wordAt(lv, idx){ try{ return VOCAB[lv][idx]; }catch(e){ return null; } }

  function examplesFor(w, lv, idx, skipBuiltIn){
    if(!w) return [];
    var list = (data()[w[0]] || []).slice();
    if(!skipBuiltIn && list.length < 2 && typeof offlineUsage === 'function' && lv != null){
      try{
        var u = offlineUsage(lv, idx);
        ((u && u.examples) || []).forEach(function(e){
          var s = e.cn || e.jp || e.en || e.ko || '';
          if(s && !list.some(function(x){ return x[0] === s; })) list.unshift([s, e.py || '', e.th || '', e.en || '']);
        });
      }catch(e){}
    }
    return list.slice(0, 2);
  }

  function html(list){
    var EN = window.JJ_BASE === 'en';
    return '<div class="jj-ex-label">' + (EN ? 'Example sentences' : 'ตัวอย่างประโยค') + '</div>' + list.map(function(x){
      // English base: use an English translation when we have one; the English app needs none; otherwise keep Thai
      var t = EN ? (x[3] || (LANG === 'en' ? '' : x[2])) : x[2];
      return '<div class="jj-ex-item"><div class="jj-ex-s" lang="' + esc(LANG) + '"><span>' + esc(x[0]) + '</span>' +
        '<button type="button" class="jj-ex-say" data-jjsay="' + esc(x[0]) + '" aria-label="ฟังประโยค">' + SPK + '</button></div>' +
        (x[1] ? '<div class="jj-ex-r">' + esc(x[1]) + '</div>' : '') +
        (t ? '<div class="jj-ex-t">' + esc(t) + '</div>' : '') + '</div>';
    }).join('');
  }
  function wire(box){
    box.querySelectorAll('[data-jjsay]').forEach(function(b){
      b.addEventListener('click', function(ev){ ev.stopPropagation(); try{ speak(b.getAttribute('data-jjsay')); }catch(e){} });
    });
  }

  /* ---- quiz: after an answer, add the box above the "จบรอบ / ข้อถัดไป" row ---- */
  function quizTick(){
    var q; try{ q = S.quiz; }catch(e){ return; }
    if(!q || !q.word || !q.answered) return;
    var end = document.getElementById('endQBtn'); if(!end) return;
    var w = q.word.w || wordAt(q.word.lv, q.word.idx);
    if(!w) return;
    var key = String(w[0]);
    var old = document.getElementById('jjQuizEx');
    if(old && old.getAttribute('data-key') === key) return;
    if(old) old.remove();
    var list = examplesFor(w, q.word.lv, q.word.idx, false);
    if(!list.length) return;
    var box = document.createElement('div');
    box.className = 'jj-ex'; box.id = 'jjQuizEx'; box.setAttribute('data-key', key);
    box.innerHTML = html(list);
    var row = end.parentElement;
    row.parentElement.insertBefore(box, row);
    wire(box);
  }

  /* ---- word card: append under the sheet content ---- */
  function addToSheet(lv, idx){
    var sheet = document.querySelector('.sheet'); if(!sheet || sheet.querySelector('.jj-ex')) return;
    var w = wordAt(lv, idx);
    var shown = sheet.textContent || '';
    var list = examplesFor(w, lv, idx, true).filter(function(x){ return shown.indexOf(x[0]) < 0; });
    if(!list.length) return;
    var box = document.createElement('div');
    box.className = 'jj-ex';
    box.innerHTML = html(list);
    var close = sheet.querySelector('.sheet-close, [data-close], .btn.block:last-child');
    if(close && close.parentElement === sheet) sheet.insertBefore(box, close); else sheet.appendChild(box);
    wire(box);
  }

  function hook(){
    if(typeof window.openWordSheet === 'function' && !window.openWordSheet.__jj){
      var orig = window.openWordSheet;
      var wrapped = function(lv, idx){ var r = orig.apply(this, arguments); setTimeout(function(){ addToSheet(lv, idx); }, 30); return r; };
      wrapped.__jj = true;
      window.openWordSheet = wrapped;
    }
    var pending = false;
    new MutationObserver(function(){
      if(pending) return; pending = true;
      requestAnimationFrame(function(){ pending = false; quizTick(); });
    }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['class']});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
