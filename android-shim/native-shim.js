/* SnetTaro — шар сумісності для Android-застосунку (Capacitor).
 *
 * Android WebView не підтримує Web Speech API: speechSynthesis там або
 * відсутній, або мовчить, а SpeechRecognition немає зовсім. Цей файл
 * підміняє обидва API тонкими обгортками над нативними плагінами
 * (@capacitor-community/text-to-speech і speech-recognition), тож код
 * index.html працює без змін. Скрипт додається лише у збірку www/ для APK;
 * веб-версія сайту його не завантажує.
 */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;

  var TTS = Cap.registerPlugin('TextToSpeech');
  var STT = Cap.registerPlugin('SpeechRecognition');
  var AppPlugin = Cap.registerPlugin('App');

  /* ---------- Service worker не потрібен: файли й так лежать у APK ---------- */
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.register = function () { return Promise.resolve(undefined); };
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        regs.forEach(function (r) { r.unregister(); });
      }).catch(function () {});
    }
  } catch (e) {}

  /* ---------- Мінімальна підтримка подій (onX і addEventListener) ---------- */
  function Emitter() { this._l = {}; }
  Emitter.prototype.addEventListener = function (type, fn) {
    (this._l[type] = this._l[type] || []).push(fn);
  };
  Emitter.prototype.removeEventListener = function (type, fn) {
    var a = this._l[type]; if (!a) return;
    var i = a.indexOf(fn); if (i >= 0) a.splice(i, 1);
  };
  Emitter.prototype._emit = function (type, ev) {
    ev = ev || {};
    ev.type = type; ev.target = this; ev.currentTarget = this;
    try { if (typeof this['on' + type] === 'function') this['on' + type](ev); } catch (e) { console.error(e); }
    (this._l[type] || []).slice().forEach(function (fn) {
      try { fn.call(this, ev); } catch (e) { console.error(e); }
    }, this);
  };

  /* ================= Text-to-speech ================= */
  var voices = [];          // у форматі Web Speech API
  var voicesLoaded = false;

  function Utterance(text) {
    Emitter.call(this);
    this.text = text == null ? '' : String(text);
    this.lang = '';
    this.voice = null;
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.onstart = this.onend = this.onerror = this.onboundary = null;
    this.onpause = this.onresume = this.onmark = null;
  }
  Utterance.prototype = Object.create(Emitter.prototype);

  var synth = new Emitter();
  synth.onvoiceschanged = null;
  var queue = [];           // ще не початі
  var current = null;       // те, що зараз читається
  var gen = 0;              // збільшується при cancel()

  Object.defineProperty(synth, 'speaking', { get: function () { return !!current; } });
  Object.defineProperty(synth, 'pending', { get: function () { return queue.length > 0; } });
  Object.defineProperty(synth, 'paused', { get: function () { return false; } });

  synth.getVoices = function () { return voices.slice(); };
  synth.pause = function () {};
  synth.resume = function () {};

  synth.speak = function (u) {
    if (!(u instanceof Utterance)) throw new TypeError('Expected SpeechSynthesisUtterance');
    queue.push(u);
    if (!current) setTimeout(next, 0);
  };

  synth.cancel = function () {
    gen++;
    var dropped = queue; queue = [];
    var cur = current; current = null;
    TTS.stop().catch(function () {});
    if (cur) cur._emit('error', { error: 'interrupted', utterance: cur, charIndex: 0 });
    dropped.forEach(function (u) { u._emit('error', { error: 'canceled', utterance: u, charIndex: 0 }); });
  };

  function voiceIndex(u) {
    if (!u.voice) return undefined;
    var i = voices.indexOf(u.voice);
    if (i < 0) {
      for (var k = 0; k < voices.length; k++) {
        if (voices[k].voiceURI === u.voice.voiceURI) { i = k; break; }
      }
    }
    return i >= 0 ? i : undefined;
  }

  function next() {
    if (current || !queue.length) return;
    var u = queue.shift();
    var myGen = gen;
    current = u;
    var opts = {
      text: u.text,
      lang: u.lang || (u.voice && u.voice.lang) || document.documentElement.lang || 'uk-UA',
      rate: clamp(u.rate, 0.1, 10, 1),
      pitch: clamp(u.pitch, 0, 2, 1),
      volume: clamp(u.volume, 0, 1, 1),
      queueStrategy: 0
    };
    var vi = voiceIndex(u);
    if (vi !== undefined) opts.voice = vi;
    u._emit('start', { utterance: u, charIndex: 0 });
    TTS.speak(opts).then(function () {
      if (myGen !== gen || current !== u) return;
      current = null;
      u._emit('end', { utterance: u, charIndex: u.text.length });
      next();
    }).catch(function (err) {
      if (myGen !== gen || current !== u) return;
      current = null;
      u._emit('error', { error: 'synthesis-failed', message: String(err && err.message || err), utterance: u, charIndex: 0 });
      next();
    });
  }

  function clamp(v, lo, hi, def) {
    v = Number(v); if (!isFinite(v)) return def;
    return Math.min(hi, Math.max(lo, v));
  }

  /* Підсвітка слова: нативний плагін повідомляє позицію слова, що читається */
  try {
    TTS.addListener('onRangeStart', function (info) {
      var u = current; if (!u || !info) return;
      u._emit('boundary', { name: 'word', charIndex: info.start, charLength: Math.max(0, info.end - info.start), utterance: u });
    });
  } catch (e) {}

  function loadVoices() {
    TTS.getSupportedVoices().then(function (res) {
      voices = (res && res.voices || []).map(function (v) {
        return {
          name: v.name, lang: (v.lang || '').replace('_', '-'),
          voiceURI: v.voiceURI || v.name, localService: v.localService !== false, 'default': !!v['default']
        };
      });
      voicesLoaded = true;
      synth._emit('voiceschanged', {});
    }).catch(function () {});
  }

  function install(name, value) {
    try { Object.defineProperty(window, name, { value: value, configurable: true, writable: true }); }
    catch (e) { try { window[name] = value; } catch (e2) {} }
  }
  install('speechSynthesis', synth);
  install('SpeechSynthesisUtterance', Utterance);
  loadVoices();
  /* Рушій TTS на Android інколи стартує із запізненням — пробуємо ще раз */
  setTimeout(function () { if (!voicesLoaded || !voices.length) loadVoices(); }, 2500);

  /* ================= Speech-to-text ================= */
  function Recognition() {
    Emitter.call(this);
    this.lang = 'uk-UA';
    this.interimResults = false;
    this.continuous = false;
    this.maxAlternatives = 1;
    this.onstart = this.onend = this.onerror = this.onresult = null;
    this.onaudiostart = this.onaudioend = this.onspeechstart = this.onspeechend = this.onnomatch = null;
    this._active = false;
    this._aborted = false;
  }
  Recognition.prototype = Object.create(Emitter.prototype);

  function makeResults(matches, max) {
    var alts = matches.slice(0, Math.max(1, max || 1)).map(function (t) {
      return { transcript: t, confidence: 0.9 };
    });
    alts.isFinal = true;
    alts.item = function (i) { return this[i]; };
    var list = [alts];
    list.item = function (i) { return this[i]; };
    return list;
  }

  Recognition.prototype.start = function () {
    var self = this;
    if (self._active) return;
    self._active = true; self._aborted = false;
    var finish = function () {
      if (!self._active) return;
      self._active = false;
      self._emit('end', {});
    };
    var fail = function (code, msg) {
      if (!self._aborted) self._emit('error', { error: code, message: msg || '' });
      finish();
    };
    STT.checkPermissions().then(function (st) {
      if (st && st.speechRecognition === 'granted') return st;
      return STT.requestPermissions();
    }).then(function (st) {
      if (!st || st.speechRecognition !== 'granted') throw { code: 'not-allowed' };
      return STT.available();
    }).then(function (av) {
      if (!av || !av.available) throw { code: 'service-not-allowed', message: 'Розпізнавання мовлення недоступне на цьому пристрої' };
      if (self._aborted) { finish(); return; }
      self._emit('start', {});
      self._emit('audiostart', {});
      return STT.start({
        language: self.lang || 'uk-UA',
        maxResults: Math.max(1, self.maxAlternatives || 1),
        partialResults: false,
        popup: false
      }).then(function (res) {
        var matches = (res && res.matches) || [];
        self._emit('audioend', {});
        if (self._aborted) { finish(); return; }
        if (!matches.length) { self._emit('nomatch', {}); fail('no-speech'); return; }
        self._emit('result', { resultIndex: 0, results: makeResults(matches, self.maxAlternatives) });
        finish();
      });
    }).catch(function (err) {
      var code = (err && err.code) || 'no-speech';
      var msg = String(err && err.message || '');
      if (/permission/i.test(msg)) code = 'not-allowed';
      fail(code, msg);
    });
  };
  Recognition.prototype.stop = function () { STT.stop().catch(function () {}); };
  Recognition.prototype.abort = function () {
    this._aborted = true;
    STT.stop().catch(function () {});
    if (this._active) { this._active = false; this._emit('end', {}); }
  };

  install('SpeechRecognition', Recognition);
  install('webkitSpeechRecognition', Recognition);

  /* ================= Кнопка «Назад» на Android ================= */
  try {
    AppPlugin.addListener('backButton', function () {
      if (window.PalmLayer && window.PalmLayer.shown) { window.PalmLayer.close(); return; }
      var full = document.getElementById('imgFullscreen');
      if (full && full.classList.contains('show')) { full.classList.remove('show'); return; }
      var ov = document.getElementById('overlay');
      if (ov && ov.classList.contains('show')) {
        try { (window.ttsStopAll || function () { synth.cancel(); })(); } catch (e) {}
        ov.classList.remove('show');
        return;
      }
      if (window.Diary && window.Diary.shown) { window.Diary.back(); return; }
      /* Згортаємо, а не закриваємо, щоб не загубити розклад поточної сесії */
      AppPlugin.minimizeApp().catch(function () { AppPlugin.exitApp(); });
    });
  } catch (e) {}

})();
