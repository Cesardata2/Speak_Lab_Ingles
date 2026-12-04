#!/usr/bin/env python3
"""Convierte los archivos de tools/content/*.txt en data/content.js (validando el formato).

Formato de cada archivo:
  # module: m3 | Título | emoji | #color | descripción | tipo        (tipo: vocab | frases | guia)
  ## l1 | Título de la lección | emoji | descripción
  > párrafo            >- viñeta            >h subtítulo            >ex English | Español
  vocab : en | ipa | pronunciación Perú | español | asociación | emojis | ejemplo EN | ejemplo ES
  frases: en | español | nota | emojis
En la asociación: *negrita* = palabra en español; _subrayado_ = palabra que suena como la inglesa.
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "src" if (ROOT / "src").exists() else ROOT
SRC = ROOT / "tools" / "content"
OUT = SITE / "data" / "content.js"
OK_NO_KEY = ("Regla", "Nota", "Es casi igual", "Se escribe", "Truco")


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def parse(path, errors):
    mod, cur, ids = None, None, set()
    for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        where = f"{path.name}:{n}"
        if not line:
            continue
        if line.startswith("# module:"):
            p = [x.strip() for x in line[len("# module:"):].split("|")]
            if len(p) != 6 or p[5] not in ("vocab", "frases", "guia"):
                errors.append(f"{where}: encabezado de módulo inválido")
                return None
            mod = {"id": p[0], "title": p[1], "emoji": p[2], "color": p[3], "desc": p[4], "kind": p[5], "lessons": []}
            continue
        if line.startswith("#") and not line.startswith("##"):
            continue
        if mod is None:
            errors.append(f"{where}: falta '# module:'")
            return None
        if line.startswith("##"):
            p = [x.strip() for x in line[2:].split("|")]
            if len(p) != 4:
                errors.append(f"{where}: encabezado de lección inválido")
                continue
            cur = {"id": p[0], "title": p[1], "emoji": p[2], "desc": p[3], "info": [], "cards": []}
            mod["lessons"].append(cur)
            continue
        if cur is None:
            errors.append(f"{where}: contenido antes de una lección")
            continue
        if line.startswith(">"):
            if line.startswith(">ex "):
                a = [x.strip() for x in line[4:].split("|")]
                if len(a) != 2:
                    errors.append(f"{where}: ejemplo inválido")
                else:
                    cur["info"].append({"t": "ex", "en": a[0], "es": a[1]})
            elif line.startswith(">- "):
                cur["info"].append({"t": "li", "x": line[3:].strip()})
            elif line.startswith(">h "):
                cur["info"].append({"t": "h", "x": line[3:].strip()})
            else:
                cur["info"].append({"t": "p", "x": line[1:].strip()})
            continue
        f = [x.strip() for x in line.split("|")]
        if mod["kind"] == "vocab":
            if len(f) != 8:
                errors.append(f"{where}: {len(f)} campos (se esperaban 8): {line[:50]}")
                continue
            en, ipa, pe, es, assoc, emoji, ex_en, ex_es = f
            card = {"id": f"{mod['id']}:{slug(en)}", "en": en, "ipa": ipa, "pe": pe, "es": es, "assoc": assoc, "em": emoji, "exEn": ex_en, "exEs": ex_es}
            if assoc.count("*") % 2 or assoc.count("_") % 2:
                errors.append(f"{where}: marcas desbalanceadas en «{en}»")
            if "*" not in assoc and not assoc.startswith(OK_NO_KEY):
                errors.append(f"{where}: sin palabra clave en negrita en «{en}»")
        elif mod["kind"] == "frases":
            if len(f) != 4:
                errors.append(f"{where}: {len(f)} campos (se esperaban 4): {line[:50]}")
                continue
            en, es, note, emoji = f
            card = {"id": f"{mod['id']}:{slug(en)[:60]}", "en": en, "ipa": "", "pe": "", "es": es, "assoc": note, "em": emoji, "exEn": en, "exEs": es}
        else:
            errors.append(f"{where}: un módulo 'guia' no lleva tarjetas")
            continue
        if card["id"] in ids:
            errors.append(f"{where}: id repetido {card['id']}")
        ids.add(card["id"])
        cur["cards"].append(card)
    return mod


def main():
    errors, mods = [], []
    for path in sorted(SRC.glob("m*.txt")):
        m = parse(path, errors)
        if m:
            mods.append(m)
    if errors:
        print("\n".join(errors))
        return 1
    mods.sort(key=lambda m: int(m["id"][1:]))
    js = "/* Generado por tools/make_data.py desde tools/content/*.txt */\n(function(){var EP=window.EP=window.EP||{};EP.modules=EP.modules||[];\n"
    for m in mods:
        js += "EP.modules.push(" + json.dumps(m, ensure_ascii=False, separators=(",", ":")) + ");\n"
    js += "})();\n"
    OUT.write_text(js, encoding="utf-8")
    for m in mods:
        n = sum(len(l["cards"]) for l in m["lessons"])
        print(f"  {m['id']:>4} {m['title']:<32} {len(m['lessons']):>2} lecciones, {n:>3} tarjetas")
    print(f"OK -> {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
