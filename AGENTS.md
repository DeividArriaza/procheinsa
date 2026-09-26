# Procheinsa — sitio web corporativo

Sitio institucional de **Procheinsa** (Guatemala): producción y comercialización
de cloro y sus derivados, equipos de dosificación y asesoría técnica para
tratamiento de agua. En producción vive en <https://procheinsa.com>.

Es un sitio estático de 6 páginas HTML + una pequeña API en PHP que da servicio
al blog y al botón de WhatsApp. No hay framework, ni build, ni gestor de
paquetes: lo que está en `public/` es literalmente lo que se sube al hosting.

---

## Cómo navegar este repositorio

```
procheinsa/
├── AGENTS.md                 ← este archivo
├── ARCHITECTURE.md            ← arquitectura, entornos y despliegue
├── README.md                  ← entrada técnica para mantenimiento del repositorio
├── CHANGELOG.md               ← historial de entregas relevantes
├── public/                   ← EL SITIO. Todo esto va a public_html/ en el hosting
│   ├── index.html              Inicio: escaparate de Productos y Equipos (con foto)
│   ├── nosotros.html           Historia, misión, visión, objetivo, política de calidad,
│   │                           valores y carrusel de equipos de trabajo
│   ├── servicios.html          Los 6 servicios a detalle (el catálogo vive en el Inicio)
│   ├── sectores.html           8 sectores atendidos
│   ├── blog.html               Listado de entradas (se llena por JS desde la API)
│   ├── post.html               Vista de una entrada individual
│   ├── admin.html / admin.js   Panel de administración del blog
│   ├── main.js                 JS del sitio público (menú, carrusel, reveal, fetch del blog)
│   ├── styles.css              TODO el CSS del sitio, en un solo archivo
│   ├── favicon.svg
│   ├── img/productos/          Fotos de equipo en WebP, listas para publicar
│   ├── .htaccess               HTTPS, URLs limpias, redirecciones de páginas retiradas
│   └── api/                    API PHP del blog y del botón de WhatsApp
│       ├── index.php             Enrutador único: todas las rutas /api/* pasan por aquí
│       ├── config.php            SECRETOS. Fuera de git. Nunca sobrescribir en el servidor
│       ├── .htaccess             Reescritura a index.php + bloqueo de config.php
│       └── restablecer-password.php   Script CLI para fijar la contraseña del admin
├── informacion-negocio/      ← FUENTE DE VERDAD del contenido comercial
├── fotos-originales/         ← El cliente deja aquí las fotos de cámara
│   └── LEEME.md                Nombres exactos que debe tener cada archivo
│                               (el resto de la carpeta no entra en git)
├── herramientas/
│   └── optimizar-fotos.py      fotos-originales/ → public/img/productos/ en WebP
├── como-usar-el-blog/
│   └── MANUAL-ADMIN.md         Manual para el personal de Procheinsa (no técnico)
├── docker/web/Dockerfile     PHP 8.3 + Apache, espejo del hosting
├── docker-compose.yml        Entorno local (web + MariaDB)
├── .env.example              Plantilla de secretos para el entorno local
└── .gitignore
```

### `informacion-negocio/` — leer antes de tocar textos

Esta carpeta es la **fuente de verdad** para cualquier dato comercial del sitio:
productos, concentraciones, marcas de equipo, sectores, teléfonos, dirección,
misión y valores. Proviene de material oficial de Procheinsa (los folletos
«e-press» y el documento de misión y visión).

**Regla: si un dato del sitio contradice a esta carpeta, gana la carpeta.** Y si
un dato no está aquí ni se puede confirmar con la empresa, no se publica. Ya se
retiraron del sitio afirmaciones que nadie pudo respaldar (un «500+ clientes
atendidos» y un «+15 años» que además contradecía al «+20» de la misma página).

| Archivo | Cubre |
|---|---|
| `misionYVisionProcheinsa.md` | Misión, visión, objetivo, política de calidad, los 4 valores, **lema y datos de contacto** |
| `catalogo-productos-y-servicios.md` | Catálogo químico, listado de equipos, servicios y servicio al cliente |
| `bombas-sistemas-dosificacion.md` | **Detalle técnico** de cada equipo: Iwaki, AcQuatron, Advance 480/600, Rainbow 320, cilindros de gas, equipo de seguridad |
| `productos-servicios-agroindustrias.md` | Folleto del sector agroindustrial |
| `productos-servicios-municipalidades.md` | Folleto del sector municipal |
| `productos-y-servicios-para-colinias-residenciales.md` | Folleto del sector colonias y residenciales |

#### Cómo está organizada — dato único, un solo archivo

