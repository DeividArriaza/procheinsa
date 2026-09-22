<?php
/**
 * Procheinsa — API del blog con panel de administración (PHP + MySQL).
 * Lectura pública; crear y eliminar exigen sesión de administrador.
 * Mismas rutas que la versión original: /api/posts, /api/login, etc.
 */
declare(strict_types=1);

$config = require __DIR__ . '/config.php';

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => $config['cookie_secure'],
]);
session_name('procheinsa_sesion');
session_start();

header('Content-Type: application/json; charset=utf-8');

const LIMITES = ['titulo' => 160, 'categoria' => 40, 'resumen' => 300, 'contenido' => 20000];
const MAX_FALLOS = 5;
const SEGUNDOS_BLOQUEO = 300;

function db(array $config): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO($config['db_dsn'], $config['db_user'], $config['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $pdo->exec("CREATE TABLE IF NOT EXISTS posts (
            id        VARCHAR(16) PRIMARY KEY,
            titulo    VARCHAR(160) NOT NULL,
            categoria VARCHAR(40)  NOT NULL DEFAULT '',
            resumen   VARCHAR(300) NOT NULL DEFAULT '',
            contenido TEXT         NOT NULL,
            fecha     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo->exec("CREATE TABLE IF NOT EXISTS login_intentos (
            ip              VARCHAR(45) PRIMARY KEY,
            fallos          INT NOT NULL DEFAULT 0,
            bloqueado_hasta INT NOT NULL DEFAULT 0
        )");
        $pdo->exec("CREATE TABLE IF NOT EXISTS wa_contadores (
            asesora      TINYINT PRIMARY KEY,
            nombre       VARCHAR(60) NOT NULL,
            asignaciones INT NOT NULL DEFAULT 0,
            clics        INT NOT NULL DEFAULT 0
        )");
    }
    return $pdo;
}

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function cuerpo(): array
{
    $datos = json_decode((string) file_get_contents('php://input'), true);
    return is_array($datos) ? $datos : [];
}

function post_a_json(array $fila): array
{
    return [
        'id' => $fila['id'],
        'titulo' => $fila['titulo'],
        'categoria' => $fila['categoria'],
        'resumen' => $fila['resumen'],
        'contenido' => $fila['contenido'],
        'fecha' => (new DateTime($fila['fecha']))->format(DATE_ATOM),
    ];
}

function verificar_password(string $password, string $guardado): bool
{
    $partes = explode(':', $guardado);          // pbkdf2:<iteraciones>:<salt hex>:<hash hex>
    if (count($partes) !== 4) {
        return false;
    }
    [, $iteraciones, $salt, $esperado] = $partes;
    $dk = hash_pbkdf2('sha256', $password, (string) hex2bin($salt), (int) $iteraciones);
    return hash_equals($esperado, $dk);
}

function exigir_admin(): void
{
    if (empty($_SESSION['admin'])) {
        responder(401, ['error' => 'Sesión no autorizada']);
    }
}

