/* Speak Lab — ayuda, progreso y "Mis palabras" */
(function () {
  var EP = (window.EP = window.EP || {});
  var h = EP.h, V = EP.views;

  /* ---------- Ayuda: cómo funciona ---------- */
  function sec(title, emoji, open, nodes) {
    var d = h("details", { class: "card help" }, h("summary", null, h("span", { class: "hemo" }, emoji), h("b", null, title)), h("div", { class: "hbody" }, nodes));
    if (open) d.open = true;
    return d;
  }
  function ex(txt) { return h("div", { class: "assoc", html: EP.assocHTML(txt) }); }

  V.help = function () {
    var s = EP.S(); s.helpSeen = true; EP.save();
    var play = h("div", { class: "card flat", style: { textAlign: "center" } },
      h("div", { class: "word" }, "take"), EP.speakBtn("take"),
      h("div", null, h("span", { class: "pe" }, "teik")),
      ex("Con un *taco* en la mano, _take_ (teik) significa *tomar*."),
      h("div", { class: "muted small" }, "Esto es una asociación completa: la palabra, cómo suena, y una imagen absurda que une sonido y significado."));

    EP.mount(h("div", { class: "view" }, EP.back("/", "Inicio"), h("h1", null, "📖 Cómo funciona esta app"),
      h("p", { class: "muted" }, "Todo lo que necesitas saber, en bloques cortos. Puedes volver cuando quieras desde el botón 'Empieza aquí' del inicio."),

      sec("La idea en 30 segundos", "⚡", true, [
        h("p", null, "Esta app está basada en el método del libro 'Aprende inglés en 7 días' de Ramón Campayo. La memoria humana no retiene bien datos sueltos ('take = tomar'), pero retiene muy bien imágenes absurdas y emocionantes."),
        h("p", null, "Por eso, en vez de repetir una palabra cien veces, la conectas con algo que ya conoces y la repasas justo antes de olvidarla. Así aprendes más rápido y se queda más tiempo."),
        h("ol", null, h("li", null, "Ves la palabra y la escuchas."), h("li", null, "Imaginas una escena que la une con su significado."), h("li", null, "La repasas en el momento justo (repaso espaciado)."), h("li", null, "Hablas desde el primer día; la gramática viene al final."))]),

      sec("¿Qué es una asociación y para qué sirve?", "🧠", false, [
        h("p", null, "Una asociación es una mini historia absurda que une dos cosas: cómo SUENA la palabra inglesa y lo que SIGNIFICA en español. El cerebro recuerda lo raro, lo visual y lo exagerado mucho mejor que una traducción seca."),
        play,
        h("p", null, "Cómo leerla en la app:"),
        h("ul", null, h("li", { html: EP.assocHTML("*Negrita rosada* = la palabra en español que quieres aprender.") }), h("li", { html: EP.assocHTML("_Subrayado_ = la palabra española que SUENA parecido a la inglesa.") }), h("li", null, "Los emojis refuerzan la imagen: míralos como una mini escena.")),
        h("p", null, "Truco: no la leas, véla. Cuanto más ridícula e intensa sea la imagen, mejor se graba. Y si la tuya es mejor que la mía, usa la tuya (puedes crear tus propias tarjetas en 'Mis palabras')."),
        h("p", { class: "muted small" }, "Verbos comunes tienen siempre el mismo ancla: get = gatito, take = taco, go = guau (perro). Así se refuerzan entre sí.")]),

      sec("Cómo es una lección", "🎒", false, [
        h("p", null, "Cada palabra nueva pasa por 4 pasos cortos:"),
        h("ol", null, h("li", null, h("b", null, "Escucha: "), "oyes la voz en inglés americano."), h("li", null, h("b", null, "Pronuncia: "), "ves la pronunciación con letras españolas (ajustada al español de Perú) y el IPA."), h("li", null, h("b", null, "Asocia: "), "lees la asociación e imaginas la escena."), h("li", null, h("b", null, "Prueba: "), "un mini quiz fija lo aprendido.")),
        h("p", null, "Las palabras se aprenden en grupos de 5 a 10 para no saturarte. Una lección se completa cuando ya viste todas sus palabras.")]),

      sec("Repaso espaciado (por qué vuelven las palabras)", "🔁", false, [
        h("p", null, "Olvidamos de forma predecible. Si repasas una palabra justo antes de olvidarla, el recuerdo se fortalece y el próximo intervalo es más largo. La app usa 7 cajas:"),
        h("div", { class: "boxes" }, [1, 2, 3, 4, 5, 6, 7].map(function (n, i) { return h("div", { class: "bx" }, h("b", null, "Caja " + n), h("span", null, ["hoy", "1 día", "2 días", "4 días", "7 días", "14 días", "30 días"][i])); })),
        h("ul", null, h("li", null, h("b", null, "Bien: "), "pasa a la siguiente caja (tarda más en volver)."), h("li", null, h("b", null, "Difícil: "), "se queda en su caja y vuelve antes."), h("li", null, h("b", null, "Fallé: "), "vuelve a la caja 1 y se repasa hoy.")),
        h("p", null, "Tu única tarea diaria: abrir la app y hacer los repasos pendientes. 10 minutos al día valen más que 2 horas el domingo.")]),

      sec("Qué hace cada sección", "🧭", false, [
        h("ul", null,
          h("li", null, h("b", null, "Estudiar hoy: "), "la forma más simple de usar la app. Un plan de 4 pasos (repasos, 5 palabras nuevas, dictado y una conversación) que te lleva de uno en uno."),
          h("li", null, h("b", null, "Inicio: "), "tu meta del día, los repasos pendientes y por dónde seguir."),
          h("li", null, h("b", null, "Conversaciones guiadas: "), "en Práctica. Diálogos reales donde la app dice su parte y tú grabas la tuya."),
          h("li", null, h("b", null, "Asociación que no te sirve: "), "debajo de cada asociación puedes escribir la tuya o marcarla para después (las verás en Mis palabras)."),
          h("li", null, h("b", null, "Módulos: "), "el mapa del curso, en el orden del libro (vocabulario, pronunciación, gramática al final)."),
          h("li", null, h("b", null, "Práctica: "), "ejercicios libres: tarjetas, escuchar, escribir, hablar y completar frases."),
          h("li", null, h("b", null, "Mi voz: "), "grabas cada palabra, te escuchas y comparas con la voz nativa."),
          h("li", null, h("b", null, "Ajustes: "), "velocidad de voz, meta diaria, tema y copia de seguridad."))]),

      sec("Pronunciación para Perú", "🎧", false, [
        h("p", null, "El libro escribe la pronunciación para España. Aquí está ajustada al español de Perú: por ejemplo, la 'z' española no existe en tu acento, así que el sonido inglés 'th' se marca aparte con 'th' y 'dh'."),
        h("p", null, "La línea con el sombrero amarillo es la pronunciación con letras españolas. El IPA (entre barras) es el alfabeto fonético internacional: sirve para buscar la pronunciación en cualquier diccionario."),
        EP.btn("Abrir la guía de pronunciación", "mint", function () { EP.go("/guia"); })]),

      sec("Mi voz y el micrófono", "🎤", false, [
        h("p", null, "En 'Mi voz' pulsas Activar micrófono una sola vez y el navegador te pide permiso. Después grabas todas las palabras sin más avisos; el micrófono se apaga solo al salir de la pantalla."),
        h("p", null, "Si abres la app desde un archivo guardado en el computador, Chrome vuelve a pedir permiso cada vez. Desde el enlace de GitHub Pages (https) lo recuerda para siempre."),
        h("p", null, "En los ejercicios de hablar te grabas, escuchas el modelo y tu voz, y te evalúas tú. Si instalas el reconocimiento en el dispositivo (Ajustes, Diagnóstico de voz), aparece además un botón para que Chrome compruebe lo que dijiste.")]),

      sec("Rachas, puntos y 'casi dominadas'", "🔥", false, [
        h("ul", null,
          h("li", null, h("b", null, "Racha: "), "días seguidos en los que hiciste al menos una actividad. Si fallas un día, vuelve a 1."),
          h("li", null, h("b", null, "Puntos (XP): "), "se ganan por estudiar: aprender una palabra, repasar bien, acertar el quiz."),
          h("li", null, h("b", null, "Casi dominadas: "), "palabras que ya llegaron a la caja 4 o más: las recuerdas con 4 días o más de descanso."),
          h("li", null, h("b", null, "Meta de hoy: "), "es una guía, no un límite. Puedes cambiarla en Ajustes.")),
        EP.btn("Ver mi progreso", "", function () { EP.go("/progreso"); })]),

      sec("Orden recomendado", "🗺️", false, [
        h("ol", null,
          h("li", null, "Módulo 0: lee el método y la guía de pronunciación (30 minutos)."),
          h("li", null, "Módulo 1 (verbos): es la base. Una lección al día."),
          h("li", null, "Módulos de sustantivos, adjetivos, saludos, pronombres y números."),
          h("li", null, "To be, to have y can: los tres verbos que sí se conjugan."),
          h("li", null, "Frases y gramática: ya con vocabulario, todo se vuelve fácil."),
          h("li", null, "Más allá del libro y tus propias palabras.")),
        h("p", { class: "muted" }, "Mientras avanzas, haz siempre los repasos pendientes del día antes de aprender cosas nuevas.")]),

      sec("Glosario rápido", "📚", false, [
        h("dl", { class: "gloss" },
          h("dt", null, "IPA"), h("dd", null, "Alfabeto fonético internacional. Entre barras: /teɪk/."),
          h("dt", null, "Pronunciación Perú"), h("dd", null, "Cómo se lee con letras españolas, ajustado a tu acento. Ej.: teik."),
          h("dt", null, "Asociación"), h("dd", null, "Imagen mental que une el sonido inglés con el significado en español."),
          h("dt", null, "Repaso espaciado"), h("dd", null, "Repasar cada palabra con intervalos cada vez más largos."),
          h("dt", null, "Caja"), h("dd", null, "Nivel de memoria de una palabra (1 = nueva, 7 = muy bien sabida)."),
          h("dt", null, "Falso amigo"), h("dd", null, "Palabra inglesa parecida a una española pero con otro significado."))])));
  };

  /* ---------- Progreso ---------- */
  V.progress = function () {
    var s = EP.S(), cards = s.cards, ids = Object.keys(cards).filter(function (k) { return EP.card(k); });
    var total = EP.allCards().length;

    var days = [], max = 1;
    for (var i = 6; i >= 0; i--) {
      var d = EP.addDays(-i), xp = (s.stats.log && s.stats.log[d]) || 0;
      days.push({ d: d, xp: xp }); if (xp > max) max = xp;
    }
    var names = ["D", "L", "M", "X", "J", "V", "S"];
    var week = h("div", { class: "wk" }, days.map(function (x) {
      var dt = new Date(x.d + "T12:00:00");
      return h("div", { class: "wcol" }, h("span", { class: "wv" }, x.xp || ""), h("div", { class: "wb" }, h("i", { style: { height: Math.max(x.xp ? 6 : 0, Math.round((100 * x.xp) / max)) + "%" } })), h("span", { class: "wl" }, names[dt.getDay()]));
    }));
    var weekXP = days.reduce(function (a, x) { return a + x.xp; }, 0);

    var boxes = [0, 0, 0, 0, 0, 0, 0];
    ids.forEach(function (k) { boxes[Math.min(6, Math.max(0, cards[k].box - 1))]++; });
    var bmax = Math.max.apply(null, boxes.concat([1]));
    var boxView = h("div", { class: "bxbars" }, boxes.map(function (n, i) {
      return h("div", { class: "bxr" }, h("span", { class: "bl" }, "Caja " + (i + 1)), h("div", { class: "progress thin grow" }, h("i", { style: { width: Math.round((100 * n) / bmax) + "%" } })), h("b", null, n));
    }));

    var mods = EP.modules.map(function (m) {
      var p = EP.moduleProgress(m.id);
      return h("a", { class: "lesson", href: "#/m/" + m.id, style: { textDecoration: "none" } },
        h("div", { class: "le", style: { background: m.color } }, m.emoji),
        h("div", { class: "grow" }, h("h3", { style: { margin: 0 } }, m.title), EP.bar(p.pct, true)),
        h("span", { class: "mini" }, p.pct + "%"));
    });

    var hard = ids.map(function (k) { return { id: k, l: cards[k].lapses || 0, b: cards[k].box }; })
      .filter(function (x) { return x.l > 0; }).sort(function (a, b) { return b.l - a.l || a.b - b.b; }).slice(0, 8);
    var hardView = hard.length ? hard.map(function (x) {
      var c = EP.card(x.id);
      return h("div", { class: "vrow" }, EP.speakBtn(c.en, "violet sm"), h("div", { class: "grow" }, h("b", null, c.en), " → " + c.es), h("span", { class: "mini" }, x.l + (x.l === 1 ? " fallo" : " fallos")));
    }) : h("p", { class: "muted" }, "Aún no tienes palabras difíciles. Aparecerán aquí las que más fallas para que las trabajes con atención.");

    var due = EP.dueIds().length;
    var weekDue = ids.filter(function (k) { return cards[k].due <= EP.addDays(7); }).length;
    var tiles = h("div", { class: "stats" },
      h("div", { class: "stat" }, h("b", null, "🔥 " + EP.streakNow()), h("span", null, "racha actual")),
      h("div", { class: "stat" }, h("b", null, "🏆 " + (s.stats.best || 0)), h("span", null, "mejor racha")),
      h("div", { class: "stat" }, h("b", null, "⭐ " + EP.mastered()), h("span", null, "casi dominadas")));
    var tiles2 = h("div", { class: "stats" },
      h("div", { class: "stat" }, h("b", null, ids.length + "/" + total), h("span", null, "palabras vistas")),
      h("div", { class: "stat" }, h("b", null, (s.stats.total || 0)), h("span", null, "repasos hechos")),
      h("div", { class: "stat" }, h("b", null, due + " hoy"), h("span", null, weekDue + " esta semana")));

    EP.mount(h("div", { class: "view" }, EP.back("/", "Inicio"), h("h1", null, "📈 Mi progreso"),
      tiles, tiles2,
      h("div", { class: "card" }, h("div", { class: "row sp" }, h("h3", { style: { margin: 0 } }, "Últimos 7 días"), h("span", { class: "muted small" }, weekXP + " XP")), week),
      h("div", { class: "card" }, h("h3", null, "Qué tan firmes están tus palabras"), h("p", { class: "muted small" }, "Caja 1 = recién vista; caja 7 = casi permanente."), boxView),
      h("h2", null, "Por módulo"), mods,
      h("div", { class: "card" }, h("h3", null, "Palabras que más te cuestan"), hardView,
        hard.length ? EP.btn("Practicar estas palabras", "mint", function () {
          V.startPractice(hard.map(function (x) { return x.id; }), "mix", "Palabras difíciles", "/progreso");
        }) : null)));
  };

  /* ---------- Mis palabras ---------- */
  V.myWords = function () {
    var s = EP.S(), list = s.custom || [];
    var f = {};
    function field(key, label, ph, area) {
      var el = h(area ? "textarea" : "input", { class: "txt", placeholder: ph, "aria-label": label, rows: area ? "2" : null, maxlength: "200" });
      f[key] = el; return h("label", { class: "fld" }, h("span", null, label), el);
    }
    var form = h("div", { class: "card" }, h("h3", null, "Agregar una palabra"),
      field("en", "Inglés", "ej.: bargain"), field("es", "Español", "ej.: ganga"),
      field("pe", "Pronunciación con letras españolas (opcional)", "ej.: bá:rguen"),
      field("assoc", "Tu asociación (opcional)", "Usa *negrita* para el significado y _subrayado_ para el sonido", true),
      field("exEn", "Ejemplo en inglés (opcional)", "ej.: This is a bargain."),
      field("exEs", "Ejemplo en español (opcional)", "ej.: Esto es una ganga."),
      EP.btn("Guardar palabra", "primary big", function () {
        var en = f.en.value.trim(), es = f.es.value.trim();
        if (!en || !es) return EP.toast("Falta el inglés o el español");
        EP.addCustom({ en: en, es: es, pe: f.pe.value.trim(), assoc: f.assoc.value.trim(), exEn: f.exEn.value.trim() || en, exEs: f.exEs.value.trim() || es, em: "✏️" });
        EP.toast("Palabra guardada"); V.myWords();
      }));
    var rows = list.length ? list.map(function (w) {
      return h("div", { class: "vrow" }, EP.speakBtn(w.en, "violet sm"), h("div", { class: "grow" }, h("b", null, w.en), " → " + w.es, w.pe ? h("div", { class: "small muted" }, w.pe) : null),
        EP.btn("✕", "bad sm round", function () { if (confirm("¿Borrar \"" + w.en + "\"?")) { EP.removeCustom(w.id); V.myWords(); } }));
    }) : h("p", { class: "muted" }, "Todavía no agregaste ninguna. Cuando agregues palabras, aparecerá el módulo 'Mis palabras' para aprenderlas como cualquier otra lección.");
    var flagged = Object.keys(s.assocFlag || {}).map(EP.card).filter(Boolean);
    var owns = Object.keys(s.assocOver || {}).map(EP.card).filter(Boolean);
    function assocRow(c, isFlag) {
      var ta = h("textarea", { class: "txt", rows: "2", maxlength: "240", "aria-label": "Asociación para " + c.en }); ta.value = c.assoc || "";
      return h("div", { class: "card flat", style: { marginBottom: "8px" } },
        h("div", { class: "row sp" }, h("div", null, h("b", null, c.en), " → " + c.es), EP.speakBtn(c.en, "violet sm")),
        h("div", { class: "assoc small", html: EP.assocHTML(c.assoc), style: { margin: "6px 0" } }), ta,
        h("div", { class: "row", style: { marginTop: "6px", flexWrap: "wrap" } },
          EP.btn("Guardar", "mint sm", function () { EP.setAssoc(c.id, ta.value); EP.toast("Guardada"); V.myWords(); }),
          isFlag ? EP.btn("Quitar marca", "sm", function () { EP.flagAssoc(c.id, false); V.myWords(); }) : EP.btn("Volver a la original", "sm", function () { EP.setAssoc(c.id, ""); V.myWords(); })));
    }
    var assocCard = flagged.length || owns.length ? h("div", { class: "card" }, h("h3", null, "Asociaciones para mejorar (" + flagged.length + ")"),
      flagged.length ? flagged.map(function (c) { return assocRow(c, true); }) : h("p", { class: "muted small" }, "No tienes asociaciones marcadas."),
      owns.length ? h("h3", null, "Asociaciones tuyas (" + owns.length + ")") : null, owns.map(function (c) { return assocRow(c, false); })) : null;
    EP.mount(h("div", { class: "view" }, EP.back("/modulos", "Módulos"), h("h1", null, "✏️ Mis palabras"), assocCard,
      h("p", { class: "muted" }, "Crea tus propias tarjetas: palabras de tu trabajo, de una serie o de un correo. Entran al mismo sistema de repaso que el resto."),
      form, h("div", { class: "card" }, h("h3", null, "Tus palabras (" + list.length + ")"), rows,
        list.length ? EP.btn("Ir al módulo", "mint", function () { EP.go("/m/mc"); }) : null)));
  };

  /* ---------- Diagnóstico de voz ---------- */
  V.diagnose = function () {
    var env = EP.env();
    var rows = h("div", { class: "card" }, h("h3", null, "Tu entorno"));
    var localRow = h("div", { class: "vrow" }, h("span", null, "ℹ️"), h("div", { class: "grow" }, h("b", null, "Reconocimiento en el dispositivo (sin internet)"), h("div", { class: "small muted" }, "Comprobando…")));
    function paintLocal(st) {
      var d = localRow.querySelector(".small"), ic = localRow.firstChild;
      var old = localRow.querySelector("button"); if (old) old.remove();
      if (st === "available") { ic.textContent = "✅"; d.textContent = "Instalado: la app lo usa primero y no depende de ningún servicio externo."; }
      else if (st === "downloadable" || st === "downloading") {
        ic.textContent = "ℹ️"; d.textContent = st === "downloading" ? "Descargando el modelo de voz…" : "Disponible para instalar (descarga única). Evita el error de red.";
        localRow.append(EP.btn("Instalar", "mint sm", function () {
          d.textContent = "Descargando… puede tardar un minuto."; EP.stt.installLocal().then(function () { return EP.stt.localStatus(); }).then(paintLocal).catch(function () { d.textContent = "No se pudo instalar en este navegador."; });
        }));
      } else { ic.textContent = "ℹ️"; d.textContent = "Este navegador no ofrece reconocimiento en el dispositivo (Chrome reciente en PC sí)."; }
    }
    EP.stt.localStatus().then(paintLocal);
    var braveRow = h("div", { class: "vrow" });
    function row(label, val, ok) {
      return h("div", { class: "vrow" }, h("span", null, ok === true ? "✅" : ok === false ? "❌" : "ℹ️"), h("div", { class: "grow" }, h("b", null, label), h("div", { class: "small muted" }, val)));
    }
    rows.append(
      row("Navegador", env.browser, /Chrome|Edge/.test(env.browser)),
      row("Dirección de la app", env.protocol === "file:" ? "Archivo local (file://). Chrome vuelve a pedir el micrófono en cada visita." : env.protocol + " (" + (env.secure ? "segura" : "no segura") + ")", env.secure),
      row("Conexión a internet", env.online ? "El navegador indica que estás en línea." : "El navegador indica que estás sin conexión.", env.online),
      row("Reconocimiento de voz disponible", env.sr ? "Sí, el navegador lo ofrece (pero depende de un servicio en internet)." : "No, este navegador no lo ofrece.", env.sr),
      row("Voz en inglés (síntesis)", env.tts ? "Disponible." : "No disponible.", env.tts),
      localRow,
      braveRow);
    EP.isBrave().then(function (isB) {
      if (isB) braveRow.append(h("span", null, "❌"), h("div", { class: "grow" }, h("b", null, "Brave detectado"), h("div", { class: "small muted" }, "Brave bloquea el servicio de reconocimiento de voz de Google: siempre da error de red. Usa Chrome o Edge para esta función.")));
      else braveRow.remove();
    });

    /* Paso 1: medidor de micrófono */
    var lvl = h("div", { class: "progress" }, h("i", { style: { width: "0%" } }));
    var micOut = h("div", { class: "muted", style: { marginTop: "8px" } }, "Pulsa el botón y habla o aplaude durante 5 segundos.");
    var devSel = h("select", { class: "txt", "aria-label": "Micrófono a usar" }, h("option", { value: "" }, "Predeterminado del sistema"));
    var devNote = h("div", { class: "muted small", style: { marginTop: "6px" } });
    function loadDevices() {
      EP.recorder.ensure().then(function () {
        return EP.recorder.devices();
      }).then(function (list) {
        EP.fill(devSel, h("option", { value: "" }, "Predeterminado del sistema"), list.filter(function (d) { return d.deviceId !== "default" && d.deviceId !== "communications"; }).map(function (d, i) {
          return h("option", { value: d.deviceId, selected: d.deviceId === EP.S().settings.micId }, d.label || ("Micrófono " + (i + 1)));
        }));
        devNote.textContent = list.length + " micrófono(s) encontrado(s). Prueba cada uno con el medidor hasta ver que la barra se mueve.";
      }).catch(function () { devNote.textContent = "No pude listar los micrófonos: permite el acceso en el candado de la barra."; });
    }
    devSel.addEventListener("change", function () { EP.S().settings.micId = devSel.value; EP.save(); EP.recorder.release(); devNote.textContent = "Guardado. Pulsa 'Probar micrófono' para comprobarlo."; });
    var micBtn = EP.btn("🎙️ Probar micrófono", "mint", function () {
      micBtn.disabled = true; micOut.textContent = "Escuchando… habla ahora.";
      EP.mic.meter(function (l) { lvl.firstChild.style.width = Math.min(100, Math.round(l * 220)) + "%"; }).then(function (m) {
        setTimeout(function () {
          var pk = m.peak(); m.stop(); lvl.firstChild.style.width = "0%"; micBtn.disabled = false;
          micOut.textContent = pk > 0.05 ? "Funciona. Dispositivo: " + m.label + "." : "Se abrió el micrófono (" + m.label + ") pero casi no entra sonido. Revisa que sea el correcto y que no esté silenciado.";
          micOut.className = "verdict " + (pk > 0.05 ? "good" : "warn");
        }, 5000);
      }).catch(function (e) {
        micBtn.disabled = false; micOut.className = "verdict bad";
        micOut.textContent = e && e.name === "NotFoundError" ? "No hay ningún micrófono conectado." : "El navegador no dio acceso al micrófono. Permítelo en el candado de la barra de direcciones.";
      });
    });

    /* Paso 2: reconocimiento */
    var srOut = h("div", { class: "muted", style: { marginTop: "8px" } }, "Pulsa y di en inglés: hello.");
    var srBtn = EP.btn("🗣️ Probar reconocimiento", "violet", function () {
      srBtn.disabled = true; srOut.className = "muted"; srOut.textContent = "Escuchando… di: hello";
      EP.stt.listen(6000).then(function (r) {
        srBtn.disabled = false;
        if (!r.alts.length) { srOut.className = "verdict warn"; srOut.textContent = r.audio ? "El servicio respondió pero no entendió nada. " + (r.heard ? "Detectó voz, prueba hablar más claro." : "No detectó voz: sube el volumen del micrófono.") : "No llegó audio al reconocedor. Revisa el micrófono seleccionado."; }
        else { srOut.className = "verdict good"; srOut.textContent = "Funciona. Entendió: «" + r.alts[0].t + "»."; }
      }).catch(function (e) {
        srBtn.disabled = false; srOut.className = "verdict bad";
        srOut.textContent = "Error: " + e.error + (e.audio ? " (el micrófono sí abrió)" : " (el micrófono no llegó a abrir)") + ". " + EP.stt.errorText(e.error);
      });
    });

    /* Paso 3: grabar y escuchar (sin servicio) */
    var recBox = recorderBox();
    function recorderBox() {
      var out = h("div", { class: "muted", style: { marginTop: "8px" } }, "Graba 3 segundos y escúchate. No usa internet.");
      var play = h("div");
      var b = EP.btn("⏺ Grabar y escuchar", "sun", function () {
        b.disabled = true; out.textContent = "Grabando 3 segundos…";
        EP.recorder.start().then(function (r) { setTimeout(function () { r.stop().then(function (bl) { b.disabled = false; out.textContent = "Reproduciendo tu grabación…"; EP.recorder.play(bl).then(function () { out.textContent = "Si te oíste bien, la grabación funciona."; }); }); }, 3000); })
          .catch(function () { b.disabled = false; out.className = "verdict bad"; out.textContent = "No se pudo abrir el micrófono."; });
      });
      return h("div", null, b, out, play);
    }

    var tips = h("div", { class: "card" }, h("h3", null, "Si el reconocimiento da error de red"),
      h("p", { class: "muted" }, "Ese error no significa que tu internet falle: el navegador no logra hablar con el servicio de voz de Google (o Microsoft). Causas frecuentes, de la más a la menos común:"),
      h("ol", null,
        h("li", null, h("b", null, "Navegador: "), "funciona en Chrome y Edge. En Brave, Firefox u Opera no sirve."),
        h("li", null, h("b", null, "VPN, antivirus o firewall: "), "desactívalos un momento y prueba. Algunos bloquean los servidores de voz."),
        h("li", null, h("b", null, "Extensiones: "), "prueba en una ventana de incógnito (Ctrl+Shift+N) o con las extensiones desactivadas."),
        h("li", null, h("b", null, "Edge en Windows: "), "activa Configuración de Windows, Privacidad, Voz, 'Reconocimiento de voz en línea'."),
        h("li", null, h("b", null, "Micrófono equivocado: "), "la grabación usa el que elijas arriba, pero el reconocimiento de voz usa el que Chrome tenga seleccionado: candado de la barra, Configuración del sitio, Micrófono (o chrome://settings/content/microphone), y en Windows, Sonido, Entrada. Con varios dispositivos (cámara, auriculares, virtual) elige el real."),
        h("li", null, h("b", null, "Volumen de entrada en Windows: "), "Sonido, Entrada, tu micrófono, Propiedades: el volumen debe estar alto y no silenciado. Que otra app lo capte no garantiza que Chrome use el mismo."),
        h("li", null, h("b", null, "Otra app usando el micrófono: "), "cierra Zoom, Meet, Teams u otra pestaña que lo tenga abierto."),
        h("li", null, h("b", null, "Archivo local: "), "abre la app desde el enlace de GitHub Pages (https) en vez del archivo .html; el permiso se recuerda y es más estable."),
        h("li", null, h("b", null, "Chrome desactualizado: "), "actualízalo desde Configuración, Acerca de Chrome.")),
      h("p", { class: "muted" }, "Mientras no se arregle, la app funciona igual: en los ejercicios de hablar aparece el modo 'grabar y compararte', que no necesita servicio externo y es el que más ayuda a afinar el oído."));

    EP.mount(h("div", { class: "view" }, EP.back("/ajustes", "Ajustes"), h("h1", null, "🩺 Diagnóstico de voz"),
      h("p", { class: "muted" }, "Prueba cada parte por separado para saber exactamente qué falla: el micrófono, el reconocimiento o la grabación."),
      rows,
      h("div", { class: "card" }, h("h3", null, "1. ¿Entra sonido por el micrófono?"),
        h("div", { class: "muted small", style: { marginBottom: "6px" } }, "Micrófono que usará la app para grabarte:"), devSel, devNote,
        h("div", { class: "row", style: { margin: "8px 0" } }, EP.btn("Buscar micrófonos", "sm", loadDevices)), lvl, micOut, h("div", { class: "row", style: { marginTop: "10px" } }, micBtn)),
      h("div", { class: "card" }, h("h3", null, "2. ¿Funciona el reconocimiento de voz?"), srOut, h("div", { class: "row", style: { marginTop: "10px" } }, srBtn)),
      h("div", { class: "card" }, h("h3", null, "3. ¿Funciona la grabación?"), recBox),
      tips));
  };

  /* ---------- Estudiar hoy: plan guiado ---------- */
  function dayDialog() {
    var n = Math.floor(new Date(EP.today() + "T12:00:00").getTime() / 864e5);
    return EP.dialogs[n % EP.dialogs.length];
  }
  function dictIds() {
    var l = EP.learnedIds().filter(function (id) { var c = EP.card(id); return c && c.exEn && c.exEn.split(" ").length >= 3; });
    return EP.shuffle(l).slice(0, 3);
  }
  V.today = function () {
    var s = EP.S(), d = s.daily, due = EP.dueIds().length, nNew = 5;
    var newIds = EP.nextNew(nNew), dlg = dayDialog(), dIds = dictIds();
    var steps = [
      { done: due === 0, title: "Repasos pendientes", emoji: "🔁", info: due ? due + " palabras esperan repaso. Siempre primero: es lo que fija la memoria." : "Al día: no tienes repasos pendientes.",
        go: due ? function () { V.startReview("/hoy"); } : null, label: "Repasar" },
      { done: (d.newDone || 0) >= nNew, title: "5 palabras nuevas", emoji: "🌱", info: (d.newDone || 0) >= nNew ? "Hecho: aprendiste " + d.newDone + " hoy." : "Llevas " + (d.newDone || 0) + " de " + nNew + ".",
        go: newIds.length ? function () { V.startLearn(EP.nextNew(Math.max(1, nNew - (d.newDone || 0))), "Palabras nuevas", "/hoy"); } : null, label: "Aprender" },
      { done: (d.dict || 0) >= 3, title: "Dictado de 3 frases", emoji: "✍️", info: dIds.length ? "Escucha y escribe. Llevas " + Math.min(3, d.dict || 0) + " de 3." : "Se activa cuando aprendas palabras con frases de ejemplo.",
        go: dIds.length && EP.tts.supported ? function () { V.startPractice(dIds, "dict", "Dictado", "/hoy"); } : null, label: "Dictado" },
      { done: d.conv === dlg.id, title: "Conversación: " + dlg.title, emoji: dlg.emoji, info: d.conv === dlg.id ? "Completada." : dlg.desc,
        go: function () { EP.go("/conversacion/" + dlg.id + "?hoy"); }, label: "Conversar" }
    ];
    var doneN = steps.filter(function (x) { return x.done; }).length;
    EP.mount(h("div", { class: "view" }, EP.back("/", "Inicio"), h("h1", null, "▶ Estudiar hoy"),
      h("p", { class: "muted" }, "Tu sesión del día en 4 pasos, unos 15 minutos. Hazlos en orden."),
      h("div", { class: "card" }, h("div", { class: "row sp" }, h("b", null, doneN + " de 4 pasos"), h("span", { class: "mini" }, doneN === 4 ? "¡Día completo!" : "En marcha")), EP.bar(Math.round(doneN * 25))),
      steps.map(function (x, i) {
        return h("div", { class: "lesson" + (x.done ? " done" : "") },
          h("div", { class: "le" }, x.done ? "✅" : x.emoji),
          h("div", { class: "grow" }, h("h3", { style: { margin: 0 } }, (i + 1) + ". " + x.title), h("div", { class: "muted small" }, x.info)),
          x.go && !x.done ? EP.btn(x.label, i === steps.findIndex(function (y) { return !y.done; }) ? "sun sm" : "sm", x.go) : x.done && x.go ? EP.btn("Otra vez", "sm", x.go) : null);
      }),
      doneN === 4 ? h("div", { class: "verdict good", style: { marginTop: "12px" } }, "Terminaste el día. Vuelve mañana para mantener la racha.") : null));
  };

  /* ---------- Conversaciones guiadas ---------- */
  V.dialogs = function () {
    var s = EP.S();
    EP.mount(h("div", { class: "view" }, EP.back("/practica", "Práctica"), h("h1", null, "🗣️ Conversaciones guiadas"),
      h("p", { class: "muted" }, "La app dice su parte en voz alta. En tu turno ves qué decir en español: intenta decirlo en inglés, graba tu voz y compara."),
      EP.dialogs.map(function (d) {
        var done = (s.dialogs || {})[d.id];
        return h("a", { class: "lesson" + (done ? " done" : ""), href: "#/conversacion/" + d.id, style: { textDecoration: "none" } },
          h("div", { class: "le" }, d.emoji), h("div", { class: "grow" }, h("h3", { style: { margin: 0 } }, d.title), h("div", { class: "muted small" }, d.desc)),
          h("span", { class: "mini" }, done ? "Hecha" : d.lines.length + " frases"));
      })));
  };
  V.dialog = function (raw) {
    var id = String(raw).split("?")[0], fromToday = String(location.hash).indexOf("?hoy") > 0;
    var d = EP.dialogs.filter(function (x) { return x.id === id; })[0];
    if (!d) return EP.go("/conversacion");
    var back = fromToday ? "/hoy" : "/conversacion";
    var list = h("div", { class: "chat" }), i = 0;
    var bar = h("div", { class: "progress thin" }, h("i", { style: { width: "0%" } }));
    function bubble(line, mine) {
      return h("div", { class: "bub " + (mine ? "me" : "them") },
        h("div", { class: "row", style: { gap: "8px", alignItems: "flex-start" } },
          EP.speakBtn(line[1], (mine ? "mint" : "violet") + " sm"),
          h("div", null, h("b", null, line[1]), h("div", { class: "small muted" }, line[2]))));
    }
    function step() {
      bar.firstChild.style.width = Math.round((100 * i) / d.lines.length) + "%";
      if (i >= d.lines.length) return end();
      var line = d.lines[i];
      if (line[0] === "A") {
        list.append(bubble(line, false));
        EP.tts.speak(line[1]).then(function () { i++; setTimeout(step, 400); });
        scroll();
      } else {
        var reveal = h("div");
        var turn = h("div", { class: "bub me turn" },
          h("div", { class: "muted small" }, "Tu turno. Dilo en inglés:"),
          h("div", { style: { fontWeight: 900, fontSize: "1.1rem", margin: "4px 0" } }, line[2]),
          reveal,
          h("div", { class: "row", style: { flexWrap: "wrap", marginTop: "6px" } },
            EP.btn("Ver la frase en inglés", "sm", function (e) { e.target.remove(); EP.fill(reveal, h("div", null, h("b", null, line[1]), " ", EP.speakBtn(line[1], "violet sm"))); })),
          V.recordCompare(line[1]),
          h("div", { class: "actions" }, EP.btn("Siguiente ➜", "primary", function () {
            turn.replaceWith(bubble(line, true)); i++; step();
          })));
        list.append(turn); scroll();
      }
    }
    function scroll() { setTimeout(function () { var el = list.lastChild; if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "end" }); }, 60); }
    function end() {
      var s = EP.S(); s.dialogs = s.dialogs || {};
      var first = !s.dialogs[d.id]; s.dialogs[d.id] = EP.today(); s.daily.conv = d.id; EP.addXP(first ? 15 : 5); EP.save();
      list.append(h("div", { class: "verdict good" }, "¡Conversación completa! +" + (first ? 15 : 5) + " XP"),
        h("div", { class: "actions" }, EP.btn("Repetir", "", function () { V.dialog(id); }), EP.btn("Terminar", "primary", function () { EP.go(back); })));
      EP.confetti && EP.confetti(); scroll();
    }
    EP.onLeave(function () { EP.tts.stop(); });
    EP.mount(h("div", { class: "view stage" },
      h("div", { class: "row sp" }, h("a", { class: "btn sm", href: "#" + back }, "✕ Salir"), h("b", null, d.emoji + " " + d.title), h("span")),
      bar, list));
    step();
  };

  /* ---------- Recordatorio diario (calendario) ---------- */
  EP.reminderICS = function (hhmm) {
    var p = (hhmm || "20:00").split(":"), t = new Date(); t.setDate(t.getDate() + 1);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    var day = t.getFullYear() + z(t.getMonth() + 1) + z(t.getDate());
    var url = /^https?:/.test(location.protocol) ? location.href.split("#")[0] : "";
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Speak Lab//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:speaklab-daily-" + Date.now() + "@speaklab", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART:" + day + "T" + z(+p[0]) + z(+p[1]) + "00", "DURATION:PT15M", "RRULE:FREQ=DAILY",
      "SUMMARY:Speak Lab: 15 minutos de inglés", "DESCRIPTION:Abre Speak Lab y pulsa Estudiar hoy." + (url ? "\\n" + url : ""), url ? "URL:" + url : null,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hora de tu inglés", "TRIGGER:PT0M", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "recordatorio-speak-lab.ics"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  EP.reminderCard = function () {
    var s = EP.S(), tm = h("input", { class: "txt", type: "time", value: s.settings.remindAt || "20:00", "aria-label": "Hora del recordatorio", style: { maxWidth: "140px" } });
    tm.addEventListener("change", function () { s.settings.remindAt = tm.value; EP.save(); });
    return h("div", { class: "card" }, h("h3", null, "⏰ Recordatorio diario"),
      h("p", { class: "muted small" }, "Crea un evento que se repite todos los días en el calendario de tu celular o PC (Google Calendar, Outlook, Calendario de iPhone), con alarma. Descarga el archivo y ábrelo: tu calendario te preguntará si lo agregas."),
      h("div", { class: "row", style: { flexWrap: "wrap" } }, tm, EP.btn("📅 Agregar a mi calendario", "mint", function () { s.settings.remindAt = tm.value; EP.save(); EP.reminderICS(tm.value); EP.toast("Abre el archivo descargado para agregarlo"); })));
  };
})();
