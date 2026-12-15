<?php

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(
    bool $success,
    string $message,
    int $status = 200,
    array $data = []
): void {

    http_response_code($status);

    echo json_encode(
        array_merge([
            'success' => $success,
            'message' => $message
        ], $data),
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

set_exception_handler(function (Throwable $e): void {

    error_log('Pet Paradise API: ' . $e->getMessage());

    respond(false, 'Something went wrong.', 500);
});

function requireMethod(string $method): void {

    if ($_SERVER['REQUEST_METHOD'] !== $method) {

        header('Allow: ' . $method);

        respond(false, 'Invalid request method.', 405);
    }

    if ($method !== 'GET') {

        if (
            ($_SERVER['HTTP_ORIGIN'] ?? '') !== 'http://localhost' ||
            ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site'
        ) {
            respond(false, 'Request not allowed.', 403);
        }
    }
}

function requireLogin(): int {

    require_once __DIR__ . '/session.php';

    if (
        empty($_SESSION['logged_in']) ||
        empty($_SESSION['user_id'])
    ) {
        respond(false, 'Please sign in first.', 401);
    }

    return (int) $_SESSION['user_id'];
}