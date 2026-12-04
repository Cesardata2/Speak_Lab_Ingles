/* Speak Lab — aprendizaje, práctica y laboratorio de voz */
(function () {
  var EP = (window.EP = window.EP || {});
  var h = EP.h, V = EP.views;

  /* ---------- Utilidades ---------- */
  function modeFor(id) {
    var st = EP.S().cards[id] || { box: 1, reps: 0 };
    var c = EP.card(id), sent = c && c.exEn && c.exEn.split(" ").length >= 3;
    var opts = st.box <= 1 ? ["flash"] : st.box === 2 ? ["listen", "flash"] : st.box === 3 ? ["rev", "listen"] : st.box === 4 ? ["type", "rev"] : sent ? ["type", "speak", "dict"] : ["type", "speak"];
    var m = opts[st.reps % opts.length];
    if (m === "speak" && !EP.recorder.supported) m = "type";
    return m;
  }
  V.startLearn = function (ids, title, back) {
    EP.session = { kind: "learn", ids: ids.slice(), title: title, back: back || "/" };
    EP.go("/aprender");
  };
  V.startReview = function (back) {
    var ids = EP.shuffle(EP.dueIds());
    if (!ids.length) return EP.toast("No tienes repasos pendientes");
    EP.session = { kind: "practice", title: "Repaso de hoy", back: typeof back === "string" ? back : "/", items: ids.map(function (id) { return { id: id, mode: modeFor(id) }; }) };
    EP.go("/sesion");
  };
  function startPractice(ids, mode, title, back) {
    EP.session = { kind: "practice", title: title, back: back || "/practica", items: ids.map(function (id) { return { id: id, mode: mode === "mix" ? modeFor(id) : mode }; }) };
    EP.go("/sesion");
  }
  V.startPractice = startPractice;
  function sceneBox(c) {
    var as = h("div", { class: "assoc", html: EP.assocHTML(c.assoc) });
    var tag = c.own ? h("div", { class: "muted small", style: { textAlign: "center" } }, "✏️ Asociación tuya") : null;
    var ed = h("div");
    var link = h("button", { class: "linkbtn", type: "button", onclick: function () { open(); } }, c.own ? "Editar mi asociación" : "Esta asociación no me sirve");
    function open() {
      link.classList.add("hidden");
      var ta = h("textarea", { class: "txt", rows: "3", maxlength: "240", "aria-label": "Tu asociación" });
      ta.value = c.assoc || "";
      EP.fill(ed, h("div", { class: "card flat", style: { marginTop: "8px", textAlign: "left" } },
        h("p", { class: "muted small", style: { marginTop: 0 } }, "Escribe una imagen que a ti te funcione. Usa *asteriscos* para el significado y _guiones bajos_ para la palabra que suena parecido. Ej.: Con un *taco* en la mano: _take_ = *tomar*."),
        ta,
        h("div", { class: "row", style: { marginTop: "8px", flexWrap: "wrap" } },
          EP.btn("Guardar la mía", "mint sm", function () {
            if (!ta.value.trim()) return EP.toast("Escribe tu asociación");
            EP.setAssoc(c.id, ta.value); c.assoc = ta.value.trim(); c.own = true;
            as.innerHTML = EP.assocHTML(c.assoc); EP.fill(ed); link.textContent = "Editar mi asociación"; link.classList.remove("hidden"); EP.toast("Asociación guardada");
          }),
          EP.btn("Marcar para después", "sm", function () { EP.flagAssoc(c.id, true); EP.fill(ed); link.classList.remove("hidden"); EP.toast("Marcada: la verás en Mis palabras"); }),
          c.own ? EP.btn("Volver a la original", "sm", function () { EP.setAssoc(c.id, ""); var o = EP.card(c.id); c.assoc = o.assoc; c.own = false; as.innerHTML = EP.assocHTML(c.assoc); EP.fill(ed); link.textContent = "Esta asociación no me sirve"; link.classList.remove("hidden"); }) : null,
          EP.btn("Cancelar", "sm", function () { EP.fill(ed); link.classList.remove("hidden"); }))));
    }
    return h("div", null, h("div", { class: "scene", "aria-hidden": "true" }, c.em), as, tag,
      c.mkind === "vocab" || c.id.indexOf("mc:") === 0 ? h("div", { style: { textAlign: "center" } }, link) : null, ed);
  }
  function exBox(c) {
    return h("div", { class: "ex" }, h("b", null, c.exEn), h("span", { class: "muted" }, c.exEs));
  }
  /* Un solo clic: graba tu voz y, al mismo tiempo, el navegador intenta reconocer lo que dijiste.
     Si el reconocimiento funciona, valida la palabra; si no, se oculta en silencio y te evalúas tú. */
  var sttOff = false, installTried = false;
  var isFile = location.protocol === "file:";
  function canAuto() { return EP.stt.supported && !isFile && (!sttOff || EP.stt.local === "available"); }
  function recordCompare(target, onRecorded) {
    var box = h("div", { class: "card flat", style: { marginTop: "10px" } });
    var status = h("div", { class: "muted small" }, "Pulsa grabar y dilo en voz alta. Se detiene sola cuando terminas.");
    var lvl = h("div", { class: "progress thin hidden", style: { marginTop: "8px" } }, h("i", { style: { width: "0%" } }));
    var verdict = h("div", { class: "verdict hidden", style: { marginTop: "8px" } });
    var player = h("div", { class: "row", style: { marginTop: "8px" } });
    var rec = null, timer, blob = null, raf = 0, state = "idle", sttP = null;
    var b = EP.btn("🎙️ Grabar mi voz", "mint", function () { if (state === "idle") start(); else if (state === "rec") finish(); });
    function meter() { if (!rec) return; lvl.firstChild.style.width = Math.min(100, Math.round(rec.level() * 260)) + "%"; raf = requestAnimationFrame(meter); }
    function finish() {
      if (state !== "rec" || !rec) return;
      state = "busy"; clearTimeout(timer); cancelAnimationFrame(raf);
      var r = rec; rec = null; lvl.classList.add("hidden");
      b.disabled = true; b.textContent = "Revisando…";
      EP.stt.stop();
      var waitStt = sttP ? Promise.race([sttP, new Promise(function (res) { setTimeout(function () { res(null); }, 2500); })]) : Promise.resolve(null);
      Promise.all([r.stop(), waitStt]).then(function (out) {
        var bl = out[0], res = out[1], pk = bl.peak || 0, q = null;
        blob = bl; state = "idle"; b.disabled = false; b.textContent = "🎙️ Grabar de nuevo";
        if (pk < 0.02) {
          verdict.className = "verdict warn"; verdict.textContent = "La grabación salió en silencio. Revisa el micrófono en Ajustes, Diagnóstico de voz.";
          status.textContent = "";
        } else if (res && res.alts && res.alts.length) {
          var j = EP.stt.judge(res.alts, EP.speakable(target)); q = j.q;
          verdict.className = "verdict " + (q === "good" ? "good" : q === "hard" ? "warn" : "bad");
          verdict.textContent = q === "good" ? "¡Bien dicho! Se entendió «" + j.best + "»." : q === "hard" ? "Casi: se entendió «" + j.best + "». Escucha el modelo y repite." : "Se entendió «" + j.best + "». Compárate con el modelo y vuelve a intentarlo.";
          status.textContent = "Escucha el modelo y tu voz para afinar.";
        } else {
          verdict.className = "verdict hidden";
          status.textContent = "Escucha el modelo y luego tu voz. ¿Suenan igual?";
        }
        EP.fill(player,
          EP.btn("▶ Modelo", "violet sm", function () { EP.tts.speak(EP.speakable(target)); }),
          EP.btn("▶ Mi voz", "sm", function () { EP.recorder.play(blob); }),
          EP.btn("▶ Los dos", "sm", function () { EP.tts.speak(EP.speakable(target)).then(function () { setTimeout(function () { EP.recorder.play(blob); }, 250); }); }));
        if (onRecorded && pk >= 0.02) onRecorded(blob, q);
      });
    }
    function start() {
      state = "busy"; b.disabled = true; b.textContent = "Abriendo micrófono…"; verdict.className = "verdict hidden";
      if (!installTried && EP.stt.local === "downloadable") { installTried = true; EP.stt.installLocal().catch(function () {}); }
      EP.recorder.start().then(function (r) {
        rec = r; state = "rec"; b.disabled = false; b.textContent = "⏹ Detener";
        status.textContent = "Grabando… habla ahora."; lvl.classList.remove("hidden");
        sttP = canAuto() ? EP.stt.listen(5000, { keepMic: true }).catch(function (e) {
          if (e && e.error !== "no-speech" && e.error !== "aborted") sttOff = true;
          return null;
        }).then(function (res) { if (res && res.alts && res.alts.length && state === "rec") setTimeout(finish, 300); return res; }) : null;
        meter(); timer = setTimeout(finish, 4000);
      }).catch(function () {
        state = "idle"; b.disabled = false; b.textContent = "🎙️ Grabar mi voz";
        status.textContent = "No pude abrir el micrófono. Permítelo en el candado de la barra de direcciones.";
      });
    }
    EP.onLeave(function () { clearTimeout(timer); cancelAnimationFrame(raf); EP.stt.stop(); });
    box.append(status, lvl, h("div", { class: "row", style: { marginTop: "8px" } }, b), verdict, player,
      isFile && EP.stt.supported ? h("p", { class: "muted small", style: { marginBottom: 0 } }, "Abriste la app como archivo: así Chrome no recuerda el permiso del micrófono ni valida tu pronunciación. Ábrela desde tu enlace de GitHub para que pregunte una sola vez y te corrija.") : null);
    return box;
  }
  V.recordCompare = recordCompare;
  function microphone(target) {
    return h("div", { style: { marginTop: "10px" } }, recordCompare(target));
  }
  function gradeButtons(fin) {
    return h("div", { class: "actions" },
      EP.btn("No la sé", "bad", function () { fin("fail"); }),
      EP.btn("Casi", "warn", function () { fin("hard"); }),
      EP.btn("La sé", "good", function () { fin("good"); }));
  }
  function header(S, extra) {
    return h("div", { class: "row sp", style: { marginBottom: "8px" } },
      h("a", { class: "back", href: "#" + (S.back || "/"), style: { margin: 0 } }, "✕ Salir"),
      h("b", null, S.title), h("span", { class: "muted small" }, extra || ""));
  }

  /* ---------- Aprender (los 4 pasos del libro) ---------- */
  V.learn = function () {
    var S = EP.session;
    if (!S || S.kind !== "learn" || !S.ids.length) return EP.go("/");
    var ids = S.ids, i = 0, step = 0, xp = 0, revealed = false;
    var stage = h("div", { class: "view stage" });
    EP.mount(stage);

    function stepper() {
      return h("div", { class: "stepper", "aria-label": "Paso " + (step + 1) + " de 4" },
        [0, 1, 2, 3].map(function (n) { return h("i", { class: n < step ? "done" : n === step ? "on" : "" }); }));
    }
    function nextBtn(label, fn, cls) { return h("div", { class: "actions" }, EP.btn(label, cls || "primary big", fn)); }
    function advance() { step++; revealed = false; render(); }

    function render() {
      EP.runCleanups();
      if (i >= ids.length) return quiz();
      var c = EP.card(ids[i]), body;
      if (step === 0) {
        if (EP.S().settings.autoSpeak) EP.tts.speak(EP.speakable(c.en));
        body = [h("div", { class: "card fc" },
          h("div", { class: "muted small" }, "Paso 1 · Míralo y dilo en voz alta"),
          h("div", { class: "word" }, c.en), EP.speakBtn(c.en),
          h("div", { class: "muted small", style: { marginTop: "10px" } }, "Todavía sin pronunciación escrita: dilo como crees que suena."),
          microphone(c.en)), nextBtn("Ver cómo se pronuncia", advance)];
      } else if (step === 1) {
        body = [h("div", { class: "card fc" },
          h("div", { class: "muted small" }, "Paso 2 · Compara y repítelo leyendo"),
          h("div", { class: "word" }, c.en), h("div", { class: "ipa" }, c.ipa),
          h("div", null, h("span", { class: "pe" }, c.pe)), EP.speakBtn(c.en),
          h("div", { class: "muted small", style: { marginTop: "10px" } }, "Léelo en voz alta usando la pronunciación para Perú."),
          microphone(c.en, "🎤 Repítelo")), nextBtn("Ahora, ¿qué significa?", advance)];
      } else if (step === 2) {
        var inner = h("div", { class: "card fc" },
          h("div", { class: "muted small" }, "Paso 3 · Piensa la traducción antes de verla"),
          h("div", { class: "word" }, c.en), h("div", { class: "pe" }, c.pe));
        var holder = h("div", { class: "actions" });
        function showTr() {
          revealed = true;
          inner.appendChild(h("div", { class: "es-word", style: { marginTop: "12px" } }, c.es));
          holder.replaceChildren(EP.btn("Ver la asociación", "primary big", advance));
        }
        holder.appendChild(EP.btn("Mostrar significado", "violet big", showTr));
        body = [inner, holder];
      } else {
        var ready = false, hold = h("div", { class: "actions" });
        var btn = EP.btn("Espera… visualiza", "primary big", function () {
          EP.learn(c.id); EP.addXP(10); xp += 10; i++; step = 0; render();
        }, { disabled: "" });
        hold.appendChild(btn);
        var ring = EP.ring(4, function () { ready = true; btn.disabled = false; btn.textContent = i + 1 < ids.length ? "Siguiente palabra" : "Terminar y practicar"; });
        body = [h("div", { class: "card fc" },
          h("div", { class: "muted small" }, "Paso 4 · Visualiza la escena 4 segundos"),
          h("div", { class: "row", style: { justifyContent: "center" } }, h("span", { class: "word", style: { fontSize: "2rem", margin: 0 } }, c.en), h("span", { class: "muted" }, "= "), h("span", { class: "es-word", style: { fontSize: "1.6rem" } }, c.es)),
          sceneBox(c), ring, exBox(c)), hold];
        if (!ready) { /* el botón se habilita con el temporizador */ }
      }
      EP.fill(stage, header(S, (i + 1) + " / " + ids.length), EP.bar(Math.round((100 * i) / ids.length), true), stepper(), body);
      window.scrollTo(0, 0);
    }

    /* Mini-prueba al terminar el bloque */
    function quiz() {
      var pool = EP.allCards(), qs = ids.map(function (id) { return id; }), q = 0, ok = 0, retried = {};
      function ask() {
        if (q >= qs.length) return end();
        var c = EP.card(qs[q]);
        var others = EP.shuffle(pool.filter(function (x) { return x.id !== c.id && x.mod === c.mod && EP.speakable(x.en) !== EP.speakable(c.en); })).slice(0, 3);
        var opts = EP.shuffle([c].concat(others));
        var box = h("div", { class: "choices" });
        var fb = h("div");
        var locked = false;
        opts.forEach(function (o) {
          var b = h("button", { class: "choice", type: "button" }, o.en);
          b.addEventListener("click", function () {
            if (locked) return; locked = true;
            if (o.id === c.id) {
              b.classList.add("ok"); ok++; EP.addXP(3);
            } else {
              b.classList.add("no");
              Array.prototype.forEach.call(box.children, function (x) { if (x.textContent === c.en) x.classList.add("ok"); });
              if (!retried[c.id]) { retried[c.id] = 1; qs.push(c.id); }
            }
            EP.tts.speak(EP.speakable(c.en));
            fb.replaceChildren(h("div", { class: "assoc", html: EP.assocHTML(c.assoc) }), nextBtn("Continuar", function () { q++; ask(); }, "violet big"));
          });
          box.appendChild(b);
        });
        EP.fill(stage, header(S, "Mini-prueba " + (q + 1) + "/" + qs.length), EP.bar(Math.round((100 * q) / qs.length), true),
          h("div", { class: "card fc" }, h("div", { class: "muted small" }, "¿Cómo se dice en inglés?"), h("div", { class: "es-word" }, c.es), h("div", { class: "scene" }, c.em)),
          box, fb);
        window.scrollTo(0, 0);
      }
      function end() {
        EP.confetti(); EP.addXP(10); xp += 10;
        EP.fill(stage, header(S),
          h("div", { class: "card fc" },
            h("div", { style: { fontSize: "3.4rem" } }, "🎉"),
            h("h1", null, "¡Bloque completado!"),
            h("p", null, ids.length + " palabras nuevas guardadas. Hoy mismo vuelven para un primer repaso: es lo que fija la memoria."),
            h("span", { class: "badge mint" }, "+" + xp + " XP")),
          h("div", { class: "actions" },
            EP.btn("Repasar estas ahora", "primary", function () { startPractice(EP.shuffle(ids), "flash", "Repaso rápido", "/"); }),
            EP.btn("Seguir aprendiendo", "violet", function () {
              var more = EP.nextNew(EP.S().settings.newPerDay);
              more.length ? V.startLearn(more, "Palabras nuevas") : EP.go("/");
            }),
            EP.btn("Inicio", "", function () { EP.go(S.back || "/"); })));
      }
      ask();
    }
    render();
  };

  /* ---------- Sesión de práctica ---------- */
  var R = {};
  function flash(c, fin, rev) {
    var wrap = h("div"), shown = false;
    var card = h("div", { class: "card fc" });
    if (!rev) {
      card.append(h("div", { class: "muted small" }, "¿Qué significa?"), h("div", { class: "word" }, c.en), EP.speakBtn(c.en));
      if (EP.S().settings.autoSpeak) EP.tts.speak(EP.speakable(c.en));
    } else {
      card.append(h("div", { class: "muted small" }, "Dilo en inglés (en voz alta)"), h("div", { class: "es-word" }, c.es), h("div", { class: "scene", "aria-hidden": "true" }, c.em));
    }
    var act = h("div", { class: "actions" });
    act.appendChild(EP.btn("Mostrar respuesta", "violet big", function () {
      card.append(
        rev ? h("div", { class: "word" }, c.en) : h("div", { class: "es-word", style: { marginTop: "8px" } }, c.es),
        h("div", { class: "ipa" }, c.ipa), h("div", null, h("span", { class: "pe" }, c.pe)),
        rev ? EP.speakBtn(c.en) : null, sceneBox(c));
      if (rev) EP.tts.speak(EP.speakable(c.en));
      act.replaceWith(gradeButtons(fin));
    }));
    wrap.append(card, act);
    return wrap;
  }
  R.flash = function (c, fin) { return flash(c, fin, false); };
  R.rev = function (c, fin) { return flash(c, fin, true); };

  R.listen = function (c, fin) {
    var card = h("div", { class: "card fc" },
      h("div", { class: "muted small" }, "Escucha, repite en voz alta y piensa qué significa"),
      h("button", { class: "btn violet round", style: { width: "88px", height: "88px", fontSize: "2.4rem" }, type: "button", "aria-label": "Escuchar", onclick: function () { EP.tts.speak(EP.speakable(c.en)); } }, "🔊"),
      h("div", null, EP.btn("🐢 Más lento", "sm", function () { EP.tts.speak(EP.speakable(c.en), { rate: 0.6 }); })));
    EP.tts.speak(EP.speakable(c.en));
    var act = h("div", { class: "actions" });
    act.appendChild(EP.btn("Mostrar respuesta", "violet big", function () {
      card.append(h("div", { class: "word", style: { marginTop: "10px" } }, c.en), h("div", { class: "es-word" }, c.es), h("div", { class: "ipa" }, c.ipa), h("div", null, h("span", { class: "pe" }, c.pe)), sceneBox(c));
      act.replaceWith(gradeButtons(fin));
    }));
    return h("div", null, card, act);
  };

  function reveal(c, q, msg, fin) {
    var cls = q === "good" ? "good" : q === "hard" ? "warn" : "bad";
    return h("div", null,
      h("div", { class: "verdict " + cls }, msg),
      h("div", { class: "card fc", style: { marginTop: "12px" } }, h("div", { class: "word" }, c.en), EP.speakBtn(c.en), h("div", { class: "ipa" }, c.ipa), h("div", null, h("span", { class: "pe" }, c.pe)), sceneBox(c)),
      h("div", { class: "actions" }, EP.btn("Continuar", "primary big", function () { fin(q); })));
  }
  function cleanAnswer(s) { return EP.norm(s).replace(/^to /, ""); }
  R.type = function (c, fin) {
    var inp = h("input", { class: "txt", type: "text", autocomplete: "off", autocapitalize: "none", spellcheck: "false", placeholder: "Escríbelo en inglés", "aria-label": "Respuesta en inglés" });
    var zone = h("div");
    var card = h("div", { class: "card fc" }, h("div", { class: "muted small" }, "Escríbelo en inglés"), h("div", { class: "es-word" }, c.es), h("div", { class: "scene", "aria-hidden": "true" }, c.em), inp);
    function check(giveUp) {
      var typed = cleanAnswer(inp.value), target = cleanAnswer(c.en), q, msg;
      if (giveUp || !typed) { q = "fail"; msg = "La respuesta era:"; }
      else if (typed === target) { q = "good"; msg = "¡Correcto!"; }
      else if (EP.lev(typed, target) <= 1 && target.length > 3) { q = "hard"; msg = "Casi: te falta una letra."; }
      else { q = "fail"; msg = "No es esa. Era:"; }
      EP.tts.speak(EP.speakable(c.en));
      zone.replaceChildren(reveal(c, q, msg, fin));
    }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(false); });
    zone.append(h("div", { class: "actions" }, EP.btn("Comprobar", "primary big", function () { check(false); }), EP.btn("No lo sé", "", function () { check(true); })));
    setTimeout(function () { inp.focus(); }, 60);
    return h("div", null, card, zone);
  };

  R.speak = function (c, fin) {
    var grade = h("div");
    var card = h("div", { class: "card fc" }, h("div", { class: "muted small" }, "Dilo en inglés con tu voz"), h("div", { class: "es-word" }, c.es), h("div", { class: "scene", "aria-hidden": "true" }, c.em),
      h("div", { class: "row", style: { justifyContent: "center", marginTop: "8px" } }, EP.speakBtn(c.en, "violet sm"), h("span", { class: "muted small" }, "Escucha el modelo si quieres")));
    var wrap = h("div", null, card,
      recordCompare(c.en, function () { EP.fill(grade, h("p", { class: "muted small", style: { textAlign: "center" } }, "¿Cómo te salió?"), gradeButtons(fin)); }),
      grade,
      h("div", { class: "actions" }, EP.btn("Mejor escribirlo", "violet", function () { wrap.replaceChildren(R.type(c, fin)); })));
    return wrap;
  };

  R.sentence = function (c, fin) {
    var inp = h("input", { class: "txt", type: "text", autocomplete: "off", autocapitalize: "none", spellcheck: "false", placeholder: "Escribe la frase en inglés", "aria-label": "Frase en inglés" });
    var zone = h("div");
    var card = h("div", { class: "card fc" }, h("div", { class: "muted small" }, "Traduce la frase"), h("div", { class: "es-word", style: { fontSize: "1.7rem" } }, c.exEs), inp);
    function check(giveUp) {
      var s = EP.sim(inp.value, c.exEn), q, msg;
      if (giveUp || !inp.value.trim()) { q = "fail"; msg = "La frase era:"; }
      else if (s >= 0.999) { q = "good"; msg = "¡Frase perfecta!"; }
      else if (s >= 0.85) { q = "hard"; msg = "Muy cerca. Compara con la correcta:"; }
      else { q = "fail"; msg = "Revisa la frase correcta:"; }
      EP.tts.speak(c.exEn);
      zone.replaceChildren(h("div", { class: "verdict " + (q === "good" ? "good" : q === "hard" ? "warn" : "bad") }, msg),
        h("div", { class: "card fc", style: { marginTop: "12px" } }, h("div", { class: "word", style: { fontSize: "1.8rem" } }, c.exEn), EP.speakBtn(c.exEn), h("div", { class: "muted" }, "Verbo clave: " + c.en + " (" + c.es + ")")),
        h("div", { class: "actions" }, EP.btn("Continuar", "primary big", function () { fin(q); })));
    }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(false); });
    zone.append(h("div", { class: "actions" }, EP.btn("Comprobar", "primary big", function () { check(false); }), EP.btn("No lo sé", "", function () { check(true); })));
    setTimeout(function () { inp.focus(); }, 60);
    return h("div", null, card, zone);
  };

  function bare(t) { return EP.norm(String(t || "").replace(/[.,!?;:¿¡"']/g, " ")).replace(/\s+/g, " ").trim(); }
  R.dict = function (c, fin) {
    var text = c.exEn || c.en, es = c.exEs || c.es;
    var inp = h("input", { class: "txt", type: "text", autocomplete: "off", autocapitalize: "none", spellcheck: "false", placeholder: "Escribe lo que escuchas", "aria-label": "Lo que escuchas" });
    var zone = h("div");
    function say(slow) { EP.tts.speak(text, slow ? { rate: 0.65 } : undefined); }
    var card = h("div", { class: "card fc" }, h("div", { class: "muted small" }, "Dictado: escucha y escribe en inglés"),
      h("div", { class: "row", style: { justifyContent: "center", gap: "10px", margin: "10px 0" } },
        EP.btn("🔊 Escuchar", "violet", function () { say(false); inp.focus(); }),
        EP.btn("🐢 Lento", "sm", function () { say(true); inp.focus(); })), inp);
    function check(giveUp) {
      var sv = EP.sim(bare(inp.value), bare(text)), q, msg;
      if (giveUp || !inp.value.trim()) { q = "fail"; msg = "La frase era:"; }
      else if (sv >= 0.97) { q = "good"; msg = "¡Lo escuchaste perfecto!"; }
      else if (sv >= 0.8) { q = "hard"; msg = "Casi. Compara con la frase:"; }
      else { q = "fail"; msg = "Escúchala de nuevo con la frase a la vista:"; }
      var s0 = EP.S(); s0.daily.dict = (s0.daily.dict || 0) + 1; EP.save();
      zone.replaceChildren(h("div", { class: "verdict " + (q === "good" ? "good" : q === "hard" ? "warn" : "bad") }, msg),
        h("div", { class: "card fc", style: { marginTop: "12px" } }, h("div", { class: "word", style: { fontSize: "1.6rem" } }, text), EP.speakBtn(text), h("div", { class: "muted" }, es),
          inp.value.trim() && q !== "good" ? h("div", { class: "small muted", style: { marginTop: "6px" } }, "Escribiste: " + inp.value) : null),
        h("div", { class: "actions" }, EP.btn("Continuar", "primary big", function () { fin(q); })));
    }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(false); });
    zone.append(h("div", { class: "actions" }, EP.btn("Comprobar", "primary big", function () { check(false); }), EP.btn("No lo entendí", "", function () { check(true); })));
    setTimeout(function () { say(false); inp.focus(); }, 250);
    return h("div", null, card, zone);
  };

  V.session = function () {
    var S = EP.session;
    if (!S || S.kind !== "practice" || !S.items.length) return EP.go("/");
    var queue = S.items.slice(), total = queue.length, doneN = 0, res = { good: 0, hard: 0, fail: 0 }, failed = [], retries = {}, xp0 = EP.S().stats.xp;
    var stage = h("div", { class: "view stage" });
    EP.mount(stage);
    function next() {
      EP.runCleanups();
      if (!queue.length) return summary();
      var it = queue[0], c = EP.card(it.id);
      if (!c) { queue.shift(); return next(); }
      var mode = R[it.mode] ? it.mode : "flash";
      var node = R[mode](c, function (q) {
        queue.shift();
        if (it.retry) { res.hard += 0; EP.addXP(1); }
        else {
          EP.grade(it.id, q); res[q]++; doneN++;
          if (q === "fail") {
            if (failed.indexOf(it.id) < 0) failed.push(it.id);
            retries[it.id] = (retries[it.id] || 0) + 1;
            if (retries[it.id] <= 1) queue.push({ id: it.id, mode: "flash", retry: true });
          }
        }
        next();
      });
      var label = { flash: "Tarjeta", rev: "Al inglés", listen: "Oído", type: "Escribir", speak: "Hablar", sentence: "Frases" }[mode];
      EP.fill(stage, header(S, doneN + " / " + total), EP.bar(Math.round((100 * doneN) / total), true),
        h("div", { class: "row" }, h("span", { class: "mini" }, label), it.retry ? h("span", { class: "mini" }, "repaso extra") : null), node);
      window.scrollTo(0, 0);
    }
    function summary() {
      var n = res.good + res.hard + res.fail, acc = n ? Math.round((100 * (res.good + res.hard * 0.5)) / n) : 0;
      if (acc >= 70) EP.confetti();
      EP.fill(stage, header(S),
        h("div", { class: "card fc" },
          h("div", { style: { fontSize: "3.2rem" } }, acc >= 80 ? "🏆" : acc >= 50 ? "💪" : "🌱"),
          h("h1", null, acc + "% de acierto"),
          h("p", { class: "muted" }, res.good + " bien · " + res.hard + " casi · " + res.fail + " por repasar"),
          h("span", { class: "badge mint" }, "+" + (EP.S().stats.xp - xp0) + " XP")),
        failed.length ? h("div", { class: "card" }, h("h3", null, "Para reforzar"), failed.map(function (id) {
          var c = EP.card(id); return h("div", { class: "vrow" }, EP.speakBtn(c.en, "violet sm"), h("div", { class: "grow" }, h("b", null, c.en), " → " + c.es, h("div", { class: "small muted" }, c.pe)));
        })) : null,
        h("div", { class: "actions" },
          failed.length ? EP.btn("Practicar las difíciles", "primary", function () { startPractice(EP.shuffle(failed), "type", "Reforzar", S.back); }) : null,
          EP.btn("Inicio", "violet", function () { EP.go("/"); })));
    }
    next();
  };

  /* ---------- Menú de práctica ---------- */
  V.practice = function (scope) {
    scope = scope || "due";
    var due = EP.dueIds(), all = EP.learnedIds();
    var scopeSel = h("select", { class: "txt", "aria-label": "Qué practicar" },
      h("option", { value: "due" }, "Pendientes de hoy (" + due.length + ")"),
      h("option", { value: "all" }, "Todo lo que ya vi (" + all.length + ")"),
      EP.modules.map(function (m) { return m.lessons.map(function (l) {
        var n = EP.learnedIds(m.id, l.id).length;
        return n ? h("option", { value: m.id + ":" + l.id }, m.title + " · " + l.title + " (" + n + ")") : null;
      }); }));
    scopeSel.value = scope;
    if (scopeSel.value !== scope) scopeSel.value = "due";
    var cnt = h("select", { class: "txt", "aria-label": "Cuántas tarjetas" },
      [["10", "10 tarjetas"], ["20", "20 tarjetas"], ["40", "40 tarjetas"], ["999", "Todas"]].map(function (o) { return h("option", { value: o[0], selected: o[0] === "20" }, o[1]); }));
    function ids() {
      var v = scopeSel.value, list = v === "due" ? due : v === "all" ? all : EP.learnedIds(v.split(":")[0], v.split(":")[1]);
      return EP.shuffle(list).slice(0, parseInt(cnt.value, 10));
    }
    function run(mode, title) {
      var list = ids();
      if (!list.length) return EP.toast("No hay palabras en esa selección todavía");
      startPractice(list, mode, title, "/practica");
    }
    var modes = [
      ["mix", "🧠", "Mezcla inteligente", "Elige el tipo de ejercicio según qué tan bien conoces cada palabra.", true],
      ["flash", "🃏", "Tarjetas: inglés → español", "Ves la palabra y recuerdas el significado.", true],
      ["rev", "🔁", "Tarjetas: español → inglés", "Ves el significado y lo dices en voz alta.", true],
      ["listen", "👂", "Oído", "Solo escuchas la palabra. Repite y traduce (día 3 del libro).", EP.tts.supported],
      ["type", "⌨️", "Escribir", "Escribe la palabra en inglés.", true],
      ["speak", "🎤", "Hablar", "Grábate diciendo la palabra y compárate con el modelo.", EP.recorder.supported],
      ["sentence", "💬", "Frases", "Traduce frases cortas con los verbos que ya viste (días 4 a 7 del libro).", true],
      ["dict", "✍️", "Dictado", "Escucha una frase y escríbela. Entrena el oído con frases reales.", EP.tts.supported]
    ];
    var convCard = h("a", { class: "card", href: "#/conversacion", style: { display: "flex", alignItems: "center", gap: "14px", textDecoration: "none", color: "inherit" } },
      h("span", { style: { fontSize: "2.2rem" } }, "🗣️"), h("div", { class: "grow" }, h("h3", { style: { margin: 0 } }, "Conversaciones guiadas"), h("div", { class: "muted small" }, "Diálogos de la vida real: la app dice su parte y tú grabas la tuya.")), h("span", { class: "mini" }, "Abrir"));
    EP.mount(h("div", { class: "view" }, h("h1", null, "🎯 Práctica"), convCard,
      h("div", { class: "card" }, h("div", { class: "setting" }, h("span", null, "¿Qué quieres practicar?"), scopeSel), h("div", { class: "setting", style: { marginBottom: 0 } }, h("span", null, "¿Cuántas?"), cnt)),
      h("div", { class: "grid" }, modes.map(function (m) {
        return h("button", { class: "mod", type: "button", disabled: m[4] ? null : "", style: { textAlign: "left", opacity: m[4] ? 1 : 0.5, cursor: m[4] ? "pointer" : "not-allowed" }, onclick: function () { if (m[4]) run(m[0], m[2]); } },
          h("span", { class: "emo" }, m[1]), h("h3", null, m[2]), h("p", { class: "muted small", style: { margin: 0 } }, m[4] ? m[3] : "No disponible en este navegador"));
      }))));
  };

  /* ---------- Mi voz (días 2 y 3 del libro) ---------- */
  V.voice = function (modId, lid) {
    var lessons = [];
    EP.modules.forEach(function (m) { m.lessons.forEach(function (l) { lessons.push({ m: m, l: l }); }); });
    var cur = lessons.filter(function (x) { return x.m.id === modId && x.l.id === lid; })[0] || lessons[0];
    var sel = h("select", { class: "txt", "aria-label": "Lección" }, lessons.map(function (x) {
      return h("option", { value: x.m.id + "/" + x.l.id, selected: x === cur }, x.m.title + " · " + x.l.title);
    }));
    sel.addEventListener("change", function () { EP.go("/voz/" + sel.value); });
    var listBox = h("div", { class: "card" }, h("p", { class: "muted" }, "Cargando…"));
    var chal = h("div");
    var have = {}, active = null;

    function refresh() {
      var rows = cur.l.cards.map(function (c) {
        var dot = h("span", { class: "dot" + (have[c.id] ? " on" : ""), title: have[c.id] ? "Grabada" : "Sin grabar" });
        var play = EP.btn("▶", "sm", function () {
          EP.rec.get(c.id).then(function (b) { if (b) EP.recorder.play(b); });
        }, { "aria-label": "Escuchar mi grabación", disabled: have[c.id] ? null : "" });
        var rb = EP.btn("⏺ Grabar", "sm rec", function () {
          if (active) return;
          if (!EP.recorder.supported) return EP.toast("Tu navegador no puede grabar audio");
          EP.recorder.start().then(function (r) {
            micUpdate();
            active = r; rb.textContent = "⏹ Detener"; rb.classList.add("live");
            var auto = setTimeout(stop, 4000);
            function stop() {
              clearTimeout(auto);
              if (active !== r) return;
              active = null;
              r.stop().then(function (blob) {
                rb.classList.remove("live"); rb.textContent = "⏺ Grabar";
                return EP.rec.put(c.id, blob);
              }).then(function () { have[c.id] = true; EP.addXP(2); refresh(); micUpdate(); }).catch(function () { EP.toast("No pude guardar la grabación en este navegador"); });
            }
            rb.onclick = stop;
          }).catch(function () { EP.toast("Permite el micrófono para grabar tu voz"); });
        });
        return h("div", { class: "vrow" }, EP.speakBtn(c.en, "violet sm"),
          h("div", { class: "grow" }, h("b", null, c.en), h("div", { class: "small muted" }, c.pe + " · " + c.es)), dot, rb, play);
      });
      var n = cur.l.cards.filter(function (c) { return have[c.id]; }).length;
      EP.fill(listBox, h("div", { class: "row sp" }, h("h3", null, "Graba cada palabra"), h("span", { class: "mini" }, n + "/" + cur.l.cards.length + " grabadas")),
        h("p", { class: "muted small" }, "Paso 1 (día 2 del libro): di cada palabra en voz alta y clara. Al grabar, aprovecha para repasar la asociación en tu cabeza."), rows,
        h("div", { class: "actions" }, EP.btn("🎧 Reto del oído con mi voz", "primary", function () { challenge(); }, { disabled: n ? null : "" })));
    }
    function challenge() {
      var list = EP.shuffle(cur.l.cards.filter(function (c) { return have[c.id]; })), k = 0, good = 0;
      function step() {
        EP.runCleanups();
        if (k >= list.length) {
          EP.confetti();
          chal.replaceChildren(h("div", { class: "card fc" }, h("div", { style: { fontSize: "3rem" } }, "🎧"), h("h2", null, "Reto completado"), h("p", { class: "muted" }, good + " de " + list.length + " bien"),
            EP.btn("Volver", "violet", function () { chal.replaceChildren(); listBox.classList.remove("hidden"); })));
          return;
        }
        var c = list[k], card = h("div", { class: "card fc" }, h("div", { class: "muted small" }, "Escucha tu voz, repite y traduce · " + (k + 1) + "/" + list.length),
          h("div", { style: { fontSize: "3rem" } }, "👂"));
        var act = h("div", { class: "actions" });
        EP.rec.get(c.id).then(function (b) {
          if (b) EP.recorder.play(b).then(function () {
            var ring = EP.ring(5, function () { showBtn(); });
            card.append(h("div", { class: "muted small" }, "Tienes 5 segundos…"), ring);
          });
        });
        function showBtn() {
          act.replaceChildren(EP.btn("Mostrar respuesta", "violet big", function () {
            card.append(h("div", { class: "word" }, c.en), h("div", { class: "es-word" }, c.es), h("div", { class: "ipa" }, c.ipa), h("div", null, h("span", { class: "pe" }, c.pe)), sceneBox(c));
            act.replaceWith(gradeButtons(function (q) { EP.grade(c.id, q); if (q !== "fail") good++; k++; step(); }));
          }));
        }
        act.appendChild(EP.btn("Mostrar ya", "", showBtn));
        chal.replaceChildren(card, act);
      }
      listBox.classList.add("hidden");
      step();
    }

    var micState = h("span", { class: "mini" });
    function micUpdate() {
      micState.textContent = EP.recorder.isOpen() ? "Micrófono activo" : "Micrófono apagado";
      micState.style.background = EP.recorder.isOpen() ? "var(--good)" : "";
      micState.style.color = EP.recorder.isOpen() ? "#fff" : "";
    }
    micUpdate();
    var micBtn = EP.btn("🎙️ Activar micrófono", "mint sm", function () {
      EP.recorder.ensure().then(function () { micUpdate(); EP.toast("Listo: ya puedes grabar todas las palabras sin más permisos"); })
        .catch(function () { EP.toast("El navegador bloqueó el micrófono. Permítelo en el candado de la barra de direcciones."); });
    });
    var micCard = h("div", { class: "card" },
      h("div", { class: "row sp" }, h("b", null, "Micrófono"), micState),
      h("p", { class: "muted small", style: { margin: "6px 0 10px" } }, "Actívalo una vez al entrar: se queda abierto mientras estés en esta pantalla y se apaga solo al salir. Si abres la app desde un archivo del computador, Chrome pide el permiso en cada visita; desde el enlace de GitHub (https) lo recuerda para siempre."),
      micBtn);
    EP.mount(h("div", { class: "view" }, h("h1", null, "🎤 Mi voz"),
      h("p", { class: "muted" }, "Oír tu propia voz te ayuda a reconocer las palabras sin que el acento ajeno sea un freno. Es el ejercicio que el libro pide no saltarse."),
      micCard, h("div", { class: "card" }, sel), listBox, chal));
    EP.rec.keys().then(function (ks) { (ks || []).forEach(function (k) { have[k] = true; }); refresh(); }).catch(function () {
      EP.fill(listBox, h("p", null, "Este navegador no permite guardar grabaciones (¿modo privado?). Prueba en una ventana normal."));
    });
  };
})();
