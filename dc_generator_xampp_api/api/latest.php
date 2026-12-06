<?php
require __DIR__ . '/config.php';

try {
    $stmt = db()->query(
        'SELECT voltage, current_a, power_w, created_at
         FROM generator_data ORDER BY id DESC LIMIT 1'
    );
    $row = $stmt->fetch();

    if (!$row) {
        echo json_encode(['success' => true, 'data' => null, 'message' => 'Belum ada data']);
        exit;
    }

    // Bentuk current_mA didukung oleh app.js dashboard saat ini.
    echo json_encode([
        'success' => true,
        'data' => [
            'voltage' => (float)$row['voltage'],
            'current_mA' => (float)$row['current_a'] * 1000,
            'power' => (float)$row['power_w'],
            'created_at' => $row['created_at']
        ]
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal mengambil data']);
}
