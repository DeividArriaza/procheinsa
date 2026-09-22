# Fotos originales — colocar aquí

Deje en esta carpeta las fotos **tal como salen de la cámara o del teléfono**,
sin recortar ni comprimir. De aquí se generan solas las versiones optimizadas
que van al sitio.

Esta carpeta **no se sube al hosting** y **no entra en git** (está en
`.gitignore`), así que no importa que las fotos pesen varios MB cada una.

## Cómo nombrar los archivos

El nombre manda: el script busca exactamente estos nombres. La extensión puede
ser `.jpg`, `.jpeg`, `.png`, `.heic` o `.webp` — eso no importa, solo el nombre.

| Archivo a dejar aquí | Qué foto es |
|---|---|
| `iwaki` | Bomba dosificadora Iwaki |
| `acquatron` | Equipo dosificador AcQuatron |
| `serie-480` | Dosificador de gas cloro Advance Serie 480 |
| `serie-600` | Dosificador de gas cloro Advance Serie 600 |
| `cilindro-gas` | Cilindro para almacenamiento de gas cloro |
| `seguridad-1` … `seguridad-5` | Equipo básico para su seguridad (5 fotos) |
| `accesorios-1` … `accesorios-3` | Equipo para manejo de equipos y accesorios (3 fotos) |
| `rainbow-320` | Clorinador de pastillas Rainbow Serie 320 |

También se procesan estas fotografías editoriales y de catálogo:

| Archivo a dejar aquí | Qué foto es |
|---|---|
| `hombre_trabajando` | Operario para el fondo de Inicio |
| `camiones_llegando` | Flota de distribución |
| `fondo_bombas_sistemas_docificacion` | Arte de bombas y sistemas de dosificación |
| `fondo_productos_servicios_agroindustriales` | Arte del sector agroindustrial |
| `fondo_productos_servicios_municipalidades` | Arte del sector municipal |
| `fondo_productos_servicios_colonias_residenciales` | Arte de colonias y residenciales |
| `productos_infectados` / `productos_desinfectados` | Comparación de agroindustria |
| `hipoclorito_sodio` / `hipoclorito_calcio` | Productos químicos |
| `tricloro` / `sulfato_aluminio` | Productos químicos |
| `kit_cloro` / `productos_quimicos_piscinas` | Kit y productos para piscinas |

Ejemplo: `iwaki.jpg`, `seguridad-1.jpg`, `seguridad-2.jpg`, … `accesorios-3.png`.

Los números van **sin ceros a la izquierda**: `seguridad-1`, no `seguridad-01`.
El orden de los números es el orden en que se mostrarán en la galería.

## Pendientes

Faltan dos fotos para completar todo el material esperado. Si aparecen, los
nombres serían:

| Archivo | Qué foto sería |
|---|---|
| `seguridad-5` | Quinta foto del equipo básico de seguridad |
| `repuestos` | Stock de repuestos para equipos dosificadores |

Mientras no existan, la galería de seguridad muestra cuatro fotos y la tarjeta
de repuestos se queda solo con texto. El diseño contempla ambos casos.

## Después de dejar las fotos

Avísele al desarrollador, o ejecute:

```bash
python3 herramientas/optimizar-fotos.py
```

El script convierte todo a WebP redimensionado y lo deja en las carpetas
`public/img/productos/`, `public/img/empresa/` y `public/img/sectores/`, que son
las que sí van al sitio. No modifica los originales.