Los folletos originales repiten los mismos bloques al pie de cada uno (catálogo
de productos, listado de equipos, servicios, valores, contacto). Esa repetición
**se eliminó**: cada dato vive en un solo archivo y los demás lo enlazan.

- Lo **transversal a toda la empresa** → `misionYVisionProcheinsa.md`
  (valores, lema, teléfonos, dirección, correos).
- Lo **transversal a la oferta** → `catalogo-productos-y-servicios.md`
  (productos químicos, equipos, servicios, servicio al cliente).
- El **detalle técnico de equipos** → `bombas-sistemas-dosificacion.md`.
- Cada archivo de sector conserva **solo su argumento propio**: el gancho, la
  comparación antes/después, los subsectores y su versión del «quiénes somos»
  (que sí cambia de folleto a folleto y por eso no se unificó).

**Al agregar un folleto nuevo:** transcribirlo, y mover a los archivos
compartidos todo lo que ya esté ahí en vez de repetirlo. Dejar el enlace de
cruce al inicio, como los demás.

**Consecuencia a tener presente:** ningún archivo de sector sirve ya como
reimpresión completa del folleto. Para reconstruir uno hay que juntarlo con los
dos compartidos. Si alguna vez se necesita el folleto íntegro, el original es el
PDF, no estos `.md`.

**Sobre el texto:** son transcripciones literales y conservan las erratas del
folleto impreso («respuestos», «seguiridad», «cuasan», «importacia»,
«exáctamente», «ALMACeNAMIENTO»). **No corregirlas aquí** — es material de
referencia y debe coincidir con el impreso. La corrección se hace al redactar
el sitio, no en la fuente.

---

### Fotografías de producto — integradas al sitio

El cliente **tiene fotografías propias** de «nuestros productos» y quieren
usarse en el sitio. La sección `#equipos` de `servicios.html` usa WebP
optimizados desde `public/img/productos/`.

Fotos integradas:

| Foto | Cantidad | Tarjeta destino en `index.html#equipos` |
|---|---|---|
| Iwaki | 1 | «Dosificadores de cloro líquido — Iwaki» |
| AcQuatron | 1 | «Dosificador AcQuatron» |
| Serie 480 | 1 | «Gas cloro — Advance Serie 480» |
| Serie 600 | 1 | «Gas cloro — Advance Serie 600» |
| Rainbow Serie 320 | 1 | «Clorinador de pastillas — Rainbow serie 320» |
| Cilindro para almacenar gas | 1 | «Cilindros para gas cloro» |
| Equipo básico para su seguridad | 4 | «Equipo básico de seguridad» |
| Equipo para manejo de accesorios | 3 | «Equipo para manejo de equipos y accesorios» |

Fotografías editoriales y de catálogo integradas:

| Foto original | Uso en el sitio |
|---|---|
| `hombre_trabajando.png` | Fondo principal de `index.html` y encabezado de `nosotros.html` |
| `camiones_llegando.png` | Fotografía institucional en `nosotros.html` y encabezado del Blog |
| `fondo_bombas_sistemas_docificacion.png` | Encabezado de Servicios |
| Fondos de municipalidades, colonias y agroindustria | Recortes fotográficos de las tres tarjetas destacadas y composición del encabezado de `sectores.html` |
| `productos_infectados.png` / `productos_desinfectados.png` | Comparación de agroindustria en `sectores.html` |
| Fotos de hipocloritos, tricloro, sulfatos, kit y piscinas | Tarjetas de productos en `index.html#productos` |

#### Dónde van los archivos

Son **dos carpetas con papeles distintos**, y la separación importa: el
despliegue es un `.zip` manual por cPanel, así que al sitio solo debe llegar la
versión liviana.

```
fotos-originales/          ← el cliente deja aquí los originales de cámara
                             no va al hosting, no entra en git (.gitignore)
                             LEEME.md explica los nombres exactos
public/img/productos/      ← WebP optimizado, generado por el script
                             esto SÍ va al sitio y SÍ entra en git
public/img/empresa/        ← fotografías institucionales optimizadas
public/img/sectores/       ← fondos y comparaciones sectoriales optimizados
herramientas/
└── optimizar-fotos.py     ← convierte de una carpeta a la otra
```

El flujo completo:

```bash
# 1. el cliente deja las fotos en fotos-originales/ con los nombres del LEEME
# 2. generar las versiones del sitio
python3 herramientas/optimizar-fotos.py
```

El script redimensiona al lado mayor de 1200 px, convierte a WebP con calidad
82, respeta la orientación EXIF (sin eso las fotos de teléfono salen giradas) y
**no toca los originales**. Avisa cuáles faltan y cuáles tienen un nombre que no
reconoce. Requiere Pillow (`pip install Pillow`).

