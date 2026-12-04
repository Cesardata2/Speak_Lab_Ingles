/* Speak Lab — núcleo: utilidades, almacenamiento y repaso espaciado */
(function () {
  var EP = (window.EP = window.EP || {});
  EP.modules = EP.modules || [];

  /* ---------- DOM ---------- */
  EP.VERSION = "3.0 (4 dic 2026)";
  EP.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "html") el.innerHTML = v;
        else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else el.setAttribute(k, v === true ? "" : v);
      });
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return el;
  };

  EP.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  /* *negrita* = palabra en español; _subrayado_ = palabra que suena parecido */
  EP.assocHTML = function (t) {
    return EP.esc(t)
      .replace(/\*([^*]+)\*/g, '<b class="kw-es">$1</b>')
      .replace(/_([^_]+)_/g, '<u class="kw-snd">$1</u>');
  };
  EP.plain = function (t) {
    return String(t).replace(/[*_]/g, "");
  };
  EP.speakable = function (en) {
    return String(en).replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
  };
  EP.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  EP.norm = function (s) {
    return String(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[’']/g, "").replace(/[^a-záéíóúñü0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  };
  EP.lev = function (a, b) {
    var m = a.length, n = b.length, i, j, d = [];
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++)
      for (j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  };
  EP.sim = function (a, b) {
    a = EP.norm(a); b = EP.norm(b);
    if (!a && !b) return 1;
    return 1 - EP.lev(a, b) / Math.max(a.length, b.length);
  };

  /* ---------- Fechas ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  EP.dstr = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  EP.today = function () { return EP.dstr(new Date()); };
  EP.addDays = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return EP.dstr(d); };

  /* ---------- Estado ---------- */
  var KEY = "speaklab.v1";
  var DEF = {
    settings: { newPerDay: 10, rate: 0.9, voiceURI: "", theme: "auto", autoSpeak: true },
    cards: {}, lessons: {}, custom: [], seen: {}, assocOver: {}, assocFlag: {}, dialogs: {},
    stats: { xp: 0, streak: 0, best: 0, last: "", log: {}, total: 0 },
    daily: { date: "", newDone: 0, reviewed: 0 }
  };
  var state;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(def, src) {
    var out = clone(def);
    Object.keys(src || {}).forEach(function (k) {
      if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && def[k] && typeof def[k] === "object") {
        out[k] = Object.assign({}, def[k], src[k]);
      } else out[k] = src[k];
    });
    return out;
  }
  function load() {
    try { state = merge(DEF, JSON.parse(localStorage.getItem(KEY))); } catch (e) { state = clone(DEF); }
    rollDay();
  }
  function rollDay() {
    if (state.daily.date !== EP.today()) state.daily = { date: EP.today(), newDone: 0, reviewed: 0 };
  }
  var saveT;
  EP.save = function () {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
    }, 120);
  };
  EP.S = function () { rollDay(); return state; };

  /* ---------- Racha y puntos ---------- */
  EP.addXP = function (n) {
    var s = EP.S(), t = EP.today();
    s.stats.xp += n;
    s.stats.log[t] = (s.stats.log[t] || 0) + n;
    if (s.stats.last !== t) {
      s.stats.streak = s.stats.last === EP.addDays(-1) ? s.stats.streak + 1 : 1;
      s.stats.last = t;
      s.stats.best = Math.max(s.stats.best, s.stats.streak);
    }
    EP.save();
  };
  EP.streakNow = function () {
    var s = EP.S().stats;
    return s.last === EP.today() || s.last === EP.addDays(-1) ? s.streak : 0;
  };

  /* ---------- Contenido ---------- */
  EP.allCards = function (modId) {
    var out = [];
    EP.modules.forEach(function (m) {
      if (modId && m.id !== modId) return;
      m.lessons.forEach(function (l) {
        l.cards.forEach(function (c) {
          var o = Object.assign({ mod: m.id, lesson: l.id, mkind: m.kind || "vocab" }, c), ov = (EP.S().assocOver || {})[c.id];
          if (ov) { o.assoc0 = c.assoc; o.assoc = ov; o.own = true; }
          out.push(o);
        });
      });
    });
    return out;
  };
  var index = null;
  EP.reindex = function () { index = null; };
  EP.card = function (id) {
    if (!index) { index = {}; EP.allCards().forEach(function (c) { index[c.id] = c; }); }
    return index[id];
  };
  EP.setAssoc = function (id, txt) {
    var s = EP.S(); s.assocOver = s.assocOver || {}; s.assocFlag = s.assocFlag || {};
    if (txt && txt.trim()) s.assocOver[id] = txt.trim(); else delete s.assocOver[id];
    delete s.assocFlag[id]; EP.save(); EP.reindex();
  };
  EP.flagAssoc = function (id, on) {
    var s = EP.S(); s.assocFlag = s.assocFlag || {};
    if (on) s.assocFlag[id] = EP.today(); else delete s.assocFlag[id];
    EP.save();
  };
  EP.module = function (id) { return EP.modules.filter(function (m) { return m.id === id; })[0]; };
  EP.lesson = function (modId, lid) {
    var m = EP.module(modId);
    return m && m.lessons.filter(function (l) { return l.id === lid; })[0];
  };

  /* ---------- Repaso espaciado (cajas tipo Leitner) ---------- */
  var INT = [0, 1, 2, 4, 7, 14, 30, 60];
  EP.isLearned = function (id) { return !!EP.S().cards[id]; };
  EP.learn = function (id) {
    var s = EP.S();
    if (s.cards[id]) return;
    s.cards[id] = { box: 1, due: EP.today(), reps: 0, lapses: 0, added: EP.today() };
    s.daily.newDone++;
    EP.save();
  };
  EP.grade = function (id, q) {
    var s = EP.S(), c = s.cards[id];
    if (!c) { EP.learn(id); c = s.cards[id]; }
    c.reps++;
    if (q === "fail") { c.box = 1; c.lapses++; c.due = EP.today(); }
    else if (q === "hard") { c.due = EP.addDays(Math.max(1, Math.round(INT[c.box] / 2))); }
    else { c.box = Math.min(c.box + 1, 7); c.due = EP.addDays(INT[c.box]); }
    s.daily.reviewed++;
    s.stats.total = (s.stats.total || 0) + 1;
    EP.addXP(q === "good" ? 5 : q === "hard" ? 2 : 1);
    EP.save();
  };
  EP.dueIds = function () {
    var s = EP.S(), t = EP.today();
    return Object.keys(s.cards).filter(function (id) { return EP.card(id) && s.cards[id].due <= t; });
  };
  EP.learnedIds = function (modId, lid) {
    return Object.keys(EP.S().cards).filter(function (id) {
      var c = EP.card(id);
      return c && (!modId || c.mod === modId) && (!lid || c.lesson === lid);
    });
  };
  EP.nextNew = function (n) {
    return EP.allCards().filter(function (c) { return c.mkind === "vocab" && !EP.isLearned(c.id); }).slice(0, n).map(function (c) { return c.id; });
  };
  EP.lessonProgress = function (modId, lid) {
    var l = EP.lesson(modId, lid);
    if (!l.cards.length) {
      var seen = !!EP.S().seen[modId + ":" + lid];
      return { total: 1, done: seen ? 1 : 0, pct: seen ? 100 : 0, reading: true };
    }
    var total = l.cards.length;
    var done = l.cards.filter(function (c) { return EP.isLearned(c.id); }).length;
    return { total: total, done: done, pct: total ? Math.round((100 * done) / total) : 0 };
  };
  EP.markSeen = function (modId, lid) {
    var s = EP.S();
    if (!s.seen[modId + ":" + lid]) { s.seen[modId + ":" + lid] = EP.today(); EP.addXP(5); EP.save(); }
  };
  EP.moduleProgress = function (modId) {
    var m = EP.module(modId), t = 0, d = 0;
    m.lessons.forEach(function (l) { var p = EP.lessonProgress(modId, l.id); t += p.total; d += p.done; });
    return { total: t, done: d, pct: t ? Math.round((100 * d) / t) : 0 };
  };
  EP.mastered = function () {
    var s = EP.S().cards;
    return Object.keys(s).filter(function (k) { return s[k].box >= 4; }).length;
  };


  /* ---------- Mis palabras (tablas propias) ---------- */
  EP.rebuildCustom = function () {
    EP.modules = EP.modules.filter(function (m) { return m.id !== "mc"; });
    var list = EP.S().custom || [];
    if (list.length) {
      EP.modules.push({
        id: "mc", title: "Mis palabras", emoji: "✏️", color: "#22b8a7", kind: "vocab",
        desc: "Tus propias tablas de vocabulario, con tus asociaciones.",
        lessons: [{ id: "l1", title: "Mis palabras", emoji: "✏️", desc: "Palabras que agregaste tú.", info: [],
          cards: list.map(function (w) {
            return { id: "mc:" + w.id, en: w.en, ipa: "", pe: w.pe || "", es: w.es, assoc: w.assoc || "", em: w.em || "✏️", exEn: w.exEn || "", exEs: w.exEs || "" };
          }) }]
      });
    }
    EP.reindex();
  };
  EP.addCustom = function (w) {
    var s = EP.S();
    w.id = Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
    s.custom.push(w);
    EP.save(); EP.rebuildCustom(); EP.addXP(3);
    return w;
  };
  EP.removeCustom = function (id) {
    var s = EP.S();
    s.custom = s.custom.filter(function (w) { return w.id !== id; });
    delete s.cards["mc:" + id];
    EP.save(); EP.rebuildCustom();
  };

  /* ---------- Copia de seguridad ---------- */
  EP.exportData = function () { return JSON.stringify({ app: "speaklab", v: 1, at: new Date().toISOString(), state: EP.S() }, null, 1); };
  EP.importData = function (txt) {
    var o = JSON.parse(txt);
    if (!o || o.app !== "speaklab" || !o.state) throw new Error("Archivo no válido");
    state = merge(DEF, o.state);
    rollDay();
    localStorage.setItem(KEY, JSON.stringify(state));
    EP.rebuildCustom();
  };
  EP.resetData = function () { state = clone(DEF); rollDay(); localStorage.removeItem(KEY); EP.rebuildCustom(); };

  /* ---------- Audio propio (IndexedDB) ---------- */
  var dbp;
  function db() {
    if (!dbp) dbp = new Promise(function (res, rej) {
      var r = indexedDB.open("speaklab-audio", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("rec"); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction("rec", mode), store = t.objectStore("rec"), req = fn(store);
        t.oncomplete = function () { res(req && req.result); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  EP.rec = {
    put: function (id, blob) { return tx("readwrite", function (s) { return s.put(blob, id); }); },
    get: function (id) { return tx("readonly", function (s) { return s.get(id); }); },
    keys: function () { return tx("readonly", function (s) { return s.getAllKeys(); }); },
    del: function (id) { return tx("readwrite", function (s) { return s.delete(id); }); }
  };

  load();
  EP.rebuildCustom();
})();
