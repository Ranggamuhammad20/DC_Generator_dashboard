<?php
// Sesuaikan jika username/password MySQL XAMPP Anda berbeda.
$DB_HOST = '127.0.0.1';
$DB_NAME = 'dc_generator';
$DB_USER = 'root';
$DB_PASS = ''; // Default XAMPP biasanya kosong.

// Ganti dengan token acak milik Anda. Samakan dengan ESP32.
define('API_KEY', 'DC_Generator_API-EAS_2026');

header('Content-Type: application/json; charset=utf-8');

function db(): PDO
{
    global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
    return new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
}

function requireApiKey(): void
{
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $provided = $headers['X-API-Key'] ?? $headers['x-api-key'] ?? '';
    if (!hash_equals(API_KEY, (string)$provided)) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'API key tidak valid']);
        exit;
    }
}