Nombres esperados en `fotos-originales/` — la extensión da igual, el nombre no:
`iwaki`, `acquatron`, `serie-480`, `serie-600`, `cilindro-gas`,
`seguridad-1`…`seguridad-5`, `accesorios-1`…`accesorios-3`. Opcionales, si algún
día aparecen: `rainbow-320`, `repuestos`.

#### Pendientes de esta integración

- Falta foto de **repuestos**. Esa tarjeta existe en el sitio y se queda solo
  con texto mientras el cliente no envíe imagen.
- El script espera `seguridad-5`, pero en los originales actuales solo hay cuatro
  fotos de seguridad. Si aparece la quinta, dejarla como `seguridad-5` en
  `fotos-originales/` y volver a ejecutar el script.
- Revisar el peso del `.zip` de despliegue antes de subirlo por cPanel: 13 fotos
  optimizadas pesan muy poco en esta entrega, pero conviene confirmarlo siempre.

---

## Desarrollo local

```bash
cp .env.example .env        # solo la primera vez; completar los valores
docker compose up -d --build
# http://localhost:8793
```

`public/` se monta como volumen, así que editar un HTML y recargar el navegador
basta — no hay que reconstruir la imagen. La base de datos MariaDB no expone
puerto al host.

No hay suite de pruebas. La verificación es manual: abrir las páginas, y para
cambios estructurales revisar que las etiquetas `<section>` y `<div>` queden
balanceadas.

## Despliegue

Hosting compartido, Apache + **PHP 7.4**, MySQL. **No hay CI/CD**: el servidor no
construye, no clona el repositorio y no escucha webhooks. Nada se despliega solo.

El procedimiento es manual y lo ejecuta el responsable del proyecto:

1. Comprimir el **contenido** de `public/` en un `.zip` — el contenido, no la
   carpeta: al descomprimir, `index.html` debe quedar directamente en la raíz
   del sitio, no dentro de un `public/`.
2. Subir el `.zip` por el **Administrador de archivos de cPanel** a `public_html/`.
3. Descomprimirlo ahí mismo con **Extract**, sobrescribiendo.
4. Borrar el `.zip` del servidor.

Por eso un agente **nunca despliega**: prepara el `.zip` y avisa. La subida y la
extracción las hace una persona.

Ojo con la diferencia de versiones: el Docker local corre PHP 8.3 y el hosting
PHP 7.4. **No usar sintaxis posterior a 7.4 en `api/`.**

Al comprimir hay que incluir los archivos ocultos (`.htaccess` de la raíz y el de
`api/`). Muchas herramientas los omiten por defecto; sin ellos se rompen las URLs
limpias y el enrutado de la API. Desde la terminal:

```bash
cd public && zip -r ../procheinsa-sitio.zip .
```

Ese comando incluye los ocultos, e incluye también `api/config.php` — leer la
regla 1 de abajo antes de usarlo tal cual.

### Reglas críticas al desplegar

1. **`api/config.php` tiene que quedar en el servidor después de cada
   despliegue.** Contiene las credenciales reales de MySQL, el hash de la
   contraseña del administrador y los números de las asesoras de WhatsApp.
   Como aquí se despliega extrayendo un `.zip` sobre `public_html/`,
   **excluirlo del `.zip` no lo protege: lo borra.** Dos formas válidas de
   manejarlo, ambas correctas:
   - incluirlo en el `.zip` (lo más simple, y lo que hace el comando `zip -r`
     de arriba), verificando antes que la copia local es la buena; o
   - excluirlo y **subirlo aparte inmediatamente después de extraer**.

   Lo que no se vale es excluirlo y no hacer nada más — eso es exactamente lo
   que tumbó la API en septiembre de 2026 (ver la sección del incidente).
   La copia local vive en `public/api/config.php` y está en `.gitignore`.
   Precaución aparte: si alguien restableció la contraseña del administrador por
   SSH, el hash bueno es el del **servidor**, no el local; en ese caso hay que
   copiarlo antes de sobrescribir.
2. **`api/index.php` hace `require config.php` en la línea 9, fuera del
   `try/catch`.** Si el archivo falta, PHP muere con error fatal y devuelve un
   **500 con cuerpo vacío**. Ese síntoma exacto — 500 y `content-length: 0` —
   significa casi siempre que falta o no se puede leer `config.php`. Un 500 que
   sí trae cuerpo JSON viene del `catch` y suele ser problema de base de datos.
