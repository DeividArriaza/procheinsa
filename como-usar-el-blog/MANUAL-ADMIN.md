# Manual del administrador — Sitio web Procheinsa

Guía para el personal de Procheinsa que administra el sitio y su blog.
El sitio corre en hosting compartido con cPanel, Apache, PHP y MySQL.

## 1. Acceso al panel del blog

- **URL:** `https://procheinsa.com/admin` (también hay un enlace discreto
  "Acceso de administrador" al final de la página del Blog).
- **Usuario:** `admin`
- **Contraseña:** se entrega por separado en el acta de entrega.
  Guárdela en un gestor de contraseñas.

Tras 5 intentos fallidos de acceso, el sistema se bloquea 5 minutos por
seguridad.

## 2. Publicar una entrada

1. Entrar al panel e iniciar sesión.
2. Llenar el formulario **"Publicar en el blog"**:
   - **Título** (obligatorio).
   - **Categoría** (ej.: Tips técnicos, Equipos, Normativa).
   - **Resumen**: texto corto que aparece en la lista del blog y en el inicio.
   - **Contenido**: el artículo completo; separe los párrafos con una
     línea en blanco.
3. Pulsar **Publicar entrada**. Aparece de inmediato en el Blog y, si es
   de las 2 más recientes, en la página de inicio.

## 3. Eliminar una entrada

En el panel, en **"Entradas publicadas"**, pulsar **Eliminar** junto a la
entrada. Se pide confirmación; la acción no se puede deshacer.

## 4. Botón de WhatsApp (reparto entre asesoras)

El botón verde flotante reparte los chats entre las asesoras de ventas:

- A cada **visitante nuevo** se le asigna una asesora de forma alternada
  (reparto exacto 50/50) y su navegador la recuerda durante 1 año: ese
  cliente siempre chateará con la misma asesora.
- El chat se abre con un **mensaje predefinido** para que la asesora sepa
  que el contacto viene del sitio web.
- En el panel `/admin`, sección **"Reparto entre asesoras"**, se ve cuántos
  visitantes y clics lleva cada una.

Para cambiar números, nombres o el mensaje: editar `whatsapp_asesoras` y
`whatsapp_mensaje` en `public_html/api/config.php`.

## 5. ¿Olvidó la contraseña?

La contraseña no se puede "recuperar" (el servidor solo guarda una versión
cifrada de una sola vía). Se **restablece** por SSH (panel del hosting →
Seguridad → Acceso SSH):

```bash
php public_html/api/restablecer-password.php            # genera una nueva y la muestra
php public_html/api/restablecer-password.php --elegir   # usted la escribe (mínimo 12 caracteres)
```

El cambio aplica de inmediato. Quien tenga acceso al hosting tiene, por
diseño, el control total del panel.

## 6. Instalación en el hosting (primera vez)

1. **Base de datos:** en cPanel → *Bases de datos MySQL*, crear una base y un
   usuario con todos los permisos. Anotar nombre de la base, usuario y
   contraseña.
2. **Subir archivos:** copiar todo el contenido de la carpeta `public/` del
   proyecto (incluidos `.htaccess` y la carpeta `api/`) dentro de
   `public_html/`, con el *Administrador de archivos* de cPanel o por FTP.
3. **Configurar:** editar `public_html/api/config.php` y reemplazar los
   valores `CAMBIAR-...` con los datos de la base del paso 1.
   Las tablas se crean solas en el primer uso.
4. **HTTPS:** cPanel → *SSL/TLS*: activar el certificado para el dominio
   (normalmente ya viene activo).
5. **Contraseña del administrador:** ejecutar el script de la sección 5 por
   SSH para fijar la contraseña definitiva.
6. Probar: abrir `https://procheinsa.com/admin`, iniciar sesión, publicar
   una entrada de prueba y eliminarla.

**En actualizaciones posteriores:** subir y extraer el ZIP preparado desde
`public/` dentro de `public_html/`. El archivo `api/config.php` debe quedar en
el servidor después de cada actualización: incluya la copia local solo si es la
vigente, o súbala aparte inmediatamente después de extraer el ZIP. Excluirla
del ZIP sin subirla aparte deja la API fuera de servicio.

## 7. Respaldo del blog

Las entradas viven en la base MySQL. Respaldo: cPanel → *phpMyAdmin* →
seleccionar la base → **Exportar** (formato SQL). Para restaurar: **Importar**
ese archivo en la misma pantalla. Revise también las copias disponibles en
*Copias de seguridad* de cPanel.

## 8. Desarrollo local (para el proveedor / mantenimiento)

El repositorio incluye un entorno Docker espejo del hosting (PHP 8.3 +
Apache + MariaDB), útil para probar cambios sin tocar producción:

```bash
cp .env.example .env    # y completar valores (solo la primera vez)
docker compose up -d --build
# sitio en http://localhost:8793 — misma estructura que public_html
```

Los secretos locales viven en `.env` (excluido de git); producción no usa
Docker ni `.env`, solo `api/config.php`.
