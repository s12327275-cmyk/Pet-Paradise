<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

requireMethod('GET');

requireAdmin();

$users = $pdo->query(

    "SELECT
        id,
        full_name,
        email,
        phone,
        role,
        created_at
     FROM users
     ORDER BY id DESC"

)->fetchAll();

respond(true, 'Users loaded successfully.', 200, [

    'total' => count($users),

    'users' => $users

]);