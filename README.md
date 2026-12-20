# Dos miradas sobre la violencia de pandillas en Ciudad del Cabo

**En línea:** https://cape-town.emanuelotazu.com

Relato interactivo de un estudio de casos comparado hecho en 2023 en Mitchells Plain (Ciudad del Cabo): qué piensan una líder comunitaria y un ex miembro de una pandilla sobre cómo prevenir la violencia. Directed Study Project, University of Cape Town (Departamento de Trabajo Social y Desarrollo), supervisado por Shanaaz Hoosain.

La página es estática (HTML, CSS y JS, sin librerías ni fuentes externas) y está en `site/`.

## Datos y privacidad

- Todo el contenido sale del informe final (junio de 2023). Las citas son traducciones propias; el original en inglés se puede ver debajo de cada una.
- El repositorio **no** incluye el informe, ni grabaciones, ni transcripciones, ni archivos de análisis.
- La página no usa nombres ni seudónimos y omite detalles que podrían permitir reconocer a las personas.

## Ver en local

```bash
python3 -m http.server 8768 --directory site
```

## Estructura

- `site/`: la página tal como se publica (`index.html`, `styles.css`, `app.js`, `favicon.svg`, `og.png`, `img/` (fotos de Wikimedia Commons; autores y licencias debajo de cada foto y en el pie de página), `_headers`, `robots.txt`, `sitemap.xml`).
- `tools/og.html`: fuente de la imagen para redes (`site/og.png`); el comando para regenerarla está en el archivo.
- `wrangler.jsonc`: configuración de Cloudflare.

## Idiomas

La página está en español, portugués e inglés, con un selector ES | PT | EN arriba y en el pie. El idioma inicial sale de `?desde=es|pt|en`, el mismo parámetro que usa el portfolio para el botón "Volver"; sin parámetro, español.

- `site/index.html` tiene el texto en español, y cada elemento traducible lleva una clave `data-i18n`.
- `site/i18n/es.json`, `pt.json` y `en.json` tienen los textos de cada idioma, incluidos los de los gráficos y el título y la descripción para redes.
- En inglés, las citas son el original exacto del reporte. En español y portugués, son traducciones con el original debajo.
- Después de editar el español en `index.html`, correr `python3 tools/i18n_extract.py` para actualizar `es.json`; el script avisa qué claves les faltan a `pt.json` y `en.json`.

## Publicación

Cloudflare Workers con assets estáticos, igual que los otros proyectos del portfolio: con el repositorio conectado a Cloudflare, cada push a `main` publica la carpeta `site/` tal cual, sin build. El dominio es `cape-town.emanuelotazu.com`.

El botón "Volver al portafolio" lee `?desde=es|pt|en` (lo recuerda durante la visita) y cambia el texto y el destino según el idioma desde el que llegó la visita.
