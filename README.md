# Portfolios

Dos portfolios en el mismo repo, cada uno en su carpeta e independiente
(HTML + CSS + JS, sin dependencias ni build).

| Carpeta | Estado |
| --- | --- |
| [`benyamin/`](benyamin/) | Listo, con contenido real. Faltan fotos (ver abajo). |
| [`matias/`](matias/) | Armado igual al Figma (6 pantallas). Falta completar textos y datos (ver abajo). |

## Ver en local

Desde la raíz del repo:

```bash
python3 -m http.server 8000
# o: npx serve .
```

y abrir <http://localhost:8000/benyamin/> o <http://localhost:8000/matias/>.

## Publicar

Cualquier hosting estático sirve. Para publicar sólo un portfolio, apuntá el
hosting a su carpeta (en Vercel/Netlify: "Root directory" = `benyamin`).

## Benyamin

```
benyamin/
├── index.html         ← todos los textos (y su versión en inglés en data-en)
├── estilos.css        ← colores, tamaños y posiciones, ordenado por pantalla
├── interacciones.js   ← navegación, idioma, ficha de proyectos, botón "No"
├── consola.js         ← la terminal (comandos, carpetas, programas)
├── consola-archivos.js← lo que se lee con `cat` en la terminal (texto editable)
├── imagenes/          ← retrato recortado, foto de Steve Jobs, favicon, ícono Web
└── documentos/        ← benyamin-sagranichne-cv.pdf
```

Siete pantallas: Inicio, Sobre mí, Liderazgo & ORT, Frase, Proyectos, Terminal
y Contacto. En la compu cada pantalla es el frame de 1920×1200 del Figma
escalado a la ventana; en el celular las secciones pasan a una columna.

### Navegación

- Flechas ← → ↑ ↓, Re Pág / Av Pág, Inicio / Fin, y **1–7** para saltar directo.
- Los links de abajo y el dock. "LAIKA" abre directamente su ficha.
- Cada pantalla tiene su dirección (`#proyectos`, `#contacto`…) y cada
  proyecto también (`#proyecto-laika`): se pueden compartir y el botón "atrás"
  del navegador funciona.

### Terminal

Arranca vacía y sólo dice que escribas `/help`. Se abre flotando desde
cualquier pantalla con `⌘K`, `Ctrl+K` o `/` (y `?` la abre con la ayuda).
Funciona como una terminal de verdad: el prompt muestra la carpeta actual,
Tab completa comandos y rutas, ↑ ↓ recorre lo escrito, `!!` repite,
`cd x && ls` encadena, Ctrl+C corta un programa y Ctrl+L limpia.
Todo lo que muestra se puede tocar (útil en el celular).

| Grupo | Comandos |
| --- | --- |
| Archivos | `ls [-la]`, `cd <carpeta>`, `cat <archivo>`, `tree`, `open <algo>`, `pwd` |
| Proyectos | `/proyectos`, `/proyecto <n>`, `/laika`, `ssh laika`, `neurolinked --demo`, `gh repo list` |
| Navegar | `/ir <pantalla>`, `/inicio`, `/sobre-mi`, `/liderazgo`, `/frase`, `/contacto` |
| Sobre mí | `/whoami`, `neofetch`, `/bio`, `/stack`, `/experiencia`, `/hitos`, `git log` |
| Contacto | `/email` (lo copia), `/github`, `/linkedin`, `/cv`, `/canales` |
| Para jugar | `matrix`, `sl`, `top`, `hack`, `ping`, `cowsay <texto>`, `fortune`, `cafe`, `mate` |
| Consola | `/help`, `clear`, `exit`, `/idioma en\|es`, `history`, `man <comando>` |

Y algunos escondidos (`sudo`, `rm -rf /`, `vim`, `npm install`, `echo`, `date`…).

Carpetas: `~/proyectos/<proyecto>/` sale de las tarjetas de la página (README
con la ficha, `fotos/` si tiene) más lo extra de `consola-archivos.js`.
`~/proyectos/laika/codigo/` muestra código real de `go2_Raspi`, leído en vivo
desde GitHub. `~/github/` tiene otros repos que valen la pena.

