# Changelog

Este archivo registra cambios relevantes para las entregas del sitio. No
incluye secretos, credenciales ni valores de configuración.

El formato sigue una versión simplificada de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [2026-09-21]

### Agregado

- Sitio organizado bajo `public/`, listo para publicar en el hosting.
- Entorno local con Docker Compose, Apache/PHP y MariaDB.
- API PHP para Blog, administración y asignación de WhatsApp.
- Fotografías optimizadas WebP para productos, equipos, empresa y sectores.
- Documentación de arquitectura, mantenimiento y flujo de fotografías.

### Modificado

- Se integraron fondos fotográficos y una mejor jerarquía visual en Inicio,
  Nosotros, Servicios, Sectores y Blog.
- Se reorganizó la presentación de sectores para separar los casos destacados
  de los sectores adicionales.
- Se documentó el flujo de despliegue manual mediante cPanel y el resguardo de
  `api/config.php`.

### Seguridad

- Se mantiene fuera de Git la configuración sensible de producción y desarrollo.
