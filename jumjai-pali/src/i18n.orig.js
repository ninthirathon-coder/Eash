/* JUMJAI · base-language switch (Thai / English)
   - Adds a "TH / EN" chip next to the language switch (and on the home page).
   - In English mode it translates the interface (text nodes, placeholders, aria-labels)
     and swaps Thai word meanings for English ones from <app>/gloss-en.js (window.JJ_GLOSS_EN = {headword: english}).
   - Meanings with no English yet stay in Thai, so nothing ever shows blank. */
(function(){
  var KEY = 'jumjai_base';
  var base = 'th';
  try{ base = localStorage.getItem(KEY) === 'en' ? 'en' : 'th'; }catch(e){}
  window.JJ_BASE = base;
  var APP = (document.documentElement.getAttribute('data-app') || '').toLowerCase();

  /* ---------- toggle chip ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.jj-base{display:inline-flex;align-items:center;gap:0;border:2px solid var(--border,#1E1A3C);border-radius:999px;overflow:hidden;background:var(--surface,#fff);font:600 12px/1 system-ui,sans-serif;white-space:nowrap;flex:0 0 auto;box-shadow:0 2px 0 var(--edge,#1E1A3C);padding:0;cursor:pointer;}' +
    '.jj-base span{padding:6px 8px;color:var(--ink,#1E1A3C);}' +
    '.jj-base span.on{background:var(--accent,#6B4EFF);color:#fff;}' +
    '.jj-base-fixed{position:fixed;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:50;}';
  (document.head || document.documentElement).appendChild(css);

  function chip(){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'jj-base';
    b.setAttribute('aria-label', base === 'en' ? 'Base language: English (tap for Thai)' : 'ภาษาที่ใช้เรียน: ไทย (แตะเพื่อเปลี่ยนเป็นอังกฤษ)');
    b.innerHTML = '<span class="' + (base === 'th' ? 'on' : '') + '">TH</span><span class="' + (base === 'en' ? 'on' : '') + '">EN</span>';
    b.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      try{ localStorage.setItem(KEY, base === 'en' ? 'th' : 'en'); }catch(e){}
      location.reload();
    });
    return b;
  }
  function placeChip(){
    if(document.querySelector('.jj-base')) return;
    var host = document.querySelector('.header-actions');
    if(host){ host.insertBefore(chip(), host.firstChild); return; }
    if(!APP){ var c = chip(); c.classList.add('jj-base-fixed'); document.body.appendChild(c); }
  }

  if(base !== 'en'){
    var obs0 = new MutationObserver(placeChip);
    function start0(){ placeChip(); obs0.observe(document.body, {childList:true, subtree:true}); }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start0); else start0();
    return;
  }
  document.documentElement.lang = 'en';

  /* ---------- interface dictionary (exact text after trim) ---------- */
  var LANGNAME = {zh:'Chinese', ja:'Japanese', ko:'Korean', es:'Spanish', en:'English'}[APP] || '';
  var UI = {
    'หน้าแรก':'Home','เรียนศัพท์':'Learn','ฝึกทำ':'Practice','ทบทวน':'Review','สถิติ':'Stats',
    '⇄ ภาษา':'⇄ Language','ภาษา':'Language','ค้นหา':'Search','ความหมาย':'Meaning',
    'คำประจำวัน':'Word of the day','ทบทวนวันนี้':'Review today','คำ':'words','ถึงกำหนดตามรอบทวนซ้ำ':'due for spaced review',
    'เริ่มทบทวน':'Start review','เริ่มแบบฝึกหัด':'Start practice','แบบฝึกหัด':'Practice','เรียนแล้ว':'Learned',
    'ระดับคำศัพท์':'Vocabulary levels','จำได้ / ทั้งหมด':'Known / total','ไม่พบคำศัพท์ที่ค้นหา':'No matching words',
    'แฟลชการ์ด':'Flashcards','รายการคำ':'Word list','ไม่มีคำในหมวดนี้':'No words in this group','ย้อนกลับ':'Back',
    'ปิด':'Close','กลับหน้าแรก':'Back to home','วิธีใช้':'How to use','ใช้คู่กับ':'Used with','ฟังประโยค':'Play sentence',
    'ข้อควรระวัง:':'Watch out:','กำลังโหลด...':'Loading...','ให้ AI อธิบายวิธีใช้ + ตัวอย่างประโยค':'Ask AI to explain usage + examples',
    'สร้างครั้งเดียว แล้วบันทึกไว้ให้ทุกคนเปิดดูต่อได้ทันที':'Generated once and saved for everyone',
    'ลองอีกครั้ง':'Try again','ตามลำดับ':'In order','สุ่ม':'Shuffle','ครบชุดแล้ว':'Set complete','ย้อนดูคำสุดท้าย':'See last word',
    'เริ่มรอบใหม่':'Start again','การ์ดคำ':'Word card','แตะเพื่อพลิกดูความหมาย':'Tap to flip','แตะการ์ดเพื่อดูความหมาย · ปัดซ้าย/ขวาเพื่อเปลี่ยนคำ':'Tap the card to see the meaning · swipe left/right to change word',
    'แตะเพื่อพลิกกลับ':'Tap to flip back','ฟังเสียง':'Listen','ดูความหมาย':'Show meaning','ดูคำตอบ':'Show answer','ยังไม่รู้':"Don't know",'รู้แล้ว':'Know it',
    'คำก่อนหน้า':'Previous word','พลิกการ์ด':'Flip card','คำถัดไป':'Next word','รูปแบบคำถาม':'Question type','ทิศทางคำถาม':'Question direction',
    'จำนวนข้อต่อรอบ':'Questions per round','ไม่จำกัด':'Unlimited','เลือกระดับ':'Choose level','เลือกระดับที่จะทดสอบ':'Choose a level to test',
    'ข้อ':'Q','จบรอบ':'End round','ข้อถัดไป':'Next','ดูผลคะแนน':'See results','ยอดเยี่ยมมาก!':'Excellent!','เก่งมาก!':'Well done!',
    'ดีแล้ว ฝึกต่ออีกนิด':'Good — keep practising','ไม่เป็นไร ลองอีกรอบนะ':'No worries, try another round','คุณตอบ:':'You answered:',
    'ถูก':'Correct','เปลี่ยนระดับ':'Change level','เล่นอีกรอบ':'Play again','คำเหล่านี้ถูกส่งเข้า "ทบทวน" ให้อัตโนมัติแล้ว':'These words were added to Review automatically',
    'ทบทวนคำศัพท์':'Review words','ทบทวนครบแล้ว':'Review complete','คำในรอบนี้!':'words this round!','ไปเรียนคำศัพท์ใหม่':'Learn new words',
    'ยังไม่มีคำศัพท์ที่ต้องทบทวนตอนนี้':'Nothing to review right now','แตะการ์ดเพื่อเผยความหมาย':'Tap the card to reveal the meaning',
    'สถิติการเรียนรู้':'Learning stats','สถิติและการตั้งค่า':'Stats & settings','ความคืบหน้า':'Progress','ความคืบหน้าโดยรวม':'Overall progress',
    'คำที่จำได้แล้ว':'Words known','คำที่จำได้แล้ว (กล่อง 4+)':'Words known (box 4+)','ยังไม่ได้เรียน':'Not started','ความแม่นยำสะสม':'Overall accuracy',
    'รอทบทวนวันนี้':'Due today','จำนวนคำที่ทบทวน 7 วันล่าสุด':'Words reviewed, last 7 days','กิจกรรมทบทวน 7 วันล่าสุด':'Review activity, last 7 days',
    'ความคืบหน้าแยกตามระดับ':'Progress by level','การแสดงผลและเสียง':'Display & sound','เสียงอ่าน':'Voice','ลองฟัง':'Test voice',
    'สถิติผู้ใช้เว็บ (เห็นเฉพาะเจ้าของ)':'Site stats (owner only)','ผู้เรียนที่ล็อกอิน (ไม่ซ้ำ)':'Signed-in learners (unique)',
    'เข้าสู่ระบบเพื่อซิงก์ข้ามเครื่อง':'Sign in to sync across devices','บันทึกความคืบหน้าในเครื่องนี้':'Progress saved on this device',
    'บัญชีของคุณ':'Your account','ออกจากระบบ':'Sign out','เสร็จ':'Done','เข้าสู่ระบบ':'Sign in',
    'เข้าสู่ระบบเพื่อเก็บความคืบหน้าไว้ในบัญชี แล้วเรียนต่อได้ทุกเครื่อง ความคืบหน้าที่ทำไว้ในเครื่องนี้จะถูกย้ายเข้าบัญชีด้วย':'Sign in to keep your progress in your account and continue on any device. Progress on this device will be moved to your account.',
    'ความคืบหน้าของคุณซิงก์อัตโนมัติ เปิดเว็บนี้จากเครื่องไหนแล้วเข้าสู่ระบบด้วยบัญชีเดียวกันก็เรียนต่อได้ทันที':'Your progress syncs automatically. Sign in with the same account on any device to continue.',
    'ดำเนินการต่อด้วย Google':'Continue with Google','หรือใช้อีเมล':'or use email','อีเมล':'Email','ส่งลิงก์เข้าสู่ระบบทางอีเมล':'Email me a sign-in link','ไว้ทีหลัง':'Later',
    'เข้าสู่ระบบแล้ว':'Signed in','ออกจากระบบแล้ว':'Signed out',
    'แบบฝึก':'Exercise','แบบฝึกตามระดับ · 50 ข้อ':'Level exercises · 50 questions','ดีที่สุด':'Best','ฟัง':'Listen','ถูกต้อง':'Correct','ถูกต้อง!':'Correct!','ยังไม่ถูก':'Not quite',
    'ผลแบบฝึก':'Exercise results','คะแนนดีที่สุด':'Best score','ทำใหม่ทั้งชุด':'Redo all','กลับ':'Back','ข้อที่ตอบผิด':'Wrong answers','พักไว้ก่อน':'Pause','ออก':'Exit',
    'ข้อสอบเสมือนจริง: เติมคำ · การอ่าน · ความหมาย · อ่านจับใจความ — มีคำอธิบายภาษาไทยทุกข้อ':'Exam-style: fill in · reading · meaning · comprehension — every question explained (in Thai)',
    'เติมคำในช่องว่าง':'Fill in the blank','การอ่าน / ออกเสียง':'Reading / pronunciation','อ่านจับใจความ':'Reading comprehension',
    'คำที่ติดดาว':'Starred words','ติดดาว':'Star','ยังจำไม่ได้':'Not known yet','คำอย่างเดียว':'Word only','ความหมายไทย':'English meaning',
    'ฟังแล้วเลือกความหมาย':'Listen and choose the meaning','ฟังอีกครั้ง':'Listen again','ออกจากแบบฝึกหัด':'Exit practice','เห็นแล้ว':'Seen',
    'คำที่คุณเปิดดู ฝึกทำ หรือกด "ยังไม่รู้" จะกลับมาที่นี่ตามรอบ 1 · 3 · 7 · 14 · 30 วัน':'Words you open, practise or mark "Don\'t know" come back here after 1 · 3 · 7 · 14 · 30 days',
    'แสดงเพิ่มอีก':'Show more','เช่น':'e.g.','ตัวอย่างประโยค':'Example sentences','อ่านว่า':'reads','แสดง':'Show','ซ่อน':'Hide','เปิด':'On',
    'คำอ่านบนโจทย์':'Reading on question','แสดงคำอ่าน':'Show reading','ซ่อนคำอ่าน':'Hide reading','บนโจทย์':'on question',
    'ฝึกสะกดคำ':'Spelling','สะกดคำ':'Spell','แสดง IPA':'Show IPA','ซ่อน IPA':'Hide IPA','เสียง IPA':'IPA sounds','เรียง A–Z':'A–Z',
    'พิมพ์คำตอบ':'Type your answer','ตรวจคำตอบ':'Check','คำตอบที่ถูก:':'Correct answer:','สำเนียง':'Accent','สลับสำเนียง':'Switch accent',
    'ใช้กับคำอ่าน IPA และเสียงอ่าน':'Used for IPA and voice','แสดง IPA ในรายการคำ':'Show IPA in word list','ฟังตัวอย่าง':'Listen to example','วิธีออกเสียง:':'How to say it:',
    'พยัญชนะ':'Consonants','สระ':'Vowels','สระเสียงสั้น':'Short vowels','สระเสียงยาว':'Long vowels','สระประสม':'Diphthongs',
    'ระดับ CEFR':'CEFR levels','ระดับ JLPT':'JLPT levels','ระดับ HSK':'HSK levels','ระดับ':'Level',
    'คันจิ':'Kanji','ตารางคานะ':'Kana chart','ฮิรางานะ':'Hiragana','คาตากานะ':'Katakana','แสดงโรมาจิ':'Show romaji',
    'ฮันกึล':'Hangul','ตัวอักษรฮันกึล':'Hangul letters','แสดงคำอ่านโรมัน':'Show romanization','พยัญชนะพื้นฐาน':'Basic consonants','สระพื้นฐาน':'Basic vowels','สระผสม':'Compound vowels',
    'รากศัพท์':'Radicals','ทุกระดับ':'All levels','ตัวร่วม':'Shared characters','ตัวอักษรร่วม':'Shared characters','ดูทุกคำที่มี':'See all words with it','ไม่มีคำอื่นที่ใช้ตัวนี้':'No other words use this character',
    'วันนี้จะเรียนภาษาอะไร':'What will you learn today?','เลือกได้ทุกเมื่อ ความคืบหน้าของแต่ละภาษาแยกกัน':'Switch any time — each language keeps its own progress',
    'ภาษาจีน':'Chinese','ภาษาญี่ปุ่น':'Japanese','ภาษาอังกฤษ':'English','ภาษาเกาหลี':'Korean','ภาษาสเปน':'Spanish','เรียนล่าสุด':'Last studied',
    'คำศัพท์ HSK 3.0 พร้อมพินอินและตัวอักษรร่วม':'HSK 3.0 vocabulary with pinyin and shared characters',
    'คำศัพท์ JLPT N5–N1 พร้อมคานะและคันจิ':'JLPT N5–N1 vocabulary with kana and kanji',
    'คำศัพท์ CEFR A1–C2 (รวม Oxford 5000) พร้อม IPA':'CEFR A1–C2 vocabulary, including the Oxford 5000, with IPA',
    'คำศัพท์ความถี่สูง 5,300 คำ พร้อมฮันกึลและคำอ่าน':'5,300 high-frequency words with Hangul and romanization',
    'คำศัพท์ที่ใช้บ่อย CEFR A1–C2 พร้อม IPA สำเนียงสเปนและละตินอเมริกา':'Common words, CEFR A1–C2, with Spain and Latin American IPA',
    'ครั้งต่อไปที่เปิด JUMJAI จะเข้าภาษาที่เรียนล่าสุดให้เลย เปลี่ยนภาษาได้จากปุ่ม':'Next time you open JUMJAI it goes straight to your last language. Switch with the',
    'มุมขวาบนของแอป':'button at the top right of the app.',
    'เริ่มต้น':'Beginner','พื้นฐาน':'Elementary','กลาง':'Intermediate','กลาง-สูง':'Upper-intermediate','สูง':'Advanced','สูงสุด':'Mastery',
    'ต้น 1':'Beg 1','ต้น 2':'Beg 2','กลาง 1':'Int 1','กลาง 2':'Int 2','ต้น':'Beg',
    'คำนาม':'noun','คำกริยา':'verb','คำคุณศัพท์':'adjective','คำกริยาวิเศษณ์':'adverb','คำสรรพนาม':'pronoun','คำบุพบท':'preposition',
    'คำกำหนดนาม':'determiner','ตัวเลข':'number','คำสันธาน':'conjunction','คำอุทาน':'exclamation','กริยาช่วย':'auxiliary','คำนำหน้านาม':'article',
    'คำนามเพศชาย (el)':'masculine noun (el)','คำนามเพศหญิง (la)':'feminine noun (la)',
    'อา':'Su','จ':'M','อ':'Tu','พ':'W','พฤ':'Th','ศ':'F','ส':'Sa',
    'สเปน':'Spain','ละตินฯ':'Latin Am.','ละตินอเมริกา':'Latin America','อเมริกัน':'American','อังกฤษ':'British','ญี่ปุ่น':'Japanese','เกาหลี':'Korean','จีน (จีนแผ่นดินใหญ่)':'Chinese (Mainland)',
    'ดูรายละเอียดและคำในตระกูลเดียวกัน →':'See details and word family →','ดูรายละเอียดและคำที่มีรากเดียวกัน →':'See details and related words →',
    'ดูคันจิและคำอื่นที่ใช้ตัวเดียวกัน →':'See kanji and other words using it →','ดูคำอื่นที่ใช้ตัวอักษรเดียวกัน →':'See other words using these characters →',
    'แสดงคำพร้อมคำอ่าน IPA':'Show word with IPA','แสดงแค่ตัวคำ · เฉลยคำอ่านหลังตอบ':'Word only · reading shown after answering',
    'แสดงคันจิพร้อมฮิรางานะ':'Show kanji with hiragana','แสดงแค่คันจิ · เฉลยคำอ่านหลังตอบ — ฝึกอ่านคันจิ':'Kanji only · reading shown after answering — practise reading',
    'แสดงฮันกึลพร้อมคำอ่านโรมัน':'Show Hangul with romanization','แสดงแค่ฮันกึล · เฉลยคำอ่านหลังตอบ — ฝึกอ่านฮันกึล':'Hangul only · reading shown after answering — practise reading',
    'แสดงตัวจีนพร้อมพินอิน':'Show characters with pinyin','แสดงแค่ตัวจีน · เฉลยพินอินหลังตอบ':'Characters only · pinyin shown after answering',
    'ไม่พบเสียงภาษาสเปนในเครื่องนี้':'No Spanish voice on this device','ไม่พบเสียงภาษาอังกฤษในเครื่องนี้':'No English voice on this device',
    'ไม่พบเสียงภาษาญี่ปุ่นในเครื่องนี้':'No Japanese voice on this device','ไม่พบเสียงภาษาเกาหลีในเครื่องนี้':'No Korean voice on this device','ไม่พบเสียงภาษาจีนในเครื่องนี้':'No Chinese voice on this device',
    'อุปกรณ์นี้ไม่รองรับการอ่านออกเสียง':'This device does not support speech','เล่นเสียงไม่ได้ — ลองเปิดเสียงเครื่อง/ปิดโหมดเงียบ แล้วกดอีกครั้ง':"Can't play sound — turn the volume up / silent mode off and try again",
    'แตะการ์ดเพื่อดูความหมาย':'Tap the card to see the meaning','นึกความหมายและวิธีออกเสียงในใจ แล้วแตะเพื่อเฉลย':'Think of the meaning and pronunciation, then tap to reveal',
    'นึกคำอ่านและความหมายในใจ แล้วแตะเพื่อเฉลย':'Think of the reading and meaning, then tap to reveal',
    'การ์ดคำศัพท์ แตะเพื่อพลิก':'Word card, tap to flip','คำ + IPA':'Word + IPA','คำ + คำอ่าน':'Word + reading','หน้าการ์ด: คำ + คำอ่าน':'Card front: word + reading',
    'ฟังเสียงอย่างเดียว แล้วเลือกความหมาย — ฝึกฟัง':'Listen only, then choose the meaning — listening practice',
    'เห็นความหมาย + ฟังเสียง แล้วพิมพ์สะกดคำเอง — ฝึกเขียนให้ถูก':'See the meaning + hear it, then type the spelling — writing practice',
    'เก่งมาก! เลื่อนไปกล่องถัดไป':'Great! Moved to the next box','ไม่เป็นไร คำนี้จะกลับมาให้ทบทวนเร็วๆ นี้':"No problem, this word will come back for review soon",
    'จำได้ครบทุกคำในชุดนี้แล้ว เก่งมาก!':'You know every word in this set. Well done!',
    'ยอดเยี่ยม! พร้อมขึ้นระดับถัดไป':'Excellent! Ready for the next level','ดีมาก ทบทวนข้อที่ผิดอีกนิด':'Very good — review the wrong ones',
    'ผ่านครึ่งแล้ว ลองทบทวนแล้วทำใหม่':'Over half — review and try again','ลองทบทวนคำศัพท์ระดับนี้ แล้วกลับมาทำอีกครั้ง':'Review this level\'s words, then come back and try again',
    'สถิติใหม่!':'New record!','ทบทวนข้อผิด':'Review mistakes','ยอดเยี่ยมมาก! Excellent!':'Excellent!','เก่งมาก! Well done!':'Well done!',
    'ดีแล้ว ฝึกต่ออีกนิด Keep going!':'Keep going!','ไม่เป็นไร ลองอีกรอบนะ You can do it!':'You can do it!',
    'ภาษาสเปนอ่านตามตัวสะกดเกือบทั้งหมด':'Spanish is read almost exactly as it is spelled','สัทอักษร IPA':'IPA phonetic symbols',
    'เสียงในภาษาสเปน (IPA)':'Spanish sounds (IPA)','เสียงในภาษาอังกฤษ (IPA)':'English sounds (IPA)','เสียงกึ่งสระ':'Semivowels',
    'ตัวอักษรฮันกึล':'Hangul letters','พยัญชนะเสียงเกร็ง':'Tense consonants','เสียงพื้นฐาน (โกะจูอง)':'Basic sounds (gojūon)',
    'เสียงขุ่น (ดะกุอง · ฮันดะกุอง)':'Voiced sounds (dakuon · handakuon)','เสียงควบ (โยอง)':'Combined sounds (yōon)',
    'ยังไม่มีคำที่ติดดาว — แตะ ☆ ในหน้ารายละเอียดคำก่อน':'No starred words yet — tap ☆ on a word first',
    'ซิงก์ข้อมูลกับบัญชี Claude ของคุณ':'Synced with your account','ไม่พบ':'Not found','ทบทวน)':'review)',
    'เรียนแล้ว / ทั้งหมด':'Learned / total','คานะ':'Kana','จดจำคำศัพท์':'Learn vocabulary','เฉพาะที่ยังจำไม่ได้':'Not known yet','ตอบถูกติดกัน 4 รอบ':'4 correct in a row','ราก':'Radical',
    'ช้า':'Slow','ปกติ':'Normal','เร็ว':'Fast','จำได้':'Known','ใหม่':'New','ทั้งหมด':'All','ตัว':'characters',
    'แพทย์':'Medical','การเงิน':'Finance','บัญชี':'Accounting','กฎหมาย':'Law','ทั่วไป':'General','ซิงก์ทุกเครื่อง':'Synced on all devices'
  };
  if(LANGNAME){
    UI['จดจำคำศัพท์' + {zh:'จีน HSK 3.0',ja:'ญี่ปุ่น JLPT N5–N1',ko:'เกาหลี ระดับต้น–สูง',es:'สเปน CEFR A1–C2',en:'อังกฤษ CEFR A1–C2'}[APP]] =
      'Learn ' + LANGNAME + ' vocabulary';
  }
  var PAIRS = {zh:'จีน',ja:'ญี่ปุ่น',ko:'เกาหลี',es:'สเปน',en:'อังกฤษ'};
  if(PAIRS[APP]){
    UI[PAIRS[APP] + ' → ไทย'] = LANGNAME + ' → English';
    UI['ไทย → ' + PAIRS[APP]] = 'English → ' + LANGNAME;
    UI[PAIRS[APP] + ' → ความหมาย'] = LANGNAME + ' → meaning';
    UI['ความหมาย → ' + PAIRS[APP]] = 'Meaning → ' + LANGNAME;
    UI['เลือกคำภาษา' + PAIRS[APP] + 'ที่ตรงกับความหมายนี้'] = 'Choose the ' + LANGNAME + ' word for this meaning';
    UI['พิมพ์คำภาษา' + PAIRS[APP] + 'ให้ถูกต้อง'] = 'Type the ' + LANGNAME + ' word';
  }
  var PH = {
    'ค้นหาคำศัพท์':'Search words','ค้นหาคำอังกฤษ หรือความหมายภาษาไทย':'Search English words','ค้นหาคำสเปน หรือความหมายภาษาไทย':'Search Spanish words',
    'อีเมล':'Email','พิมพ์คำตอบ':'Type your answer'
  };
  var RX = [
    [/^([\d,]+) คำ$/, '$1 words'], [/^([\d,]+) คำ ·/, '$1 words ·'], [/^ข้อ (\d+) \/ (\d+)$/, 'Q $1 / $2'],
    [/^([\d,]+) ข้อ$/, '$1 questions'], [/^กล่อง (\d+)$/, 'Box $1'], [/^คำประจำวัน · /, 'Word of the day · '],
    [/^ผลคะแนน · /, 'Results · '], [/^คำที่ตอบผิด \((\d+)\)$/, 'Wrong answers ($1)'], [/^ทำเฉพาะข้อที่ผิด \((\d+)\)$/, 'Redo wrong ones ($1)'],
    [/^ทำต่อ ข้อ (\d+)/, 'Continue at Q $1'], [/^(\d+) ข้อ · ยังไม่ได้ทำ$/, '$1 questions · not started'], [/^แสดงเพิ่มอีก ([\d,]+) คำ \(เหลือ ([\d,]+)\)$/, 'Show $1 more ($2 left)'],
    [/^ครบชุดแล้ว ([\d,]+) คำ!$/, 'Set complete — $1 words!'], [/^ทบทวนครบแล้ว ([\d,]+) คำในรอบนี้!$/, 'Review done — $1 words this round!'],
    [/^ระดับ (.+)$/, 'Level $1'], [/^ถูก ([\d,]+)/, 'Correct $1'],
    [/^แพทย์ · ([\d,]+)$/, 'Medical · $1'], [/^การเงิน · ([\d,]+)$/, 'Finance · $1'], [/^บัญชี · ([\d,]+)$/, 'Accounting · $1'],
    [/^กฎหมาย · ([\d,]+)$/, 'Law · $1'], [/^ทั่วไป · ([\d,]+)$/, 'General · $1'], [/^ซิงก์ทุกเครื่อง · (.+)$/, 'Synced on all devices · $1'],
    [/^เสียงอ่าน.*\(★.*\)$/, 'Voice (★ = probably the best voice on this device)'],
    [/^ถ้ายังฟังเป็นหุ่นยนต์[\s\S]*$/, 'If the voice sounds robotic, install a high-quality one: iPhone/iPad → Settings › Accessibility › Spoken Content › Voices · Android → update “Speech Services by Google” · Windows → use Edge for “Natural” voices'],
    [/^คำศัพท์ภาษาสเปนที่ใช้บ่อย[\s\S]*$/, 'Common Spanish words grouped by CEFR level · nouns show gender: n. m = el · n. f = la · main IPA is Spain Spanish'],
    [/^คำศัพท์ A1–C1 มาจากรายการ Oxford[\s\S]*$/, 'A1–C1 words come from the Oxford 3000 and Oxford 5000 lists, grouped by CEFR level · C2 words were chosen by JUMJAI'],
    [/^คัดคำศัพท์จากรายการคำความถี่สูง[\s\S]*$/, 'Words chosen from the National Institute of Korean Language high-frequency list, levelled roughly to TOPIK'],
    [/^แบ่งระดับตามรายการคำศัพท์[\s\S]*$/, 'Levels follow learner word lists and frequency, roughly matching TOPIK'],
    [/^นับ(ได้)?เฉพาะคนที่ล็อกอิน[\s\S]*$/, 'Counts only signed-in visitors'],
    [/^ส่งลิงก์ไปที่ (.+) แล้ว[\s\S]*$/, 'Link sent to $1 — open the email on this device and tap the link (check spam if you can\'t find it)'],
    [/^ครั้งที่เปิดเว็บ[\s\S]*$/, 'Visits'],
    [/^部首 รากศัพท์ — ทุกระดับ$/, '部首 Radicals — All levels'], [/^部首 รากศัพท์ — (.+)$/, '部首 Radicals — $1'],
    [/^ตัวอักษรร่วม — ทุกระดับ$/, 'Shared characters — All levels'], [/^ตัวอักษรร่วม — (.+)$/, 'Shared characters — $1'],
    [/^เรียนคำศัพท์ — (.+)$/, 'Learn words — $1'], [/^แฟลชการ์ด — (.+)$/, 'Flashcards — $1'], [/^รายการคำ — (.+)$/, 'Word list — $1'],
    [/^(.*) อย่างเดียว$/, '$1 only'], [/^หน้าการ์ด: (.+)$/, 'Card front: $1'], [/^(.+) ราก$/, '$1 Radical'],
    [/^(.*)— ปิดไว้จะช่วยให้อ่าน(คานะ|ฮันกึล)คล่องเร็วขึ้น$/, '$1— turning it off helps you read faster'],
    [/^เลือกเสียง[\s\S]*$/, 'Choose a voice (★ = probably the best on this device)'],
    [/^คำ ([\d,]+) \/ ([\d,]+)$/, 'Word $1 / $2'], [/^([\d,]+) ตัว$/, '$1 characters'], [/^([\d,]+) วัน$/, '$1 days']
  ];

  /* ---------- meanings: Thai gloss -> English, via the app's VOCAB ---------- */
  var MEAN = null;
  function meanings(){
    if(MEAN) return MEAN;
    MEAN = {};
    var G = window.JJ_GLOSS_EN || {};
    try{
      Object.keys(VOCAB).forEach(function(lv){
        (VOCAB[lv] || []).forEach(function(r){
          var en = G[r[0]]; if(!en) return;
          var th = String(r[2] || '').trim(); if(th && !MEAN[th]) MEAN[th] = en;
        });
      });
    }catch(e){}
    return MEAN;
  }

  var THAI = /[฀-๿]/;
  var keys = null;
  function tr(s){
    var t = s.trim(); if(!t || !THAI.test(t)) return null;
    if(UI[t] != null) return UI[t];
    var M = meanings(), m = M[t]; if(m) return m;
    var parts = t.match(/^([\s\S]*?[·—]\s*)([^·—]+)$/);            // "pinyin · meaning", "· meaning"
    if(parts){ var tail = parts[2].trim(); var en2 = M[tail] || UI[tail]; if(en2 && !THAI.test(parts[1])) return parts[1] + en2; }
    for(var i = 0; i < RX.length; i++){ if(RX[i][0].test(t)) return t.replace(RX[i][0], RX[i][1]).replace(/[฀-๿][^\s·]*/g, function(x){ return UI[x] || x; }); }
    if(!keys) keys = Object.keys(UI).filter(function(k){ return k.length >= 2; }).sort(function(a, b){ return b.length - a.length; });
    var out = t, hit = false;
    for(var j = 0; j < keys.length && THAI.test(out); j++){
      if(out.indexOf(keys[j]) >= 0){ out = out.split(keys[j]).join(UI[keys[j]]); hit = true; }
    }
    return (hit && !THAI.test(out)) ? out : null;   // only accept a full translation, never a Thai/English mix
  }
  function doText(n){
    var v = n.nodeValue; var r = tr(v); if(r == null) return;
    if(r === 'words'){                                   // "1 words" -> "1 word"
      var p = n.parentElement, prev = (p && p.previousElementSibling) || n.previousSibling;
      var pt = prev ? prev.textContent : (p ? p.textContent.replace(v, '') : '');
      if(/(^|[^\d,])1\s*$/.test(pt || '')) r = 'word';
    }
    var lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
    n.nodeValue = lead + r + tail;
  }
  function doEl(el){
    ['placeholder','aria-label','title'].forEach(function(a){
      var v = el.getAttribute && el.getAttribute(a); if(!v || !THAI.test(v)) return;
      var r = PH[v.trim()] || tr(v); if(r != null) el.setAttribute(a, r);
    });
  }
  function walk(root){
    if(root.nodeType === 3){ doText(root); return; }
    if(root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
    doEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function(n){ return (n.nodeType === 1 && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var n; while((n = w.nextNode())){ if(n.nodeType === 3) doText(n); else doEl(n); }
  }
  function start(){
    placeChip();
    walk(document.body);
    document.title = document.title.replace(/\((.+)\)$/, function(m, x){ return '(' + (LANGNAME || x) + ')'; });
    new MutationObserver(function(list){
      list.forEach(function(m){
        if(m.type === 'characterData') doText(m.target);
        else if(m.type === 'attributes') doEl(m.target);
        else m.addedNodes.forEach(walk);
      });
      placeChip();
    }).observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder','aria-label','title']});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
