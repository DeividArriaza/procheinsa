<?php
/**
 * Restablece la contraseña del administrador del blog.
 * SOLO se ejecuta por línea de comandos (SSH); vía web devuelve 404.
 *
 * Uso en el hosting (SSH):
 *   php public_html/api/restablecer-password.php            genera contraseña segura
 *   php public_html/api/restablecer-password.php --elegir   permite escribirla
 *
 * Actualiza el hash directamente en config.php. La contraseña nunca se
 * guarda ni puede descifrarse: si se olvida, se vuelve a ejecutar esto.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

const ITERACIONES = 600000;
$configPath = __DIR__ . '/config.php';

if (!is_writable($configPath)) {
    fwrite(STDERR, "No se puede escribir en $configPath\n");
    exit(1);
}

if (in_array('--elegir', $argv, true)) {
    fwrite(STDOUT, "Nueva contraseña (mínimo 12 caracteres): ");
    $password = trim((string) fgets(STDIN));
    if (strlen($password) < 12) {
        fwrite(STDERR, "Rechazada: use al menos 12 caracteres.\n");
        exit(1);
    }
} else {
    // 16 caracteres sin ambiguos (sin 0/O ni 1/l/I) para dictarla sin errores
    $alfabeto = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
    $password = '';
    for ($i = 0; $i < 16; $i++) {
        $password .= $alfabeto[random_int(0, strlen($alfabeto) - 1)];
    }
}

$salt = random_bytes(16);
$hash = 'pbkdf2:' . ITERACIONES . ':' . bin2hex($salt) . ':'
      . hash_pbkdf2('sha256', $password, $salt, ITERACIONES);

$contenido = (string) file_get_contents($configPath);
$nuevo = preg_replace(
    "#\?: 'pbkdf2:[^']*'#",
    "?: '$hash'",
    $contenido,
    1,
    $n
);
if ($n !== 1) {
    fwrite(STDERR, "No se encontró el hash en config.php\n");
    exit(1);
}
file_put_contents($configPath, $nuevo);

echo "Contraseña restablecida correctamente.\n";
if (!in_array('--elegir', $argv, true)) {
    echo "\n  Nueva contraseña: $password\n\n";
    echo "Guárdela en un gestor de contraseñas: no se puede recuperar,\n";
    echo "solo volver a restablecer con este mismo script.\n";
}
echo "El cambio aplica de inmediato (no hay nada que reiniciar).\n";
