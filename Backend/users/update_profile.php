<?php

/* PET PARADISE - UPDATE PROFILE */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

foreach (['full_name', 'email', 'phone'] as $field) {

    if (!isset($_POST[$field]) || !is_string($_POST[$field])) {
        respond(false, 'Invalid profile data.', 400);
    }
}

$fullName = trim($_POST['full_name']);
$email = strtolower(trim($_POST['email']));
$phone = trim($_POST['phone']);

if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 100) {
    respond(false, 'Please enter a valid full name.', 422);
}

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255
) {
    respond(false, 'Please enter a valid email.', 422);
}

if (
    $phone !== '' &&
    !preg_match('/^[0-9+\s()-]{7,20}$/', $phone)
) {
    respond(false, 'Please enter a valid phone number.', 422);
}

/* Check current email */

$statement = $pdo->prepare(
    "SELECT email, password FROM users WHERE id = :id"
);

$statement->execute(['id' => $userId]);

$user = $statement->fetch();

if (!$user) {
    respond(false, 'User not found.', 404);
}

/* Require password when changing email */

if ($email !== $user['email']) {

    $currentPassword = $_POST['current_password'] ?? '';

    if (
        !is_string($currentPassword) ||
        !password_verify($currentPassword, $user['password'])
    ) {
        respond(false, 'Enter your current password to change your email.', 422);
    }
}

/* Check duplicate email */

$statement = $pdo->prepare(
    "SELECT id FROM users
     WHERE email = :email AND id != :id
     LIMIT 1"
);

$statement->execute([
    'email' => $email,
    'id' => $userId
]);

if ($statement->fetch()) {
    respond(false, 'This email is already registered.', 409);
}

/* Update user */

try {

    $statement = $pdo->prepare(
        "UPDATE users
         SET full_name = :full_name,
             email = :email,
             phone = :phone
         WHERE id = :id"
    );

    $statement->execute([
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone === '' ? null : $phone,
        'id' => $userId
    ]);

} catch (PDOException $e) {

    if (($e->errorInfo[1] ?? null) == 1062) {
        respond(false, 'This email is already registered.', 409);
    }

    throw $e;
}

$_SESSION['full_name'] = $fullName;
$_SESSION['email'] = $email;

respond(true, 'Your profile has been updated.');