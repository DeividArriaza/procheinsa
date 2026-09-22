# Arquitectura de Procheinsa

## Propósito

Procheinsa es un sitio corporativo estático con una API PHP pequeña para el
Blog, el panel administrativo y la asignación del botón de WhatsApp. No usa
framework, compilación ni dependencias de frontend: el contenido de `public/`
es el artefacto que se publica.

## Vista general

```text
Navegador
   |
   +-- HTML, CSS, JS e imágenes  ---> Apache ---> public/
   |
   +-- /api/* -------------------> PHP index.php ---> MySQL/MariaDB
                                                  |
                                                  +-- posts
                                                  +-- login_intentos
                                                  +-- wa_contadores
```

`public/.htaccess` entrega las URLs limpias y redirige las páginas retiradas.
`public/api/.htaccess` dirige las solicitudes de la API a
`public/api/index.php`.

## Componentes

| Componente | Responsabilidad | Tecnología |
|---|---|---|
| Sitio público | Páginas institucionales, navegación, fotos y contenido comercial | HTML, CSS y JavaScript ES5 |
| API | Blog, autenticación del administrador y asignación de WhatsApp | PHP 7.4+ compatible |
| Base de datos | Entradas, control de intentos de inicio de sesión y métricas de WhatsApp | MySQL/MariaDB |
| Fuente comercial | Textos y datos aprobados que respaldan el sitio | Markdown en `informacion-negocio/` |
| Procesamiento de fotos | Conversión de originales a WebP para publicar | Python + Pillow |

## Frontend

Cada página es un documento HTML independiente. El encabezado, pie y botón de
WhatsApp están repetidos entre páginas; no hay plantillas ni includes.

`main.js` se encarga de la navegación móvil, carrusel, contenido del Blog y
comportamientos visuales. El Blog consume `GET /api/posts`; `post.html` obtiene
una entrada mediante el parámetro `?id=`.

Las imágenes publicables viven en `public/img/`. Los originales se conservan en
`fotos-originales/` y nunca se suben al hosting.

## API y datos

`public/api/index.php` es el único enrutador. Las rutas públicas permiten leer
entradas y abrir el flujo de WhatsApp; las rutas de administración requieren una
sesión iniciada.

La primera conexión crea las tablas necesarias si no existen. La configuración
de base de datos, credenciales administrativas, números de WhatsApp y la opción
de cookie segura se leen desde `public/api/config.php`.

`config.php` es un secreto local: está fuera de Git, no debe aparecer en
documentación, capturas ni canales de mensajería. Apache bloquea su acceso web.

## Desarrollo local

Docker Compose crea un espejo funcional del hosting:

```text
http://localhost:8793
        |
        +-- procheinsa-web: Apache + PHP 8.3
        |      monta ./public en /var/www/html
        |
        +-- procheinsa-db: MariaDB 11
               volumen persistente procheinsa-mysql
```

El único puerto expuesto es `8793`. MariaDB no publica puerto hacia el equipo
anfitrión. Como `public/` se monta como volumen, los cambios en HTML, CSS, JS o
imágenes se ven al recargar: no se reconstruye la imagen Docker para cambios de
contenido.

Variables locales se cargan desde `.env`, creado a partir de `.env.example`.
No subir `.env` ni `config.php` a Git.

## Producción: cPanel

Producción usa hosting compartido con Apache, PHP 7.4 y MySQL. Docker no se usa
en producción y no existe CI/CD.

1. Se comprime el contenido de `public/`, no la carpeta `public/`.
2. El responsable sube el ZIP a `public_html/` con el Administrador de archivos
   de cPanel.
3. Se extrae sobrescribiendo los archivos existentes.
4. Se elimina el ZIP del servidor.

El paquete debe incluir `.htaccess`, `api/.htaccess` y `api/config.php`, siempre
que la copia local de configuración sea la vigente. Si se excluye `config.php`,
debe subirse inmediatamente después de extraer el ZIP; de otro modo la API
responderá con error 500.

Comando de preparación local:

```bash
cd public && zip -r ../procheinsa-sitio.zip .
```

Antes de publicar, validar el ZIP y revisar su contenido:

```bash
zip -T procheinsa-sitio.zip
zipinfo -1 procheinsa-sitio.zip
```

## Diferencias entre entornos

| Tema | Local | Producción |
|---|---|---|
| Servidor PHP | Docker, PHP 8.3 | Hosting compartido, PHP 7.4 |
| Base de datos | MariaDB 11 en contenedor | MySQL del hosting |
| HTTPS | No se fuerza para `localhost` | Se fuerza para el dominio de producción |
| Publicación | Volumen montado, recarga inmediata | ZIP manual por cPanel |

La API debe mantenerse compatible con PHP 7.4 aunque se pruebe con PHP 8.3 en
local.

## Decisiones y límites

- `informacion-negocio/` es la fuente de verdad para contenido comercial.
- No se introducen dependencias de frontend ni proceso de build sin una decisión
  explícita del proyecto.
- Las URL internas no incluyen `.html`; Apache resuelve la extensión de forma
  interna.
- Las fotos se optimizan antes de entrar a `public/img/` para mantener liviano
  el ZIP de despliegue.
- Un error 500 vacío en `/api/*` suele indicar que falta `api/config.php`; un
  500 con JSON suele requerir revisar la conexión de base de datos.

## Verificación operativa

En local, comprobar al menos Inicio, Servicios, Sectores, Blog y el botón de
WhatsApp. Tras publicar, comprobar `GET /api/posts` y que
`/api/whatsapp/ir` redirija a WhatsApp sin revelar datos sensibles en registros
o capturas.
