/* JUMJAI ui.js · โฟกัส ล็อกหน้า และปุ่มย้อนกลับ ของแผ่นข้อมูลทุกแอป (โหลดก่อนสคริปต์แอป) */
(function(){
  var opener = null, isOpen = false, pushed = false, ignorePop = false;
  function sheetEl(){ return document.querySelector('body > .sheet-backdrop'); }
  function closeTop(bd){ var b = bd.querySelector('#closeSheetBtn, #closeAuthBtn'); if(b) b.click(); else bd.remove(); }
  function focusSoon(el){ if(el && el.isConnected) el.focus({preventScroll:true}); }
  // เฉพาะเนื้อหากับเมนู ไม่ใช่ #app เพราะ toast ต้องยังถูกอ่านออกเสียงได้
  function setInert(on){ ['view-root','bottomNav'].forEach(function(id){ var el = document.getElementById(id); if(el) el.inert = on; }); }
  // ปิดแผ่นทางไหนก็ตาม (ปุ่ม Escape ย้อนกลับ หรือแอปเอาออกเองหลังเข้าสู่ระบบ) จะมาจบที่นี่
  function sync(){
    var bd = sheetEl();
    if(bd){
      var s = bd.querySelector('.sheet');
      if(!s || s.dataset.ui) return;
      s.dataset.ui = '1';
      s.setAttribute('role','dialog'); s.setAttribute('aria-modal','true');
      if(!s.getAttribute('aria-label')) s.setAttribute('aria-label','รายละเอียดคำศัพท์');
      if(!isOpen){
        isOpen = true;
        opener = document.activeElement === document.body ? null : document.activeElement;
        document.documentElement.style.overflow = 'hidden';
        if(!pushed){ history.pushState({jjSheet:1}, ''); pushed = true; }
      }
      setInert(true);
      s.tabIndex = -1; s.style.outline = 'none'; focusSoon(s);
    }else if(isOpen){
      isOpen = false;
      setInert(false); document.documentElement.style.overflow = '';
      focusSoon(opener); opener = null;
      if(pushed){ pushed = false; ignorePop = true; history.back(); }
    }
  }
  // รีโหลดขณะแผ่นเปิดอยู่: เอารายการประวัติที่ค้างออก ไม่ให้กดย้อนกลับแล้วเงียบ
  if(history.state && history.state.jjSheet){ ignorePop = true; history.back(); }
  addEventListener('popstate', function(){
    // ลิงก์เข้าสู่ระบบที่ใช้แล้วต้องไม่กลับมาในแถบที่อยู่
    if(window.jjLinkUsed && location.search) history.replaceState(history.state, '', location.pathname);
    if(ignorePop){ ignorePop = false; if(isOpen && pushed) history.pushState({jjSheet:1}, ''); return; }
    var bd = sheetEl();
    if(bd){ pushed = false; closeTop(bd); }
  });
  document.addEventListener('keydown', function(e){
    var bd = sheetEl();
    if(e.key === 'Escape' && bd){ e.preventDefault(); e.stopImmediatePropagation(); closeTop(bd); return; }
    // ปุ่มจริงที่โฟกัสอยู่ต้องทำงานของตัวเอง ไม่ใช่คีย์ลัดของหน้า (U11, B21)
    if((e.key === ' ' || e.key === 'Enter') && e.target.closest){
      if(e.target.closest('button, a, summary, select, input, textarea')){
        if(!e.target.closest('.quiz-opt, input, textarea, select')) e.stopImmediatePropagation();
        return;
      }
      var r = e.target.closest('.word-row[role="button"]');
      if(r){ e.preventDefault(); e.stopImmediatePropagation(); r.click(); }
    }
  }, true);
  // จอเตี้ย: เลื่อนให้เห็นคำตอบที่ถูก ไม่ให้ปุ่ม "ข้อถัดไป" บัง (ข้อสอบเลื่อนไปที่คำอธิบายเองอยู่แล้ว)
  document.addEventListener('click', function(e){
    if(!e.target.closest('.quiz-opt') || document.getElementById('exExpl')) return;
    var c = document.querySelector('.quiz-opt.correct');
    var o = document.querySelectorAll('.quiz-opt');
    if(c){ o[o.length-1].scrollIntoView({block:'nearest'}); c.scrollIntoView({block:'nearest'}); }
  });
  document.addEventListener('DOMContentLoaded', function(){
    var t = document.getElementById('toast');
    if(t){ t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); }
    new MutationObserver(sync).observe(document.body, {childList:true});
  });
})();
