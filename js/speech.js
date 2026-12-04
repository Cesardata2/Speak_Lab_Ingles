/* Speak Lab — voz: síntesis (TTS), reconocimiento (STT) y grabación */
(function () {
  var EP = (window.EP = window.EP || {});
  var synth = window.speechSynthesis;

  /* ---------- TTS ---------- */
  var voices = [];
  function refresh() { if (synth) voices = synth.getVoices() || []; }
  refresh();
  if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", refresh);

  function score(v) {
    var n = (v.name + " " + v.voiceURI).toLowerCase(), s = 0;
    if (/^en[-_]us/i.test(v.lang)) s += 50;
    else if (/^en/i.test(v.lang)) s += 10;
    if (/natural|neural|online/.test(n)) s += 30;
    if (/google us english|samantha|aria|jenny|guy|allison|ava|zoe/.test(n)) s += 20;
    if (v.localService) s += 2;
    return s;
  }
  EP.tts = {
    supported: !!synth,
    voices: function () {
      refresh();
      return voices.filter(function (v) { return /^en/i.test(v.lang); }).sort(function (a, b) { return score(b) - score(a); });
    },
    pick: function () {
      var list = EP.tts.voices(), want = EP.S().settings.voiceURI;
      var chosen = want && list.filter(function (v) { return v.voiceURI === want; })[0];
      return chosen || list[0] || null;
    },
    speak: function (text, opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        if (!synth) return resolve(false);
        try { synth.cancel(); } catch (e) { /* nada */ }
        var u = new SpeechSynthesisUtterance(text);
        var v = EP.tts.pick();
        if (v) u.voice = v;
        u.lang = (v && v.lang) || "en-US";
        u.rate = opts.rate || EP.S().settings.rate || 0.9;
        var done = false;
        function end() { if (!done) { done = true; resolve(true); } }
        u.onend = end; u.onerror = end;
        setTimeout(end, 9000);
        setTimeout(function () { synth.speak(u); }, 30);
      });
    },
    stop: function () { if (synth) try { synth.cancel(); } catch (e) { /* nada */ } }
  };

  /* ---------- STT (Chrome / Edge) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  EP.stt = {
    supported: !!SR,
    /* Reconocimiento en el dispositivo (Chrome reciente): no depende de internet ni del servicio de Google */
    localStatus: function () {
      if (!SR || typeof SR.available !== "function") return Promise.resolve("unsupported");
      return SR.available({ langs: ["en-US"], processLocally: true }).then(function (v) { EP.stt.local = v; return v; }, function () { EP.stt.local = "unsupported"; return "unsupported"; });
    },
    installLocal: function () {
      if (!SR || typeof SR.install !== "function") return Promise.reject(new Error("unsupported"));
      return SR.install({ langs: ["en-US"], processLocally: true }).then(function (ok) { return EP.stt.localStatus().then(function () { return ok; }); });
    },
    local: null,
    stop: function () { try { if (EP.stt._cur) EP.stt._cur.stop(); } catch (e) { /* nada */ } },
    listen: function (ms, opts) {
      opts = opts || {};
      function run(local) {
        return new Promise(function (resolve, reject) {
          if (!SR) return reject({ error: "unsupported" });
          var r = new SR(), got = false, timer, audio = false, heard = false;
          EP.stt._cur = r;
          r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
          if (local) { try { r.processLocally = true; } catch (e) { /* nada */ } }
          r.onresult = function (e) {
            got = true;
            var res = e.results[0], alts = [];
            for (var i = 0; i < res.length; i++) alts.push({ t: res[i].transcript, c: res[i].confidence });
            resolve({ alts: alts, local: local });
          };
          r.onaudiostart = function () { audio = true; };
          r.onspeechstart = function () { heard = true; };
          r.onerror = function (e) { clearTimeout(timer); EP.stt.last = { error: e.error, audio: audio, heard: heard, local: local, at: Date.now() }; if (!got) reject({ error: e.error || "error", audio: audio, heard: heard, local: local }); };
          r.onend = function () { clearTimeout(timer); if (!got) resolve({ alts: [], audio: audio, heard: heard, local: local }); };
          try { r.start(); } catch (e) { return reject({ error: "start", local: local }); }
          timer = setTimeout(function () { try { r.stop(); } catch (e) { /* nada */ } }, ms || 6000);
        });
      }
      /* Orden: si el modo local está instalado se usa primero; si falla el servicio, se prueba el otro. */
      var first = EP.stt.local === "available" || EP.S().settings.sttMode === "local";
      var pref = EP.S().settings.sttMode === "online" ? false : first;
      return run(pref).catch(function (e) {
        var retry = (e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported");
        if (!retry) throw e;
        if (!pref && EP.stt.local !== "available") throw e;
        return run(!pref).catch(function (e2) { throw (e2.error === "language-not-supported" ? e : e2); });
      });
    },
    errorText: function (code) {
      return {
        "not-allowed": "El navegador bloqueó el micrófono. Permítelo en el candado de la barra de direcciones y recarga la página.",
        "service-not-allowed": "Este navegador no permite el reconocimiento de voz. Prueba en Chrome o Edge.",
        "no-speech": "No detecté tu voz. Acércate al micrófono, habla un poco más fuerte e inténtalo otra vez.",
        "network": "No pude conectar con el servicio de voz del navegador. Aunque tengas internet, a veces lo bloquean una VPN, el antivirus, una extensión o el propio navegador (Brave no lo permite). Revisa el diagnóstico o usa el modo de comparar tu voz, que no necesita servicio.",
        "audio-capture": "No encuentro un micrófono que funcione. Revisa cuál está seleccionado en el sistema y en Chrome.",
        "aborted": "El reconocimiento se interrumpió. Inténtalo otra vez.",
        "unsupported": "Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge."
      }[code] || "No pude escucharte (" + code + ").";
    },
    /* Cuando el reconocedor termina sin devolver texto: dice dónde se cortó */
    emptyText: function (r) {
      if (!r || !r.audio) return "Chrome no recibió audio del micrófono. Revisa que el micrófono correcto esté elegido en Chrome (candado de la barra, Configuración del sitio, Micrófono) y en Windows (Sonido, Entrada).";
      if (!r.heard) return "El micrófono abrió, pero Chrome no detectó voz. Habla más cerca y más fuerte, o sube el volumen de entrada del micrófono en Windows.";
      return "Detecté voz pero no logré entender la palabra. Dila despacio y claro, y vuelve a intentar.";
    },
    /* Errores del servicio (no de tu voz): conviene ofrecer el modo sin reconocimiento */
    serviceDown: function (code) { return code === "network" || code === "service-not-allowed" || code === "unsupported" || code === "audio-capture"; },
    /* Compara lo escuchado con lo esperado: devuelve {q, best, score} */
    judge: function (alts, target) {
      var best = "", sc = 0;
      alts.forEach(function (a) {
        var s = EP.sim(a.t, target);
        if (s > sc) { sc = s; best = a.t; }
      });
      if (!alts.length) return { q: "fail", best: "", score: 0 };
      return { q: sc >= 0.85 ? "good" : sc >= 0.6 ? "hard" : "fail", best: best, score: sc };
    }
  };

  if (SR) EP.stt.localStatus();

  /* ---------- Grabadora ---------- */
  /* El micrófono se abre UNA vez (un solo permiso) y se reutiliza hasta llamar a release().
     Cada palabra usa su propio MediaRecorder sobre el mismo stream y se mide el volumen real. */
  var shared = null, actx = null, analyser = null;
  function audioConstraints() {
    var id = EP.S().settings.micId;
    return { audio: id ? { deviceId: { exact: id } } : true };
  }
  function getMic() {
    return navigator.mediaDevices.getUserMedia(audioConstraints()).catch(function (err) {
      if (EP.S().settings.micId && /Overconstrained|NotFound/.test(err && err.name)) {
        EP.S().settings.micId = ""; EP.save(); /* el dispositivo guardado ya no existe */
        return navigator.mediaDevices.getUserMedia({ audio: true });
      }
      throw err;
    });
  }
  EP.getMic = getMic;
  EP.recorder = {
    supported: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
    isOpen: function () {
      return !!shared && shared.getTracks().some(function (t) { return t.readyState === "live"; });
    },
    ensure: function () {
      if (EP.recorder.isOpen()) return Promise.resolve(shared);
      return getMic().then(function (st) {
        shared = st;
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          actx = actx || new AC();
          analyser = actx.createAnalyser(); analyser.fftSize = 1024;
          actx.createMediaStreamSource(st).connect(analyser);
        } catch (e) { analyser = null; }
        return st;
      });
    },
    release: function () {
      if (shared) { shared.getTracks().forEach(function (t) { t.stop(); }); shared = null; analyser = null; }
    },
    devices: function () {
      return navigator.mediaDevices.enumerateDevices().then(function (l) { return l.filter(function (d) { return d.kind === "audioinput"; }); });
    },
    start: function () {
      return EP.recorder.ensure().then(function (stream) {
        if (actx && actx.state === "suspended") actx.resume();
        var types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
        var type = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
        var mr = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
        var chunks = [], peak = 0, cur = 0, buf = analyser ? new Uint8Array(analyser.fftSize) : null, alive = true;
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        (function sample() {
          if (!alive) return;
          if (analyser) {
            analyser.getByteTimeDomainData(buf);
            var m = 0; for (var i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128) / 128);
            cur = m; peak = Math.max(peak, m);
          }
          requestAnimationFrame(sample);
        })();
        mr.start(250);
        return {
          level: function () { return cur; },
          peak: function () { return peak; },
          stop: function () {
            return new Promise(function (res) {
              mr.onstop = function () { alive = false; var bl = new Blob(chunks, { type: mr.mimeType || type || "audio/webm" }); bl.peak = peak; res(bl); };
              try { mr.stop(); } catch (e) { alive = false; res(new Blob(chunks)); }
            });
          }
        };
      });
    },
    /* Reproduce la grabación; si salió muy baja, la sube para que se oiga */
    play: function (blob) {
      function plain() {
        return new Promise(function (resolve) {
          var url = URL.createObjectURL(blob), a = new Audio(url);
          a.onended = a.onerror = function () { URL.revokeObjectURL(url); resolve(); };
          a.play().catch(function () { resolve(); });
        });
      }
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = actx || new AC();
        if (actx.state === "suspended") actx.resume();
        return blob.arrayBuffer().then(function (ab) { return actx.decodeAudioData(ab); }).then(function (buf) {
          var d = buf.getChannelData(0), pk = 0;
          for (var i = 0; i < d.length; i += 8) pk = Math.max(pk, Math.abs(d[i]));
          var gain = pk > 0.0005 ? Math.min(12, 0.8 / pk) : 1;
          return new Promise(function (resolve) {
            var src = actx.createBufferSource(), g = actx.createGain();
            src.buffer = buf; g.gain.value = Math.max(1, gain);
            src.connect(g); g.connect(actx.destination); src.onended = resolve; src.start();
          });
        }).catch(plain);
      } catch (e) { return plain(); }
    }
  };

  /* ---------- Entorno y prueba de micrófono ---------- */
  EP.env = function () {
    var ua = navigator.userAgent, name = "Navegador desconocido";
    if (/Edg\//.test(ua)) name = "Microsoft Edge";
    else if (/OPR\//.test(ua)) name = "Opera";
    else if (/Chrome\//.test(ua)) name = "Chrome (o basado en Chromium)";
    else if (/Firefox\//.test(ua)) name = "Firefox";
    else if (/Safari\//.test(ua)) name = "Safari";
    var m = ua.match(/(Chrome|Edg|Firefox|Version)\/([\d.]+)/);
    return {
      browser: name + (m ? " " + m[2].split(".")[0] : ""),
      protocol: location.protocol, secure: !!window.isSecureContext,
      online: navigator.onLine !== false, sr: !!SR, tts: !!synth,
      mobile: /Android|iPhone|iPad/.test(ua)
    };
  };
  EP.isBrave = function () {
    return (navigator.brave && navigator.brave.isBrave) ? navigator.brave.isBrave().catch(function () { return false; }) : Promise.resolve(false);
  };
  /* Abre el micrófono unos segundos y avisa del nivel de volumen (0 a 1). No usa ningún servicio externo. */
  EP.mic = {
    /* Usa el mismo micrófono compartido: no vuelve a pedir permiso */
    meter: function (onLevel) {
      return EP.recorder.ensure().then(function (stream) {
        var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(stream);
        var an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
        var buf = new Uint8Array(an.fftSize), alive = true, peak = 0;
        var track = stream.getAudioTracks()[0];
        (function loop() {
          if (!alive) return;
          an.getByteTimeDomainData(buf);
          var mx = 0; for (var i = 0; i < buf.length; i++) mx = Math.max(mx, Math.abs(buf[i] - 128) / 128);
          peak = Math.max(peak, mx); onLevel(mx);
          requestAnimationFrame(loop);
        })();
        return {
          label: (track && track.label) || "Micrófono",
          peak: function () { return peak; },
          stop: function () { alive = false; try { src.disconnect(); ctx.close(); } catch (e) { /* nada */ } }
        };
      });
    }
  };
})();
