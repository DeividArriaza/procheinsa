#!/usr/bin/env python3
"""Convierte las fotos de producto a WebP listo para el sitio.

Lee los originales de fotos-originales/ y escribe las versiones optimizadas en
public/img/productos/. No modifica los originales.

Uso:
    python3 herramientas/optimizar-fotos.py

Requiere Pillow:
    pip install Pillow
"""

import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Falta Pillow. Instalar con:  pip install Pillow")

RAIZ = Path(__file__).resolve().parent.parent
ORIGENES = RAIZ / "fotos-originales"
DESTINO_IMG = RAIZ / "public" / "img"
DESTINO_PRODUCTOS = DESTINO_IMG / "productos"

# Lado mayor en píxeles. Las tarjetas del sitio son pequeñas; 1200 da margen
# de sobra para pantallas de alta densidad sin inflar el peso del despliegue.
LADO_MAYOR = 1200
CALIDAD = 82

EXTENSIONES = (".jpg", ".jpeg", ".png", ".heic", ".webp", ".JPG", ".JPEG", ".PNG")

ESPERADAS = [
    "iwaki",
    "acquatron",
    "serie-480",
    "serie-600",
    "cilindro-gas",
    *[f"seguridad-{n}" for n in range(1, 6)],
    *[f"accesorios-{n}" for n in range(1, 4)],
]
OPCIONALES = ["rainbow-320", "repuestos"]

ALIAS = {
    "iwaki": ["Iwaki"],
    "acquatron": ["Acquatron"],
    "serie-480": ["serie_480"],
    "serie-600": ["serie_600"],
    "cilindro-gas": ["almacenamiento_gas_cloro"],
    "seguridad-1": ["equipo_seguridad_1"],
    "seguridad-2": ["equipo_seguridad_2"],
    "seguridad-3": ["equipo_segurida _3"],
    "seguridad-4": ["equipo_seguridad_4"],
    "accesorios-1": ["manejo_equipo_accesorios_1"],
    "accesorios-2": ["manejo_equipo_accesorios_2"],
    "accesorios-3": ["manejo_equipo_accesorios_3"],
    "rainbow-320": ["rainbow_serie_320"],
}

# Fotografias editoriales y de catalogo que tambien forman parte del sitio.
# La clave es la ruta de salida relativa a public/img, sin extension.
IMAGENES_SITIO = {
    "empresa/hombre-trabajando": ["hombre_trabajando"],
    "empresa/camiones": ["camiones_llegando"],
    "sectores/bombas-dosificacion": ["fondo_bombas_sistemas_docificacion"],
    "sectores/agroindustria": ["fondo_productos_servicios_agroindustriales"],
    "sectores/municipalidades": ["fondo_productos_servicios_municipalidades"],
    "sectores/colonias-residenciales": ["fondo_productos_servicios_colonias_residenciales"],
    "sectores/productos-infectados": ["productos_infectados"],
    "sectores/productos-desinfectados": ["productos_desinfectados"],
    "productos/hipoclorito-sodio": ["hipoclorito_sodio"],
    "productos/hipoclorito-calcio": ["hipoclorito_calcio"],
    "productos/tricloro": ["tricloro"],
    "productos/sulfatos": ["sulfato_aluminio"],
    "productos/kit-cloro": ["kit_cloro"],
    "productos/quimicos-piscinas": ["productos_quimicos_piscinas"],
}


def buscar_original(nombre):
    for base in [nombre] + ALIAS.get(nombre, []):
        for ext in EXTENSIONES:
            ruta = ORIGENES / f"{base}{ext}"
            if ruta.exists():
                return ruta
    return None


def buscar_por_aliases(nombres):
    for nombre in nombres:
        for ext in EXTENSIONES:
            ruta = ORIGENES / f"{nombre}{ext}"
            if ruta.exists():
                return ruta
    return None


def convertir(origen, destino):
    with Image.open(origen) as img:
        # respeta la orientación EXIF: sin esto, las fotos de teléfono salen giradas
        img = ImageOps.exif_transpose(img)
        img = img.convert("RGB")
        img.thumbnail((LADO_MAYOR, LADO_MAYOR), Image.LANCZOS)
        img.save(destino, "WEBP", quality=CALIDAD, method=6)
    return destino.stat().st_size


def main():
    if not ORIGENES.is_dir():
        sys.exit(f"No existe {ORIGENES}. Ver fotos-originales/LEEME.md")

    DESTINO_PRODUCTOS.mkdir(parents=True, exist_ok=True)

    convertidas, faltantes, total = 0, [], 0

    for nombre in ESPERADAS + OPCIONALES:
        origen = buscar_original(nombre)
        if origen is None:
            if nombre in ESPERADAS:
                faltantes.append(nombre)
            continue
        destino = DESTINO_PRODUCTOS / f"{nombre}.webp"
        peso = convertir(origen, destino)
        total += peso
        convertidas += 1
        print(f"  {origen.name:22} -> {destino.name:22} {peso // 1024:5} KB")

    for salida, nombres in IMAGENES_SITIO.items():
        origen = buscar_por_aliases(nombres)
        if origen is None:
            faltantes.append(nombres[0])
            continue
        destino = DESTINO_IMG / f"{salida}.webp"
        destino.parent.mkdir(parents=True, exist_ok=True)
        peso = convertir(origen, destino)
        total += peso
        convertidas += 1
        print(
            f"  {origen.name:38} -> "
            f"{destino.relative_to(DESTINO_IMG)!s:38} {peso // 1024:5} KB"
        )

    print(f"\n{convertidas} imágenes en {DESTINO_IMG.relative_to(RAIZ)} "
          f"({total // 1024} KB en total)")

    if faltantes:
        print("\nFaltan estos originales (ver fotos-originales/LEEME.md):")
        for nombre in faltantes:
            print(f"  - {nombre}")

    nombres_sitio = {
        nombre for nombres in IMAGENES_SITIO.values() for nombre in nombres
    }
    sobrantes = [
        p.name for p in sorted(ORIGENES.iterdir())
        if (
            p.is_file()
            and p.suffix in EXTENSIONES
            and p.stem not in ESPERADAS + OPCIONALES
            and not any(p.stem in alias for alias in ALIAS.values())
            and p.stem not in nombres_sitio
        )
    ]
    if sobrantes:
        print("\nArchivos con nombre no reconocido (se ignoraron):")
        for nombre in sobrantes:
            print(f"  - {nombre}")


if __name__ == "__main__":
    main()
