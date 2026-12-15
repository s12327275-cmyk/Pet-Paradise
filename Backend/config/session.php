<?php

declare(strict_types=1);

const SESSION_IDLE_TIMEOUT = 1800;
const SESSION_MAX_LIFETIME = 28800;

if (session_status() === PHP_SESSION_NONE) {

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.gc_maxlifetime', '28800');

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
        throw new RuntimeException(
            'Session could not be started.'
        );
    }
}

if (!empty($_SESSION['logged_in'])) {

    $now = time();

    $loginTime = (int) (
        $_SESSION['login_time'] ?? $now
    );

    $lastActivity = (int) (
        $_SESSION['last_activity'] ?? $loginTime
    );

    $idleExpired =
        ($now - $lastActivity) >= SESSION_IDLE_TIMEOUT;

    $lifetimeExpired =
        ($now - $loginTime) >= SESSION_MAX_LIFETIME;

    if ($idleExpired || $lifetimeExpired) {

        $_SESSION = [];

        if (!session_regenerate_id(true)) {
            throw new RuntimeException(
                'Unable to reset expired session.'
            );
        }

    } else {

        $_SESSION['login_time'] = $loginTime;
        $_SESSION['last_activity'] = $now;

    }
}