- **Agregar un comando:** sumalo a la lista `COMANDOS` en `consola.js`.
- **Agregar o cambiar un archivo:** editá `consola-archivos.js` (una carpeta es
  un nombre que termina en `/`; un archivo es texto o `{ es, en }`).

### Ficha de proyecto

Tocar una tarjeta (o "[ ver más → ]") abre la ficha grande con la descripción
completa, tecnologías, links y fotos. Se pasa de proyecto con ← → o con
"anterior / siguiente".

**Para agregar fotos a un proyecto**, poné las imágenes dentro de su
`<div class="ficha__fotos">` en `index.html`:

```html
<div class="ficha__fotos">
  <img src="imagenes/proyectos/laika-1.jpg" alt="LAIKA caminando en el laboratorio">
  <img src="imagenes/proyectos/laika-2.jpg" alt="Panel de control de LAIKA">
</div>
```

Si no hay fotos, la ficha muestra tres recuadros punteados. Al tocar una foto
se ve en grande.

### Cómo editar

- **Un texto:** buscalo en `index.html`. Si tiene `data-en="…"`, ahí está la
  versión en inglés.
- **Un proyecto:** en `index.html`, pantalla 05 (hay 9), copiá un `<li>` completo y
  cambiá nombre, año, descripción, tecnologías, links y el texto largo de
  `proyecto__ficha`. Colores de cabecera: `proyecto--rojo`, `proyecto--oscuro`
  o `proyecto--crema`.
- **Una posición o un tamaño:** en `estilos.css`, buscando la clase del
  elemento. Las medidas son las del Figma (px de un frame de 1920×1200).

### Créditos

Foto de Steve Jobs: Matthew Yohe, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
(vía Wikimedia Commons), recortada y pasada a blanco y negro. El crédito se ve
en la pantalla de la frase y tiene que quedar ahí.

### Contenido pendiente

- 3 fotos para "Liderazgo & ORT": equipo de LAIKA, un evento, ORT.
- Fotos de cada proyecto para su ficha. Van en `imagenes/proyectos/<proyecto>/`
  y se agregan como `<img>` dentro de su `ficha__fotos`; aparecen en la ficha y
  también en `~/proyectos/<proyecto>/fotos/` de la terminal.
- (Opcional) retrato en mayor resolución.


## Matías

```
matias/
├── index.html         ← los textos y las posiciones (en px del Figma)
├── estilos.css        ← colores, tipografías y piezas (polaroid, etiqueta, cinta…)
├── interacciones.js   ← escala cada pantalla y la navegación con el teclado
└── imagenes/          ← las 5 fotos y el favicon
```

Seis pantallas, cada una es el frame de 1920 × 1200 del Figma escalado a la
ventana: Portada, Hola soy Matias, Mi camino, Momentos, Lo que me mueve y
¿Hablamos?. En el celular cada pantalla pasa a una columna.

Tipografías: Fuzzy Bubbles (títulos y etiquetas), Patrick Hand (lo escrito a
mano) y Fredoka (rótulos chicos como "MI HISTORIA").

- **Navegación:** flechas, Re Pág / Av Pág, números 1–6, y el círculo de cada
  pantalla lleva a la siguiente.
- **Ubicar algo:** cada elemento tiene en el HTML `--x`, `--y` (esquina de
  arriba a la izquierda), `--w`, `--h` y `--giro` en px del Figma. Lo que está
  adentro de una tarjeta (`en-tarjeta`) se mide desde la tarjeta.

### Contenido pendiente (son los textos de ejemplo del Figma)

Todo lo que hay que completar tiene `data-editar` en `index.html`:

- Portada: `[ tu rol · año ]`.
- Mi historia: quién es, cómo empezó como madrij y qué lo mueve.
- Foto de "Hola": `[ tu nombre · edad ]`.
- Mi camino: 4 pasos con año, rol / grupo y qué hizo.
- Momentos: lugar y año de cada una de las 5 fotos.
- Lo que me mueve: qué significa cada valor.
- ¿Hablamos?: email, Instagram, teléfono y otra red (también cambiar los `href`).
