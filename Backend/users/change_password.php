<?php

/* PET PARADISE - CHANGE PASSWORD */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

foreach ([
    'current_password',
    'new_password',
    'confirm_password'
] as $field) {

    if (!isset($_POST[$field]) || !is_string($_POST[$field])) {
        respond(false, 'Please fill in all password fields.', 422);
    }
}

$currentPassword = $_POST['current_password'];
$newPassword = $_POST['new_password'];
$confirmPassword = $_POST['confirm_password'];

if (
    mb_strlen($newPassword) < 8 ||
    mb_strlen($newPassword) > 64 ||
    strlen($newPassword) > 72 ||
    strpos($newPassword, "\0") !== false
) {
    respond(false, 'Please choose a valid password of at least 8 characters.', 422);
}

if ($newPassword !== $confirmPassword) {
    respond(false, 'Passwords do not match.', 422);
}

if ($currentPassword === $newPassword) {
    respond(false, 'Choose a different password.', 422);
}

$statement = $pdo->prepare(
    "SELECT password FROM users WHERE id = :id"
);

$statement->execute([
    'id' => $userId
]);

$user = $statement->fetch();

if (
    !$user ||
    !password_verify($currentPassword, $user['password'])
) {
    respond(false, 'Current password is incorrect.', 401);
}

$hashedPassword = password_hash(
    $newPassword,
    PASSWORD_DEFAULT
);

$statement = $pdo->prepare(
    "UPDATE users
     SET password = :password
     WHERE id = :id"
);

$statement->execute([
    'password' => $hashedPassword,
    'id' => $userId
]);

if (!session_regenerate_id(true)) {

    $_SESSION = [];

    session_destroy();

    respond(true, 'Password changed. Please sign in again.', 200, [
        'login_required' => true
    ]);
}

respond(true, 'Password changed successfully.');