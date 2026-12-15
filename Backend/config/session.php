<?php

/* ==========================================
   PET PARADISE - SESSION CONFIGURATION
========================================== */

declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');

    $isHttps = !empty($_SERVER['HTTPS'])
        && $_SERVER['HTTPS'] !== 'off';

    session_name('PET_PARADISE_SESSION');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/Pet-Paradise/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);

    if (!session_start()) {
        throw new RuntimeException('Session could not be started.');
    }
}

/* ==========================================
   END OF SESSION CONFIGURATION
========================================== */