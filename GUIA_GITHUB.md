# Cómo publicar Speak Lab en GitHub Pages (gratis)

1. Entra a https://github.com e inicia sesión (o crea tu cuenta).
2. Arriba a la derecha: **+** → **New repository**.
   - Repository name: `speak-lab`
   - Visibilidad: **Public** (GitHub Pages gratis lo exige).
   - No marques "Add a README". Pulsa **Create repository**.
3. En la página del repositorio vacío pulsa **uploading an existing file**.
4. Descomprime el ZIP en tu computadora y arrastra **el contenido** de la carpeta (index.html, sw.js, manifest.webmanifest, css, js, data, icons, tools, README.md...) a la ventana. Espera a que terminen de subir todos los archivos.
5. Abajo, en "Commit changes", deja el mensaje y pulsa **Commit changes**.
6. Ve a **Settings** → **Pages** (menú izquierdo).
   - Source: **Deploy from a branch**
   - Branch: **main** y carpeta **/(root)** → **Save**.
7. Espera 1 o 2 minutos y recarga la página de Pages: aparece tu enlace, parecido a `https://TU-USUARIO.github.io/speak-lab/`.
8. Abre ese enlace en Chrome (PC y celular). En el celular: menú ⋮ → **Instalar app** o **Añadir a pantalla de inicio**.

## Para actualizar después
Repositorio → **Add file** → **Upload files** → arrastra los archivos nuevos (reemplazan a los anteriores) → **Commit changes**. En 1 o 2 minutos la web se actualiza.

## Progreso entre dispositivos
El avance se guarda en cada navegador. Para pasarlo: **Ajustes → Exportar copia** en un dispositivo y **Importar copia** en el otro.
