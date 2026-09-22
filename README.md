# Procheinsa

Repositorio del sitio corporativo de Procheinsa, Guatemala. Esta guía está
dirigida a la persona técnica que vaya a mantener, revisar o preparar una
entrega del sitio.

## Inicio rápido

```bash
cp .env.example .env
# Completar las variables locales de .env
docker compose up -d --build
```

Abra `http://localhost:8793`. La carpeta `public/` está montada como volumen:
edite y recargue el navegador; no hay compilación de frontend.

## Estructura esencial

- `public/`: sitio que se publica, incluyendo la API PHP.
- `informacion-negocio/`: fuente de verdad de textos y datos comerciales.
- `fotos-originales/`: originales del cliente; no se suben ni se versionan.
- `herramientas/optimizar-fotos.py`: genera los WebP que sí se publican.
- `public/api/config.php`: configuración sensible local y de producción; no se
  versiona.

## Documentación

| Documento | Para quién | Contenido |
|---|---|---|
| `AGENTS.md` | Mantenimiento técnico | Reglas operativas y de contenido del repositorio |
| `ARCHITECTURE.md` | Desarrollo y despliegue | Componentes, entornos, API y publicación por cPanel |
| `como-usar-el-blog/MANUAL-ADMIN.md` | Personal de Procheinsa | Uso del Blog, administración y tareas habituales |
| `CHANGELOG.md` | Equipo del proyecto | Historial de cambios relevantes por entrega |

## Preparar una entrega

El hosting no despliega automáticamente. Se comprime el contenido de `public/`
y una persona lo sube y extrae en `public_html/` mediante cPanel:

```bash
cd public && zip -r ../procheinsa-sitio.zip .
cd .. && zip -T procheinsa-sitio.zip
```

El ZIP queda excluido de Git. Debe incluir ambos `.htaccess` y
`api/config.php`, siempre que la copia local sea la vigente. Si se excluye,
debe subirse aparte inmediatamente después de extraer el ZIP.

No suba a Git `.env`, `public/api/config.php`, fotos originales ni archivos
ZIP de despliegue.
