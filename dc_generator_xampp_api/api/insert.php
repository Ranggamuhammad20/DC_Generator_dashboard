<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Gunakan HTTP POST']);
    exit;
}
requireApiKey();

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'JSON tidak valid']);
    exit;
}

$voltage = $payload['voltage'] ?? null;
$current = $payload['current'] ?? null; // Ampere, bukan mA
$power = $payload['power'] ?? null;

if (!is_numeric($voltage) || !is_numeric($current)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'voltage dan current wajib berupa angka']);
    exit;
}

$voltage = (float)$voltage;
$current = (float)$current;
$power = is_numeric($power) ? (float)$power : $voltage * $current;

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'INSERT INTO generator_data (voltage, current_a, power_w) VALUES (?, ?, ?)'
    );
    $stmt->execute([$voltage, $current, $power]);
    echo json_encode([
        'success' => true,
        'message' => 'Data berhasil disimpan',
        'id' => (int)$pdo->lastInsertId()
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal menyimpan data']);
}