$metodo = $_SERVER['REQUEST_METHOD'];
$ruta = trim(preg_replace('#^.*/api/?#', '', (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/');

try {
    if ($metodo === 'GET' && $ruta === 'posts') {
        $filas = db($config)->query('SELECT * FROM posts ORDER BY fecha DESC, id DESC')->fetchAll();
        responder(200, array_map('post_a_json', $filas));
    }

    if ($metodo === 'GET' && preg_match('#^posts/([a-f0-9]{1,16})$#', $ruta, $m)) {
        $q = db($config)->prepare('SELECT * FROM posts WHERE id = ?');
        $q->execute([$m[1]]);
        $fila = $q->fetch();
        $fila ? responder(200, post_a_json($fila)) : responder(404, ['error' => 'No existe la entrada']);
    }

    if ($metodo === 'GET' && $ruta === 'session') {
        responder(200, ['admin' => !empty($_SESSION['admin'])]);
    }

    if ($metodo === 'POST' && $ruta === 'login') {
        $pdo = db($config);
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'desconocida';
        $q = $pdo->prepare('SELECT fallos, bloqueado_hasta FROM login_intentos WHERE ip = ?');
        $q->execute([$ip]);
        $intentos = $q->fetch();
        if ($intentos && (int) $intentos['bloqueado_hasta'] > time()) {
            responder(429, ['error' => 'Demasiados intentos. Espere unos minutos.']);
        }

        $datos = cuerpo();
        $usuarioOk = hash_equals($config['admin_user'], (string) ($datos['usuario'] ?? ''));
        $passOk = verificar_password((string) ($datos['password'] ?? ''), $config['admin_password_hash']);
        if ($usuarioOk && $passOk) {
            $pdo->prepare('DELETE FROM login_intentos WHERE ip = ?')->execute([$ip]);
            session_regenerate_id(true);
            $_SESSION['admin'] = true;
            responder(200, ['ok' => true]);
        }

        $fallos = ($intentos ? (int) $intentos['fallos'] : 0) + 1;
        $bloqueadoHasta = 0;
        if ($fallos >= MAX_FALLOS) {
            $bloqueadoHasta = time() + SEGUNDOS_BLOQUEO;
            $fallos = 0;
        }
        $pdo->prepare('INSERT INTO login_intentos (ip, fallos, bloqueado_hasta) VALUES (?, ?, ?)
                       ON DUPLICATE KEY UPDATE fallos = VALUES(fallos), bloqueado_hasta = VALUES(bloqueado_hasta)')
            ->execute([$ip, $fallos, $bloqueadoHasta]);
        responder(401, ['error' => 'Usuario o contraseña incorrectos']);
    }

    if ($metodo === 'POST' && $ruta === 'logout') {
        $_SESSION = [];
        session_destroy();
        responder(200, ['ok' => true]);
    }

    if ($metodo === 'POST' && $ruta === 'posts') {
        exigir_admin();
        $datos = cuerpo();
        $post = [];
        foreach (LIMITES as $campo => $limite) {
            $valor = trim((string) ($datos[$campo] ?? ''));
            if (mb_strlen($valor) > $limite) {
                responder(400, ['error' => "'$campo' supera el máximo de $limite caracteres"]);
            }
            $post[$campo] = $valor;
        }
        if ($post['titulo'] === '') {
            responder(400, ['error' => 'El título es obligatorio']);
        }
        $id = bin2hex(random_bytes(6));
        db($config)->prepare('INSERT INTO posts (id, titulo, categoria, resumen, contenido) VALUES (?, ?, ?, ?, ?)')
            ->execute([$id, $post['titulo'], $post['categoria'], $post['resumen'], $post['contenido']]);
        responder(201, ['ok' => true, 'id' => $id]);
    }

    if ($metodo === 'DELETE' && preg_match('#^posts/([a-f0-9]{1,16})$#', $ruta, $m)) {
        exigir_admin();
        $q = db($config)->prepare('DELETE FROM posts WHERE id = ?');
        $q->execute([$m[1]]);
        $q->rowCount() > 0 ? responder(200, ['ok' => true]) : responder(404, ['error' => 'No existe la entrada']);
    }

    if ($metodo === 'GET' && $ruta === 'whatsapp/ir') {
        $pdo = db($config);
        // sembrar/actualizar asesoras desde la configuración
        $sem = $pdo->prepare('INSERT INTO wa_contadores (asesora, nombre) VALUES (?, ?)
                              ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)');
        foreach ($config['whatsapp_asesoras'] as $id => $a) {
            $sem->execute([$id, $a['nombre']]);
        }

        $asesora = (int) ($_COOKIE['wa_asesora'] ?? 0);
        if (!isset($config['whatsapp_asesoras'][$asesora])) {
            // visitante nuevo: asignar alternando estrictamente (la de menos asignaciones)
            $asesora = (int) $pdo->query('SELECT asesora FROM wa_contadores ORDER BY asignaciones ASC, asesora ASC LIMIT 1')
                ->fetchColumn();
            $pdo->prepare('UPDATE wa_contadores SET asignaciones = asignaciones + 1 WHERE asesora = ?')
                ->execute([$asesora]);
            setcookie('wa_asesora', (string) $asesora, [
                'expires' => time() + 31536000,   // 1 año: siempre con la misma asesora
                'path' => '/',
                'samesite' => 'Lax',
                'secure' => $config['cookie_secure'],
            ]);
        }
        $pdo->prepare('UPDATE wa_contadores SET clics = clics + 1 WHERE asesora = ?')->execute([$asesora]);

        $destino = 'https://wa.me/' . $config['whatsapp_asesoras'][$asesora]['numero']
                 . '?text=' . rawurlencode($config['whatsapp_mensaje']);
        header('Location: ' . $destino, true, 302);
        exit;
    }

    if ($metodo === 'GET' && $ruta === 'whatsapp/stats') {
        exigir_admin();
        $pdo = db($config);
        $sem = $pdo->prepare('INSERT INTO wa_contadores (asesora, nombre) VALUES (?, ?)
                              ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)');
        foreach ($config['whatsapp_asesoras'] as $id => $a) {
            $sem->execute([$id, $a['nombre']]);
        }
        $filas = $pdo->query('SELECT asesora, nombre, asignaciones, clics FROM wa_contadores ORDER BY asesora')->fetchAll();
        responder(200, $filas);
    }

    responder(404, ['error' => 'Ruta no encontrada']);
} catch (Throwable $e) {
    responder(500, ['error' => 'Error interno del servidor']);
}