3. **Nunca commitear secretos.** `.env` y `public/api/config.php` están en
   `.gitignore`; mantenerlos ahí. Tampoco incluir `config.php` en un zip que
   vaya a salir por correo o chat.
4. Al generar un zip de despliegue, incluir los ocultos (`.htaccess` en la raíz
   y en `api/`) o se rompen las URLs limpias y el enrutado de la API.

---

## ⚠️ Incidente abierto — API caída, botón de WhatsApp sin funcionar

**Detectado:** 8 de septiembre de 2026. **Verificado todavía activo:** 13 de
septiembre de 2026. *Borrar esta sección cuando quede resuelto.*

### Síntoma

Las tres rutas de la API devuelven **HTTP 500 con cuerpo vacío**
(`content-length: 0`):

```
GET /api/posts          → 500
GET /api/whatsapp/ir    → 500
GET /api/whatsapp/stats → 500
```

Para el visitante esto se ve así: el **botón flotante de WhatsApp no abre el
chat** (es el CTA principal del sitio, presente en las 6 páginas), y la **página
del Blog no carga ninguna entrada**. El resto del sitio funciona con normalidad,
porque es HTML estático y no depende de la API.

### Causa

Falta `api/config.php` en el servidor.

`api/index.php:9` hace `$config = require __DIR__ . '/config.php';` **fuera del
`try/catch`** que empieza en la línea 104. Sin ese archivo, PHP muere con error
fatal antes de poder manejar nada, y Apache responde 500 sin cuerpo. El botón de
WhatsApp depende de la API precisamente porque no es un enlace directo a
`wa.me`: pasa por `/api/whatsapp/ir` para repartir los visitantes entre las
asesoras, y esa ruta lee los números desde `config.php`.

### Qué se modificó, exactamente

Los cambios de contenido de esa entrega tocaron **solo cinco archivos HTML** —
`index.html`, `nosotros.html`, `servicios.html`, `sectores.html`, `blog.html` —
con textos tomados de `informacion-negocio/`. Ninguno de ellos toca la lógica de
WhatsApp: la etiqueta `<a class="wa" href="/api/whatsapp/ir">` quedó idéntica en
las cinco páginas. `main.js`, `styles.css`, `admin.html`, `admin.js`,
`post.html`, `favicon.svg`, los dos `.htaccess` y los cuatro archivos de `api/`
no se modificaron.

Lo que cambió en el servidor no fue una edición sino una **ausencia**: el `.zip`
de esa entrega se generó **excluyendo `api/config.php` a propósito**, para no
pisar las credenciales de producción. La suposición era que el archivo ya estaba
en el servidor y sobreviviría a la extracción. No sobrevivió: el despliegue dejó
la carpeta `api/` sin él.

**La lección, que es lo que importa para la próxima:** en este flujo de trabajo
excluir `config.php` del `.zip` no protege el archivo, lo borra. Hay que
incluirlo, o subirlo aparte inmediatamente después de extraer.

### Cómo revertir

El archivo bueno está en el repositorio local, en `public/api/config.php` (está
en `.gitignore`, así que existe en disco pero no en git — no se perdió). Tiene
las credenciales reales de MySQL, el hash del administrador y los números de las
asesoras.

1. Abrir el Administrador de archivos de cPanel y entrar a `public_html/api/`.
2. Subir ahí `public/api/config.php` desde el repositorio local. Solo ese
   archivo; no hace falta volver a desplegar el sitio.
3. Verificar:

```bash
curl -sS -o /dev/null -w "%{http_code}\n" https://procheinsa.com/api/posts
# esperado: 200   (un 500 significa que sigue faltando o no se puede leer)

curl -sS -o /dev/null -w "%{http_code} -> %{redirect_url}\n" https://procheinsa.com/api/whatsapp/ir
# esperado: 302 -> https://wa.me/502...
```

4. Abrir el sitio y comprobar que el botón verde abre WhatsApp con el mensaje
   predefinido, y que el Blog lista entradas.

No hay que tocar la base de datos: los datos nunca se perdieron, solo dejaron de
ser alcanzables. Si tras restaurar el archivo la API devuelve **500 pero con
cuerpo JSON** (`{"error":"Error interno del servidor"}`), ese es otro problema —
viene del `catch` y apunta a la conexión MySQL: revisar `db_dsn`, `db_user` y
`db_pass` dentro de `config.php`.

---

## Convenciones del código

**HTML.** Cada página es un archivo completo e independiente: no hay plantillas
ni includes. El encabezado, el pie y el botón de WhatsApp están **duplicados en
las 6 páginas**. Un cambio en el pie es un cambio en seis archivos — conviene
hacerlo con un script de reemplazo sobre el bloque exacto, no a mano página por
página. La única diferencia entre encabezados es la clase `active` del enlace de
la página actual.

