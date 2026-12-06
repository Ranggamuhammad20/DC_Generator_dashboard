<?php
require __DIR__ . '/config.php';

$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
$limit = max(1, min($limit, 500));

try {
    $stmt = db()->query(
        'SELECT id, voltage, current_a, power_w, created_at
         FROM generator_data ORDER BY id DESC LIMIT ' . $limit
    );
    $rows = $stmt->fetchAll();

    foreach ($rows as &$row) {
        $row['id'] = (int)$row['id'];
        $row['voltage'] = (float)$row['voltage'];
        $row['current_a'] = (float)$row['current_a'];
        $row['power_w'] = (float)$row['power_w'];
    }
    echo json_encode(['success' => true, 'data' => $rows]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal mengambil riwayat']);
}
