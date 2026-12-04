# Speak Lab

App web personal para aprender inglés con el método de asociaciones inverosímiles, pronunciación adaptada al español de Perú, repaso espaciado y práctica con micrófono.

Sin servidor, sin cuentas y sin dependencias: HTML, CSS y JavaScript puro. Tu progreso se guarda en tu navegador.

## Qué incluye hoy

- **Módulo 0 – Método y pronunciación:** el método en 6 pasos y una guía de 33 sonidos y reglas con IPA y pronunciación para Perú (th, z, v, r, vocales…).
- **Módulos 1 a 10:** verbos (147), sustantivos (340), adjetivos y adverbios (121), saludos y preguntas (59), pronombres, artículos y preposiciones (62), números, hora y fechas (80), to be / have / can (46), frases (65), gramática fundamental (7 lecciones de lectura) y más allá del libro (44). Cada palabra lleva IPA, pronunciación para Perú, asociación, emojis y ejemplo.
- **Mis palabras:** crea tus propias tarjetas.
- **Diagnóstico de voz** (Ajustes): permite instalar el reconocimiento en el dispositivo de Chrome (funciona sin internet); además prueba por separado el micrófono, el reconocimiento y la grabación, y explica los errores. Si el reconocimiento falla, los ejercicios de hablar ofrecen grabarte y compararte con el modelo.
- **Estudiar hoy:** plan diario de 4 pasos (repasos, 5 palabras, dictado y conversación).
- **Conversaciones guiadas** (7 diálogos), **dictado de frases**, **asociaciones propias** y **recordatorio diario** en el calendario (Ajustes).
- **Ayuda y progreso:** página "Cómo funciona" (botón ?), racha, XP, cajas de repaso, palabras difíciles.
- **Aprender:** los 4 pasos del método (decir, comparar, traducir, visualizar 4 s) y una mini-prueba.
- **Repaso espaciado:** cajas de repaso (1, 2, 4, 7, 14, 30, 60 días).
- **Práctica:** tarjetas en ambos sentidos, oído, escribir, hablar (Chrome/Edge) y frases.
- **Mi voz:** graba cada palabra y haz el reto del oído con tu propia voz.
- **Ajustes:** palabras nuevas por día, voz, velocidad, tema, copia de seguridad (exportar/importar).

## Estructura

```
index.html            Página principal
css/styles.css        Diseño
js/                   core, speech, views, learn, extra (ayuda/progreso), app
data/                 m0-pronunciacion.js, content.js (generado)
tools/                content/*.txt (fuente de cada módulo), make_data.py, build_single.py
sw.js, manifest...    Para instalarla como app y usarla sin conexión
```

## Agregar o editar vocabulario

1. Edita el archivo del módulo en `tools/content/` (por ejemplo `m02-sustantivos.txt`). Vocabulario: `en | ipa | pronunciación | español | asociación | emojis | ejemplo EN | ejemplo ES`. En la asociación, `*negrita*` es la palabra en español y `_subrayado_` la que suena parecido a la inglesa. El formato completo está al inicio de `tools/make_data.py`.
2. Ejecuta `python3 tools/make_data.py` para validar y regenerar `data/content.js`.
3. Sube los cambios a GitHub.

Para generar un único archivo HTML portátil: `python3 tools/build_single.py` (sale en `dist/speak-lab.html`).

## Notas

- El reconocimiento de voz usa el de Chrome/Edge y necesita internet. La síntesis de voz y la grabación funcionan sin conexión.
- El progreso es por navegador. Para pasarlo de PC a celular: Ajustes → Exportar copia / Importar copia.
- Contenido original (asociaciones, pronunciaciones y ejemplos) redactado para esta app; el método se inspira en el enfoque de asociaciones del libro *Aprende inglés en 7 días*.
