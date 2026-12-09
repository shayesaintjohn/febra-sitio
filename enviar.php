<?php
/* ==========================================================================
   FEBRA — receptor de formularios (Distribuidores y Garantías).
   Envía cada solicitud por correo. Requiere hosting con PHP y la función mail()
   (cPanel / Hostinger / GoDaddy, etc. la traen activada).
   Si el hosting no tiene PHP, en assets/js/config.js usa formEndpoint: '' (WhatsApp)
   o la URL de un servicio como Formspree.
   ========================================================================== */

$DESTINO   = 'clientes@grupofebra.com';        // quién recibe las solicitudes
$REMITENTE = 'no-responder@grupofebra.com';    // debe ser un correo de su dominio
$MAX_MB    = 8;                                // tamaño máximo de imagen adjunta

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
    exit;
}
// Campo trampa anti-spam: los humanos no lo llenan
if (!empty($_POST['_gotcha'])) {
    echo json_encode(['ok' => true]);
    exit;
}

// Compatible con PHP 5.6 (versión configurada en el hosting): sin operador ??
function campo($n) { return isset($_POST[$n]) ? (string) $_POST[$n] : ''; }

$tipo = campo('_formulario') === 'garantia' ? 'garantia' : 'distribuidores';
$asunto = $tipo === 'garantia' ? 'Nuevo reporte de garantía' : 'Nueva solicitud de distribuidor';

$etiquetas = [
    'nombre_completo' => 'Nombre completo', 'empresa' => 'Empresa / Razón social', 'ciudad' => 'Ciudad',
    'estado' => 'Estado', 'pais' => 'País', 'telefono' => 'Teléfono', 'email' => 'Email',
    'giro' => 'Giro / Tipo de negocio', 'canales_venta' => 'Canales de venta',
    'volumen_estimado' => 'Volumen estimado mensual', 'comentarios' => 'Comentarios',
    'nombre' => 'Nombre', 'correo' => 'Correo', 'producto_sku' => 'Producto / SKU', 'descripcion' => 'Descripción',
];
$requeridos = $tipo === 'garantia' ? ['nombre', 'telefono'] : ['nombre_completo', 'telefono', 'email'];

$lineas = [];
foreach ($etiquetas as $campo => $etiqueta) {
    if (!isset($_POST[$campo])) continue;
    $valor = trim(strip_tags((string) $_POST[$campo]));
    if ($valor === '') continue;
    $lineas[] = $etiqueta . ': ' . $valor;
}
foreach ($requeridos as $r) {
    if (trim(campo($r)) === '') {
        http_response_code(422);
        echo json_encode(['ok' => false, 'error' => 'Falta el campo ' . (isset($etiquetas[$r]) ? $etiquetas[$r] : $r)]);
        exit;
    }
}

$cuerpo = $asunto . "\n" . str_repeat('-', 40) . "\n" . implode("\n", $lineas)
        . "\n\nEnviado desde www.grupofebra.com el " . date('d/m/Y H:i') . "\n";
$responder = filter_var(campo('email') !== '' ? campo('email') : campo('correo'), FILTER_VALIDATE_EMAIL);

$headers = ['From: FEBRA Web <' . $REMITENTE . '>', 'MIME-Version: 1.0'];
if ($responder) $headers[] = 'Reply-To: ' . $responder;

$adjunto = isset($_FILES['imagen']) ? $_FILES['imagen'] : null;
if ($adjunto && $adjunto['error'] === UPLOAD_ERR_OK && $adjunto['size'] <= $MAX_MB * 1024 * 1024
    && preg_match('/^image\//', (string) mime_content_type($adjunto['tmp_name']))) {
    $limite = 'febra_' . md5(uniqid('', true));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $limite . '"';
    $nombreArchivo = preg_replace('/[^A-Za-z0-9._-]/', '_', basename($adjunto['name']));
    $mensaje = "--$limite\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" . $cuerpo . "\r\n"
             . "--$limite\r\nContent-Type: " . mime_content_type($adjunto['tmp_name']) . "; name=\"$nombreArchivo\"\r\n"
             . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$nombreArchivo\"\r\n\r\n"
             . chunk_split(base64_encode(file_get_contents($adjunto['tmp_name']))) . "--$limite--";
} else {
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $mensaje = $cuerpo;
}

$ok = mail($DESTINO, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $mensaje, implode("\r\n", $headers));
http_response_code($ok ? 200 : 500);
echo json_encode(['ok' => $ok]);