**Dónde vive cada cosa (reestructuración de septiembre de 2026).** El catálogo
—`#productos` y `#equipos`, con sus fotos— vive en el **Inicio**, no en
Servicios: quien llega buscando «hipoclorito de calcio Guatemala» ve la
mercadería sin dar un clic más. `servicios.html` quedó como **página de
detalle** con los 6 servicios desarrollados, y conserva su URL y su
posicionamiento. El material corporativo —«quiénes somos» y el carrusel de
equipos de trabajo— se movió a `nosotros.html`. Por eso el pie enlaza
`/#productos` y `/#equipos` (al Inicio) pero `servicios#cloracion`,
`#mantenimiento`, `#analisis` y `#asesoria` (a Servicios). Al mover una sección
entre páginas, revisar esos seis enlaces en los cinco pies.

**URLs limpias.** El `.htaccess` sirve `/servicios` desde `servicios.html` y
redirige `/servicios.html` a `/servicios` con 301. **Los enlaces internos se
escriben sin `.html`** (`href="servicios"`). Las páginas retiradas `/productos` y
`/contacto` tienen redirección 301 hacia `/servicios` e inicio respectivamente;
no reutilizar esas rutas sin quitar antes la regla.

**CSS.** Todo en `public/styles.css`. Antes de inventar una clase, revisar si ya
existe: `.wrap`, `.section`, `.section.soft`, `.section.navy`, `.sec-head`,
`.split`, `.panelgrid` / `.pg-item`, `.svc`, `.srv`, `.checklist`, `.statstrip`,
`.band`, `.eyebrow`, `.reveal` (anima al entrar en pantalla), `.banner`,
`.crumbs`. Los íconos son SVG en línea, sin librería.

**JS.** `main.js` en ES5 (`var`, `function`), sin dependencias. Mantener ese
estilo. El blog se llena con `fetch("/api/posts")`; `post.html` lee el parámetro
`?id=`.

**API.** `api/index.php` es un enrutador único con `if` sucesivos sobre método y
ruta. Rutas: `GET posts`, `GET posts/{id}`, `GET session`, `POST login`,
`POST logout`, `POST posts`, `DELETE posts/{id}`, `GET whatsapp/ir`,
`GET whatsapp/stats`. Las tablas (`posts`, `login_intentos`, `wa_contadores`) se
crean solas con `CREATE TABLE IF NOT EXISTS` en la primera conexión. Las rutas de
escritura exigen sesión de administrador; el login se bloquea 5 minutos tras 5
fallos.

**Botón de WhatsApp.** No es un enlace directo a `wa.me`: apunta a
`/api/whatsapp/ir`, que reparte visitantes entre las asesoras 50/50 y guarda la
asignación en cookie por un año, para que el mismo cliente siempre hable con la
misma asesora. Los números y el mensaje se editan en `config.php`, no en el HTML.

---

## Voz y estilo del contenido

Español de Guatemala, tratando al lector de **usted**. Tono profesional y
concreto; frases cortas. Nada de afirmaciones que no se puedan respaldar con
`informacion-negocio/` (ni cifras de clientes, ni certificaciones, ni premios).

Datos de contacto oficiales, tal como aparecen en el material de la empresa:

- **Dirección:** 10 calle 12-32, Granjas de San Cristóbal, zona 8 de Mixco, Guatemala
- **Teléfonos:** 2382-0900 · 2382-0936 · 2382-0937
- **Correos:** `informacion@procheinsa.com`, `ventas2@procheinsa.com`, `ventas3@procheinsa.com`
- **Lema:** «Mejoramos la calidad de vida a través de la calidad del agua»

Nota: los folletos imprimen «informacion@gmail.com», que es un error de imprenta
confirmado con el cliente. El correo correcto es `informacion@procheinsa.com`.
El correo `procheinsa@gmail.com` aparece en los folletos pero por decisión del
cliente **no se publica en el sitio**.

---

## Documentación relacionada

- `ARCHITECTURE.md` — arquitectura del sitio, API, entornos local/producción y
  procedimiento técnico de despliegue.
- `README.md` — punto de entrada para mantenimiento técnico y preparación local.
- `CHANGELOG.md` — historial resumido de entregas y cambios relevantes.
- `como-usar-el-blog/MANUAL-ADMIN.md` — manual para el personal de Procheinsa:
  publicar y borrar entradas, restablecer la contraseña, instalar en el hosting,
  respaldar la base. Escrito para lectores no técnicos; si cambia el flujo del
  panel, actualizarlo.
