<?php

/* ==========================================
   PET PARADISE - CHECK USER SESSION
========================================== */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {

    header('Allow: GET');

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.'
    ]);

    exit;

}

require_once __DIR__ . '/../config/session.php';

/* ==========================================
   CHECK LOGIN STATUS
========================================== */

if (
    !empty($_SESSION['logged_in'])
    &&
    !empty($_SESSION['user_id'])
) {

    echo json_encode([

        'success' => true,

        'logged_in' => true,

        'user' => [

            'id' => $_SESSION['user_id'],

            'full_name' => $_SESSION['full_name'],

            'email' => $_SESSION['email'],

            'role' => $_SESSION['role']

        ]

    ], JSON_UNESCAPED_UNICODE);

} else {

    echo json_encode([

        'success' => true,

        'logged_in' => false,

        'user' => null

    ]);

}

/* ==========================================
   END OF SESSION CHECK
========================================== */