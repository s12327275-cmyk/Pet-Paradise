<?php

declare(strict_types=1);

/* ==========================================
   PET PARADISE - ADMIN PROTECTION
========================================== */

require_once __DIR__ . '/api.php';
require_once __DIR__ . '/database.php';

function requireAdmin(): int
{
    global $pdo;

    $userId = requireLogin();

    $statement = $pdo->prepare("
        SELECT id, role
        FROM users
        WHERE id = ?
        LIMIT 1
    ");

    $statement->execute([$userId]);

    $user = $statement->fetch();

    if (!$user) {

        respond(
            false,
            'Account not found.',
            401
        );
    }

    if ($user['role'] !== 'admin') {

        respond(
            false,
            'Access denied. Admin privileges required.',
            403
        );
    }

    return (int) $user['id'];
}
