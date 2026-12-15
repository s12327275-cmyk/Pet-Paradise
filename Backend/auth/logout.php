<?php

/* PET PARADISE - LOGOUT */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

require_once dirname(__DIR__) . '/config/session.php';

$_SESSION = [];

if (ini_get('session.use_cookies')) {

    $params = session_get_cookie_params();

    setcookie(session_name(), '', [
        'expires' => time() - 3600,
        'path' => $params['path'],
        'domain' => $params['domain'],
        'secure' => $params['secure'],
        'httponly' => $params['httponly'],
        'samesite' => 'Lax'
    ]);
}

if (!session_destroy()) {
    respond(false, 'Unable to sign out.', 500);
}

respond(true, 'Signed out successfully.');