/* Speak Lab — arranque y rutas */
(function () {
  var EP = (window.EP = window.EP || {});
  var h = EP.h, V = EP.views;

  EP.applyTheme = function () {
    document.documentElement.setAttribute("data-theme", EP.S().settings.theme || "auto");
  };

  var NAV = [
    ["/", "🏠", "Inicio"], ["/modulos", "🗺️", "Módulos"], ["/practica", "🎯", "Práctica"], ["/voz", "🎤", "Mi voz"], ["/ajustes", "⚙️", "Ajustes"]
  ];

  function buildChrome() {
    var nav = document.getElementById("nav");
    NAV.forEach(function (n) {
      nav.appendChild(h("a", { href: "#" + n[0], "data-k": n[0] }, h("span", { class: "ico", "aria-hidden": "true" }, n[1]), n[2]));
    });
    var tb = document.getElementById("chips");
    tb.append(h("span", { class: "chip", id: "chip-streak", title: "Días seguidos" }), h("span", { class: "chip", id: "chip-xp", title: "Puntos de experiencia" }),
      h("a", { class: "iconbtn", href: "#/ayuda", "aria-label": "Cómo funciona esta app", title: "Ayuda", style: { textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "900" } }, "?"),
      h("button", { class: "iconbtn", type: "button", "aria-label": "Cambiar tema claro u oscuro", onclick: function () {
        var s = EP.S().settings, dark = matchMedia("(prefers-color-scheme: dark)").matches;
        var curDark = s.theme === "dark" || (s.theme === "auto" && dark);
        s.theme = curDark ? "light" : "dark"; EP.save(); EP.applyTheme();
      } }, "🌓"));
  }
  function chips() {
    var s = EP.S();
    document.getElementById("chip-streak").textContent = "🔥 " + EP.streakNow();
    document.getElementById("chip-xp").textContent = "⭐ " + s.stats.xp;
  }

  function route() {
    EP.runCleanups();
    EP.tts.stop();
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    var a = parts[0], b = parts[1], c = parts[2], key = "/", focus = false;
    try {
      switch (a) {
        case undefined: V.home(); break;
        case "modulos": V.modules(); key = "/modulos"; break;
        case "m": V.module(b); key = "/modulos"; break;
        case "l": V.lesson(b, c); key = "/modulos"; break;
        case "guia": V.guide(b); key = "/modulos"; break;
        case "aprender": V.learn(); focus = true; break;
        case "sesion": V.session(); focus = true; break;
        case "practica": V.practice(b); key = "/practica"; break;
        case "voz": V.voice(b, c); key = "/voz"; break;
        case "ajustes": V.settings(); key = "/ajustes"; break;
        case "ayuda": V.help(); key = "/"; break;
        case "hoy": V.today(); key = "/"; break;
        case "conversacion": if (b) { V.dialog(b); focus = true; } else V.dialogs(); key = "/practica"; break;
        case "diagnostico": V.diagnose(); key = "/ajustes"; break;
        case "progreso": V.progress(); key = "/"; break;
        case "mis-palabras": V.myWords(); key = "/modulos"; break;
        default: V.home();
      }
    } catch (err) {
      console.error(err);
      EP.mount(h("div", { class: "card" }, h("h2", null, "Algo salió mal"), h("p", { class: "muted" }, String(err && err.message || err)), h("a", { class: "btn primary", href: "#/" }, "Volver al inicio")));
    }
    document.getElementById("nav").classList.toggle("hidden", focus);
    Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (el) { el.classList.toggle("on", el.getAttribute("data-k") === key); });
    chips();
  }

  function init() {
    EP.applyTheme();
    EP.setRoot(document.getElementById("view"));
    buildChrome();
    window.addEventListener("hashchange", route);
    window.addEventListener("pagehide", function () { EP.recorder.release(); });
    route();
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register("sw.js").catch(function () { /* sin modo sin conexión */ });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
