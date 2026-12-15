<?php

declare(strict_types=1);

/* ==========================================
   PET PARADISE - API SECURITY
========================================== */

ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');

const APP_ORIGIN = 'http://localhost';


/* ==========================================
   JSON RESPONSE
========================================== */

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
        JSON_UNESCAPED_UNICODE |
        JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}


/* ==========================================
   GLOBAL ERROR HANDLER
========================================== */

set_exception_handler(
    function (Throwable $e): void {

        error_log(
            'Pet Paradise API: ' . $e->getMessage()
        );

        respond(
            false,
            'Something went wrong.',
            500
        );
    }
);


/* ==========================================
   REQUEST METHOD AND CSRF PROTECTION
========================================== */

function requireMethod(string $method): void
{
    if (
        ($_SERVER['REQUEST_METHOD'] ?? '') !== $method
    ) {

        header('Allow: ' . $method);

        respond(
            false,
            'Invalid request method.',
            405
        );
    }

    if (!in_array($method, ['GET', 'HEAD'], true)) {

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

        $fetchSite =
            $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';

        if (
            $origin !== APP_ORIGIN ||
            $fetchSite === 'cross-site'
        ) {

            respond(
                false,
                'Request not allowed.',
                403
            );
        }
    }
}


/* ==========================================
   AUTHENTICATION PROTECTION
========================================== */

function requireLogin(): int
{
    require_once __DIR__ . '/session.php';

    $userId = (int) ($_SESSION['user_id'] ?? 0);

    if (
        empty($_SESSION['logged_in']) ||
        $userId <= 0
    ) {

        respond(
            false,
            'Please sign in first.',
            401
        );
    }

    return $userId;
}
