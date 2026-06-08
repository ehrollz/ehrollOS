<?php
/**
 * Optional server-side session helper for OS Fusion.
 * Usage: include and call osfusion_validate_password($input)
 */
session_start();

function osfusion_validate_password(string $password): bool {
    $correct = 'osfusion';
    if ($password === $correct) {
        $_SESSION['osfusion_authenticated'] = true;
        $_SESSION['osfusion_time'] = time();
        return true;
    }
    return false;
}

function osfusion_is_authenticated(): bool {
    return !empty($_SESSION['osfusion_authenticated']);
}

// Simple JSON API: POST { "password": "..." }
if ($_SERVER['REQUEST_METHOD'] === 'POST' && strpos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false) {
    header('Content-Type: application/json');
    $data = json_decode(file_get_contents('php://input'), true);
    $ok = osfusion_validate_password($data['password'] ?? '');
    echo json_encode(['success' => $ok]);
    exit;
}
