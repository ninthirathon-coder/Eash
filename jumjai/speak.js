/* Plays an utterance and makes sure it is really heard.
   Some phones list a voice but stay silent with no error, so if speech has not
   started in time this retries with the system default voice, then other voices. */
(function(){
  var ua = navigator.userAgent || '';
  // iPadOS Safari reports itself as "Macintosh", so also check for a touch screen
  var IOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  window.JJ_IOS = IOS;

  // iOS: let page audio play even when the device is on silent (Safari 17+), and
  // unlock speech + HTML audio inside the first real tap.
  function unlock(){
    try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){}
    try{
      var ss = window.speechSynthesis;
      if(ss && !ss.speaking){ var u = new SpeechSynthesisUtterance(' '); u.volume = 0; ss.speak(u); }
    }catch(e){}
    if(window.jjAudioUnlock) window.jjAudioUnlock();
    document.removeEventListener('touchend', unlock, true);
    document.removeEventListener('click', unlock, true);
  }
  document.addEventListener('touchend', unlock, true);
  document.addEventListener('click', unlock, true);

  var working = {}; // preferred voice -> voice that actually played
  function keyOf(u){ return u.lang + '|' + (u.voice ? u.voice.voiceURI : ''); }

  window.jjSay = function(u, tts){
    var ss = window.speechSynthesis, key = keyOf(u), fail = u.onerror;
    var tries = [u.voice || null];
    if(u.voice) tries.push(null);
    (tts.voices || []).forEach(function(v){ if(tries.length < 4 && tries.indexOf(v) < 0) tries.push(v); });
    if(key in working) tries = [working[key]].concat(tries.filter(function(v){ return v !== working[key]; }));

    function attempt(i){
      var v = tries[i], cur = u, done = false, timer;
      if(i > 0 || v !== (u.voice || null)){
        cur = new SpeechSynthesisUtterance(u.text);
        cur.lang = v ? v.lang : u.lang;
        if(v) cur.voice = v;
        cur.rate = u.rate; cur.pitch = u.pitch;
      }
      tts.current = cur; // keep a reference so mobile browsers don't drop it
      function next(e){
        if(done) return;
        done = true; clearTimeout(timer);
        if(tts.current !== cur) return; // a newer word is already playing
        if(i + 1 >= tries.length){ ss.cancel(); tts.current = null; if(fail) fail(e || {error:'silent'}); return; }
        ss.cancel();
        // speaking right after cancel() is swallowed on iOS/Android
        tts.timer = setTimeout(function(){ if(tts.current === cur) attempt(i + 1); }, IOS ? 250 : 120);
      }
      cur.onstart = function(){ done = true; clearTimeout(timer); working[key] = v; };
      cur.onend = function(){ done = true; clearTimeout(timer); if(tts.current === cur) tts.current = null; };
      cur.onerror = function(e){
        var err = e && e.error;
        if(err === 'interrupted' || err === 'canceled'){ if(tts.current !== cur){ done = true; clearTimeout(timer); } return; }
        if(err === 'not-allowed'){ done = true; clearTimeout(timer); if(fail) fail(e); return; }
        next(e);
      };
      try{ ss.resume(); }catch(e){}
      ss.speak(cur);
      // iPad/iPhone voices (especially Enhanced/Premium) can take seconds to load the
      // first time; cancelling too early made every word silent there.
      var wait = v && v.localService === false ? 3000 : 1500;
      if(IOS) wait = (key in working) ? 2500 : 4000;
      timer = setTimeout(next, wait);
    }
    attempt(0);
  };
})();
