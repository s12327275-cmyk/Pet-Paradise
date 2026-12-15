<?php

/* PET PARADISE - USER PROFILE */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$statement = $pdo->prepare(
    "SELECT
        id,
        full_name,
        email,
        phone,
        role,
        created_at
     FROM users
     WHERE id = :id
     LIMIT 1"
);

$statement->execute([
    'id' => $userId
]);

$user = $statement->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    respond(false, 'User not found.', 404);
}

respond(true, 'Profile loaded successfully.', 200, [
    'user' => $user
]);