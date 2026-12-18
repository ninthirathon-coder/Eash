/* Cloud voice fallback (English, Spanish): used when the device has no voice for the
   language, or lists one that stays silent. The device voice is always tried first. */
(function(){
  var lang = (location.pathname.match(/^\/(en|es)(\/|$)/) || [])[1];
  if(!lang || typeof window.speak !== 'function') return;
  var device = window.speak, bad = {};
  // iOS only lets a media element play from code (e.g. after a timeout) if that same
  // element was first played inside a tap, so keep one shared player and unlock it once.
  var player = new Audio(), unlocked = false;
  player.preload = 'auto';
  var SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
  window.jjAudioUnlock = function(){
    if(unlocked) return; unlocked = true;
    try{
      player.src = SILENT;
      var p = player.play();
      if(p && p.then) p.then(function(){ player.pause(); }, function(){ unlocked = false; });
    }catch(e){ unlocked = false; }
  };
  document.addEventListener('touchend', window.jjAudioUnlock, true);
  document.addEventListener('click', window.jjAudioUnlock, true);

  function stop(){ try{ player.pause(); }catch(e){} }
  function fail(){ if(typeof window.showToast === 'function') showToast('เล่นเสียงไม่ได้ — ตรวจอินเทอร์เน็ต แล้วกดอีกครั้ง'); }

  window.jjCloudSpeak = function(text){
    var t = String(text||'').replace(/[~\/|()]+/g,' ').replace(/\s+/g,' ').trim().slice(0, 300);
    if(!t) return true;
    var accent = PREFS.accent === 'us' ? 'us' : 'uk';
    var url = '/api/tts?l=' + lang + '&a=' + accent + '&t=' + encodeURIComponent(t) + (bad[t] ? '&r=' + Date.now() : '');
    stop();
    try{ player.src = url; }catch(e){}
    player.playbackRate = Math.max(0.5, Math.min(1.5, TTS.pref.rate || 1));
    var p;
    try{ p = player.play(); }catch(e){ fail(); return true; }
    if(p && p.catch) p.catch(function(err){
      if(err && err.name === 'AbortError') return;
      if(!err || err.name !== 'NotAllowedError') bad[t] = 1;
      fail();
    });
    return true;
  };

  window.speak = function(text){
    stop();
    if(!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return jjCloudSpeak(text);
    if(!TTS.voice) ttsPickVoice();
    // an empty list only means the browser does not report its voices, so still try the device
    if(!TTS.voice && speechSynthesis.getVoices().length){ speechSynthesis.cancel(); TTS.current = null; return jjCloudSpeak(text); }
    return device(text) || jjCloudSpeak(text);
  };

  // jjSay calls u.onerror only after every device voice has failed
  var say = window.jjSay;
  if(say) window.jjSay = function(u, tts){
    var text = u.text;
    u.onerror = function(){ jjCloudSpeak(text); };
    return say(u, tts);
  };
})();
