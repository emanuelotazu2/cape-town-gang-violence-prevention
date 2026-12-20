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

## Publicación

Cloudflare Workers con assets estáticos, igual que los otros proyectos del portfolio: con el repositorio conectado a Cloudflare, cada push a `main` publica la carpeta `site/` tal cual, sin build. El dominio es `cape-town.emanuelotazu.com`.

El botón "Volver al portafolio" lee `?desde=es|pt|en` (lo recuerda durante la visita) y cambia el texto y el destino según el idioma desde el que llegó la visita.
