/* Speak Lab — pantallas generales */
(function () {
  var EP = (window.EP = window.EP || {});
  var h = EP.h;
  var V = (EP.views = EP.views || {});
  var root;

  EP.cleanups = [];
  EP.onLeave = function (fn) { EP.cleanups.push(fn); };
  EP.runCleanups = function () { EP.cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { /* nada */ } }); };
  EP.setRoot = function (el) { root = el; };
  EP.mount = function (node) { root.replaceChildren(node); window.scrollTo(0, 0); };
  EP.go = function (p) { location.hash = "#" + p; };
  /* Reemplaza el contenido de un nodo ignorando null y aplanando listas */
  EP.fill = function (parent) {
    parent.replaceChildren();
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        parent.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(Array.prototype.slice.call(arguments, 1));
    return parent;
  };

  /* ---------- Piezas reutilizables ---------- */
  EP.toast = function (msg) {
    var t = h("div", { class: "toast", role: "status" }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  };
  EP.btn = function (label, cls, fn, attrs) {
    return h("button", Object.assign({ class: "btn " + (cls || ""), type: "button", onclick: fn }, attrs || {}), label);
  };
  EP.speakBtn = function (text, cls) {
    return h("button", {
      class: "btn round " + (cls || "violet"), type: "button", "aria-label": "Escuchar pronunciación",
      onclick: function (e) { e.stopPropagation(); EP.tts.speak(EP.speakable(text)); }
    }, "🔊");
  };
  EP.bar = function (pct, thin) {
    return h("div", { class: "progress" + (thin ? " thin" : ""), role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
      h("i", { style: { width: pct + "%" } }));
  };
  EP.back = function (href, label) {
    return h("a", { class: "back", href: "#" + href }, "← " + (label || "Volver"));
  };
  EP.ring = function (sec, onDone) {
    var C = 251.3;
    var el = h("div", { class: "timer", html:
      '<svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40" fill="none" stroke="rgba(128,128,128,.25)" stroke-width="9"/>' +
      '<circle class="arc" cx="46" cy="46" r="40" fill="none" stroke="#7c5cff" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="0"/></svg><div class="t">' + sec + "</div>" });
    var arc = el.querySelector(".arc"), t = el.querySelector(".t"), start = Date.now(), stopped = false;
    var iv = setInterval(function () {
      var left = Math.max(0, sec - (Date.now() - start) / 1000);
      arc.setAttribute("stroke-dashoffset", String(C * (1 - left / sec)));
      t.textContent = String(Math.ceil(left));
      if (left <= 0) { clearInterval(iv); if (!stopped && onDone) onDone(); }
    }, 100);
    var stop = function () { stopped = true; clearInterval(iv); };
    EP.onLeave(stop);
    el.stop = stop;
    return el;
  };
  EP.confetti = function () {
    var c = h("canvas", { class: "confetti" });
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight);
    var cols = ["#ff6b57", "#ffb020", "#22b8a7", "#7c5cff", "#ff5fa2", "#3fa7ff"];
    var ps = [];
    for (var i = 0; i < 120; i++)
      ps.push({ x: W / 2, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 12 - 3, s: 6 + Math.random() * 6, c: cols[i % cols.length], r: Math.random() * 6 });
    var t0 = Date.now();
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.r += 0.2; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (Date.now() - t0 < 2200) requestAnimationFrame(frame); else c.remove();
    })();
  };
  function greet() {
    var hr = new Date().getHours();
    return hr < 12 ? "Buenos días" : hr < 19 ? "Buenas tardes" : "Buenas noches";
  }
  function pluralWords(n) { return n + (n === 1 ? " palabra" : " palabras"); }

  /* Estado de la sesión de práctica/aprendizaje (se arma antes de ir a la pantalla) */
  EP.session = null;

  /* ---------- Inicio ---------- */
  V.home = function () {
    var s = EP.S(), due = EP.dueIds().length, learned = Object.keys(s.cards).length;
    var total = EP.allCards().length, nextIds = EP.nextNew(s.settings.newPerDay);
    var msg = due ? "Tienes " + pluralWords(due) + " para repasar hoy." : learned ? "Estás al día con los repasos. ¿Aprendemos algo nuevo?" : "Empecemos con las primeras palabras y la guía de pronunciación.";
    var hero = h("div", { class: "hero" },
      h("div", { class: "big-emoji", "aria-hidden": "true" }, due ? "🔁" : "🚀"),
      h("h1", null, greet() + "."),
      h("p", { style: { maxWidth: "75%" } }, msg),
      h("div", { class: "row" },
        due ? EP.btn("Repasar ahora (" + due + ")", "sun big", function () { V.startReview(); }) : null,
        nextIds.length ? EP.btn("Aprender " + nextIds.length + " nuevas", due ? "" : "sun big", function () { V.startLearn(nextIds, "Palabras nuevas"); }) : null));

    var goalPct = Math.min(100, Math.round((100 * s.daily.newDone) / Math.max(1, s.settings.newPerDay)));
    var goal = h("div", { class: "card" },
      h("div", { class: "row sp" }, h("h3", null, "Meta de hoy"), h("span", { class: "muted small" }, s.daily.newDone + " / " + s.settings.newPerDay + " nuevas · " + s.daily.reviewed + " repasos")),
      EP.bar(goalPct),
      h("p", { class: "muted small", style: { margin: "8px 0 0" } }, "Avanza a tu ritmo: la meta es una guía, no un límite. Puedes cambiarla en Ajustes."));

    var stats = h("div", { class: "stats" },
      h("div", { class: "stat" }, h("b", null, "🔥 " + EP.streakNow()), h("span", null, "días de racha")),
      h("div", { class: "stat" }, h("b", null, learned + "/" + total), h("span", null, "palabras vistas")),
      h("div", { class: "stat" }, h("b", null, "⭐ " + EP.mastered()), h("span", null, "casi dominadas")));

    var nxt = null;
    EP.modules.forEach(function (m) {
      m.lessons.forEach(function (l) {
        var lp = EP.lessonProgress(m.id, l.id);
        if (!nxt && m.id !== "mc" && lp.done < lp.total) nxt = { m: m, l: l };
      });
    });
    var cont = nxt ? h("a", { class: "lesson", href: "#/l/" + nxt.m.id + "/" + nxt.l.id, style: { textDecoration: "none" } },
      h("div", { class: "le", style: { background: nxt.m.color } }, nxt.l.emoji),
      h("div", { class: "grow" }, h("div", { class: "small muted" }, "Sigue por aquí"), h("h3", { style: { margin: 0 } }, nxt.l.title), EP.bar(EP.lessonProgress(nxt.m.id, nxt.l.id).pct, true)),
      h("span", null, "➜")) : null;

    var newbie = !learned && !s.helpSeen;
    var start = h("div", { class: "card", style: { borderColor: "var(--violet)" } },
      h("div", { class: "row sp" }, h("h3", { style: { margin: 0 } }, "👋 Empieza aquí"), newbie ? null : h("span", { class: "muted small" }, "Siempre disponible")),
      h("p", { class: "muted", style: { margin: "6px 0 10px" } }, "En 2 minutos entiendes cómo funciona: qué son las asociaciones, por qué las palabras vuelven a aparecer y para qué sirve cada sección."),
      h("div", { class: "row" }, EP.btn("📖 Cómo funciona esta app", newbie ? "sun" : "", function () { EP.go("/ayuda"); })));
    stats.querySelectorAll(".stat").forEach(function (el) { el.style.cursor = "pointer"; el.addEventListener("click", function () { EP.go("/progreso"); }); });
    var todayBtn = h("a", { class: "card today-cta", href: "#/hoy" },
      h("span", { style: { fontSize: "2rem" } }, "▶"), h("div", { class: "grow" }, h("b", { style: { fontSize: "1.15rem" } }, "Estudiar hoy"), h("div", { class: "small" }, "Repasos, 5 palabras, dictado y una conversación. Unos 15 minutos.")), h("span", { class: "mini" }, "Empezar"));
    EP.mount(h("div", { class: "view" }, hero, todayBtn, newbie ? start : null, stats, goal, cont, newbie ? null : start, h("div", { class: "row" }, EP.btn("📈 Ver mi progreso", "sm", function () { EP.go("/progreso"); })), h("h2", null, "Tu mapa"), modulesGrid()));
  };

  function modulesGrid() {
    var tiles = [];
    tiles.push(h("a", { class: "mod", href: "#/guia" },
      h("div", { class: "mod-top", style: { background: "#22b8a7" } }),
      h("div", { class: "row sp" }, h("span", { class: "emo" }, "🎧"), h("span", { class: "badge mint" }, "Módulo 0")),
      h("h3", null, "Método y pronunciación"),
      h("p", { class: "muted small" }, "Cómo funciona el método y cómo se pronuncia cada sonido desde Perú.")));
    EP.modules.forEach(function (m) {
      var p = EP.moduleProgress(m.id), guia = m.kind === "guia";
      tiles.push(h("a", { class: "mod", href: "#/m/" + m.id },
        h("div", { class: "mod-top", style: { background: m.color } }),
        h("div", { class: "row sp" }, h("span", { class: "emo" }, m.emoji), h("span", { class: "badge" }, p.done + "/" + p.total + (guia ? " lecc." : ""))),
        h("h3", null, m.title), h("p", { class: "muted small" }, m.desc), EP.bar(p.pct, true)));
    });
    if (!EP.module("mc")) {
      tiles.push(h("a", { class: "mod", href: "#/mis-palabras" },
        h("div", { class: "mod-top", style: { background: "#22b8a7" } }),
        h("div", { class: "row sp" }, h("span", { class: "emo" }, "✏️"), h("span", { class: "badge mint" }, "Tuyo")),
        h("h3", null, "Mis palabras"), h("p", { class: "muted small" }, "Crea tus propias tarjetas con tus asociaciones.")));
    }
    (EP.roadmap || []).filter(function (m) { return !EP.module(m.id); }).forEach(function (m) {
      tiles.push(h("div", { class: "mod locked" },
        h("div", { class: "mod-top", style: { background: m.color } }),
        h("div", { class: "row sp" }, h("span", { class: "emo" }, m.emoji), h("span", { class: "badge gray" }, "En preparación")),
        h("h3", null, m.title), h("p", { class: "muted small" }, m.desc)));
    });
    return h("div", { class: "grid" }, tiles);
  }
  V.modules = function () {
    EP.mount(h("div", { class: "view" }, h("h1", null, "Módulos"),
      h("p", { class: "muted" }, "Siguen el orden del libro: primero vocabulario, luego pronunciación y al final gramática."), modulesGrid()));
  };

  /* ---------- Módulo y lección ---------- */
  V.module = function (id) {
    var m = EP.module(id);
    if (!m) return EP.go("/modulos");
    var p = EP.moduleProgress(id);
    var nodes = m.lessons.map(function (l) {
      var lp = EP.lessonProgress(id, l.id);
      return h("a", { class: "lesson" + (lp.done === lp.total ? " done" : ""), href: "#/l/" + id + "/" + l.id, style: { textDecoration: "none" } },
        h("div", { class: "le", style: { background: m.color } }, lp.done === lp.total ? "✅" : l.emoji),
        h("div", { class: "grow" }, h("h3", { style: { margin: 0 } }, l.title), h("div", { class: "muted small" }, l.desc), EP.bar(lp.pct, true)),
        h("span", { class: "mini" }, lp.reading ? (lp.done ? "Leída" : "Leer") : lp.done + "/" + lp.total));
    });
    var unit = m.kind === "guia" ? " lecciones leídas" : m.kind === "frases" ? " frases vistas" : " palabras vistas";
    EP.mount(h("div", { class: "view" }, EP.back("/modulos", "Módulos"),
      h("div", { class: "row" }, h("span", { style: { fontSize: "2.6rem" } }, m.emoji), h("div", null, h("h1", { style: { margin: 0 } }, m.title), h("div", { class: "muted" }, p.done + " de " + p.total + unit))),
      h("p", { class: "muted" }, m.desc), nodes));
  };

  V.lesson = function (modId, lid) {
    var m = EP.module(modId), l = EP.lesson(modId, lid);
    if (!l) return EP.go("/modulos");
    var unl = l.cards.filter(function (c) { return !EP.isLearned(c.id); }).map(function (c) { return c.id; });
    var lrn = l.cards.filter(function (c) { return EP.isLearned(c.id); }).map(function (c) { return c.id; });
    var rows = l.cards.map(function (c) {
      var st = EP.S().cards[c.id];
      return h("div", { class: "vrow" },
        EP.speakBtn(c.en, "violet sm"),
        h("div", { class: "grow" }, h("b", null, c.en), " ", h("span", { class: "muted" }, "→ " + c.es), (c.pe || c.ipa) ? h("div", { class: "small muted" }, [c.pe, c.ipa].filter(Boolean).join("  ·  ")) : null),
        h("span", { class: "dot" + (st ? " on" : ""), title: st ? "Ya vista" : "Pendiente" }));
    });
    var info = (l.info || []).length ? h("div", { class: "card info" }, (l.info || []).map(function (b) {
      if (b.t === "h") return h("h3", null, b.x);
      if (b.t === "li") return h("div", { class: "li", html: EP.assocHTML(b.x) });
      if (b.t === "ex") return h("div", { class: "exbox" }, EP.speakBtn(b.en, "violet sm"), h("div", null, h("b", null, b.en), h("div", { class: "muted small" }, b.es)));
      return h("p", { html: EP.assocHTML(b.x) });
    })) : null;
    var readBtn = !l.cards.length ? h("div", { class: "card" }, EP.EPseen(modId, lid)) : null;
    EP.mount(h("div", { class: "view" }, EP.back("/m/" + modId, m.title),
      h("div", { class: "row" }, h("span", { style: { fontSize: "2.6rem" } }, l.emoji), h("div", null, h("h1", { style: { margin: 0 } }, l.title), h("div", { class: "muted" }, l.desc))),
      info, readBtn,
      !l.cards.length ? null : h("div", { class: "card", style: { marginTop: "14px" } },
        h("div", { class: "row" },
          unl.length ? EP.btn("Aprender " + unl.length + (unl.length === 1 ? " palabra" : " palabras"), "primary big", function () { V.startLearn(unl, l.title, "/l/" + modId + "/" + lid); }) : h("span", { class: "badge mint" }, "Lección vista completa"),
          lrn.length ? EP.btn("Practicar", "mint", function () { EP.go("/practica/" + modId + ":" + lid); }) : null,
          EP.btn("🎤 Mi voz", "", function () { EP.go("/voz/" + modId + "/" + lid); }))),
      !l.cards.length ? null : h("div", { class: "card" }, h("h3", null, m.kind === "frases" ? "Frases de esta lección" : "Palabras de esta lección"), rows)));
  };
  EP.EPseen = function (modId, lid) {
    var seen = !!EP.S().seen[modId + ":" + lid];
    var b = EP.btn(seen ? "Lección leída" : "Marcar como leída", seen ? "" : "mint big", function () {
      EP.markSeen(modId, lid); EP.toast("Lección marcada"); V.lesson(modId, lid);
    });
    return h("div", { class: "row sp" }, h("span", { class: "muted" }, seen ? "Ya la marcaste como leída." : "Cuando termines de leer, márcala para llevar tu avance."), b);
  };

  /* ---------- Guía de método y pronunciación ---------- */
  V.guide = function (tab) {
    var P = EP.pron, M = EP.method, cur = tab || "metodo";
    var tabs = [{ id: "metodo", t: "El método" }, { id: "leyenda", t: "Cómo leer" }].concat(P.groups.map(function (g) { return { id: g.id, t: g.emoji + " " + g.title }; }));
    var bar = h("div", { class: "tabs", role: "tablist" }, tabs.map(function (t) {
      return h("button", { class: "tab" + (t.id === cur ? " on" : ""), role: "tab", onclick: function () { V.guide(t.id); } }, t.t);
    }));
    var body;
    if (cur === "metodo") {
      body = [h("p", null, M.intro)].concat(M.steps.map(function (s, i) {
        return h("div", { class: "card flat row", style: { alignItems: "flex-start", flexWrap: "nowrap" } },
          h("span", { style: { fontSize: "2rem" } }, s.e), h("div", null, h("h3", { style: { margin: 0 } }, (i + 1) + ". " + s.t), h("div", { class: "muted" }, s.d)));
      }), h("div", { class: "card" }, h("h3", null, "Código de colores en las asociaciones"),
        h("p", { html: EP.assocHTML("Ejemplo: *Saludar* a _gritos_ (greet suena «grit»).") }),
        M.code.map(function (c) { return h("div", null, h("b", null, c.t + ": "), c.d); })));
    } else if (cur === "leyenda") {
      body = [h("p", null, "Este sistema escribe cómo suena el inglés usando letras que ya conoces. Está ajustado al español de Perú."),
        h("div", { class: "legend" }, P.legend.map(function (l) { return h("div", null, h("code", null, l.s), h("span", null, l.d)); }))];
    } else {
      var g = P.groups.filter(function (x) { return x.id === cur; })[0];
      body = g.items.map(function (it) {
        return h("div", { class: "card snd" },
          h("div", { class: "head" }, h("span", { class: "sym" }, it.sym), h("span", { class: "sym", style: { background: "var(--mint)", color: "#fff" } }, it.pe), h("h3", { style: { margin: 0 } }, it.title)),
          h("div", null, it.tip), it.warn ? h("div", { class: "warnbox" }, "⚠️ " + it.warn) : null,
          h("div", { class: "wlist" }, it.words.map(function (w) {
            return h("button", { class: "wbtn", type: "button", onclick: function () { EP.tts.speak(w[0]); } },
              h("b", null, "🔊 " + w[0]), h("span", null, w[1] + "  ·  " + w[2] + "  ·  " + w[3]));
          })));
      });
    }
    EP.mount(h("div", { class: "view" }, EP.back("/", "Inicio"), h("h1", null, "🎧 Método y pronunciación"), bar, body));
  };

  /* ---------- Ajustes ---------- */
  V.settings = function () {
    var s = EP.S();
    function set(k, v) { s.settings[k] = v; EP.save(); }
    var rate = h("input", { type: "range", min: "0.5", max: "1.2", step: "0.05", value: s.settings.rate, "aria-label": "Velocidad de la voz" });
    var rateLbl = h("b", null, s.settings.rate.toFixed(2) + "×");
    rate.addEventListener("input", function () { set("rate", parseFloat(rate.value)); rateLbl.textContent = parseFloat(rate.value).toFixed(2) + "×"; });
    var np = h("input", { type: "range", min: "5", max: "40", step: "5", value: s.settings.newPerDay, "aria-label": "Palabras nuevas por día" });
    var npLbl = h("b", null, s.settings.newPerDay);
    np.addEventListener("input", function () { set("newPerDay", parseInt(np.value, 10)); npLbl.textContent = np.value; });
    var vs = EP.tts.voices();
    var sel = h("select", { class: "txt", "aria-label": "Voz" },
      h("option", { value: "" }, "Automática (la mejor disponible)"),
      vs.map(function (v) { return h("option", { value: v.voiceURI, selected: v.voiceURI === s.settings.voiceURI }, v.name + " (" + v.lang + ")"); }));
    sel.addEventListener("change", function () { set("voiceURI", sel.value); EP.tts.speak("Hello! This is my voice."); });
    var theme = h("select", { class: "txt", "aria-label": "Tema" },
      [["auto", "Automático"], ["light", "Claro"], ["dark", "Oscuro"]].map(function (o) { return h("option", { value: o[0], selected: o[0] === s.settings.theme }, o[1]); }));
    theme.addEventListener("change", function () { set("theme", theme.value); EP.applyTheme(); });
    var auto = h("input", { type: "checkbox", checked: s.settings.autoSpeak ? "" : null });
    auto.checked = !!s.settings.autoSpeak;
    auto.addEventListener("change", function () { set("autoSpeak", auto.checked); });
    var file = h("input", { type: "file", accept: "application/json", class: "hidden" });
    file.addEventListener("change", function () {
      var f = file.files[0]; if (!f) return;
      f.text().then(function (t) { EP.importData(t); EP.toast("Copia restaurada"); V.settings(); }).catch(function () { EP.toast("Ese archivo no es una copia válida"); });
    });
    var caps = [
      ["Voz en inglés", EP.tts.supported], ["Reconocimiento de voz", EP.stt.supported], ["Grabar tu voz", EP.recorder.supported]
    ].map(function (c) { return h("div", null, (c[1] ? "✅ " : "❌ ") + c[0]); });

    EP.mount(h("div", { class: "view" }, h("h1", null, "Ajustes"),
      h("div", { class: "card" },
        h("div", { class: "setting" }, h("div", { class: "row sp" }, h("span", null, "Palabras nuevas por día"), npLbl), np),
        h("div", { class: "setting" }, h("div", { class: "row sp" }, h("span", null, "Velocidad de la voz"), rateLbl), rate),
        h("div", { class: "setting" }, h("span", null, "Voz en inglés"), sel, EP.btn("Probar voz", "sm", function () { EP.tts.speak("Hello! Let's learn English together."); })),
        h("div", { class: "setting" }, h("span", null, "Tema"), theme),
        h("label", { class: "row" }, auto, h("span", null, "Reproducir la palabra automáticamente al aprender"))),
      EP.reminderCard(),
      h("div", { class: "card" }, h("h3", null, "Compatibilidad de este navegador"), caps,
        h("p", { class: "muted small" }, "El reconocimiento de voz funciona en Chrome o Edge y necesita internet."),
        EP.btn("🩺 Diagnóstico de voz y micrófono", "mint", function () { EP.go("/diagnostico"); }),
        h("p", { class: "muted small", style: { marginTop: "10px" } }, "Versión de la app: " + EP.VERSION)),
      h("div", { class: "card" }, h("h3", null, "Tus datos"),
        h("p", { class: "muted" }, "Tu progreso se guarda solo en este navegador. Para pasarlo del celular a la PC (o respaldarlo), exporta una copia y súbela en el otro dispositivo. Las grabaciones de tu voz no entran en la copia."),
        h("div", { class: "row" },
          EP.btn("⬇️ Exportar copia", "mint", function () {
            var a = h("a", { href: URL.createObjectURL(new Blob([EP.exportData()], { type: "application/json" })), download: "speaklab-progreso-" + EP.today() + ".json" });
            document.body.appendChild(a); a.click(); a.remove();
          }),
          EP.btn("⬆️ Importar copia", "", function () { file.click(); }),
          EP.btn("Borrar todo", "bad", function () { if (confirm("¿Borrar todo tu progreso? Esta acción no se puede deshacer.")) { EP.resetData(); EP.toast("Progreso borrado"); EP.go("/"); } })),
        file)));
  };
})();
