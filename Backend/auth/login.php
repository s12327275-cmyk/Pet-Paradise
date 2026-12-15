<?php

/* ==========================================
   PET PARADISE - SECURE USER LOGIN
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('POST');

require_once __DIR__ . '/../config/session.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/login_security.php';


/* ==========================================
   RECEIVE LOGIN DATA
========================================== */

if (
    !isset($_POST['email'], $_POST['password']) ||
    !is_string($_POST['email']) ||
    !is_string($_POST['password'])
) {
    respond(false, 'Invalid login data.', 400);
}

$email = strtolower(trim($_POST['email']));
$password = $_POST['password'];


/* ==========================================
   VALIDATE LOGIN DATA
========================================== */

if ($email === '' || $password === '') {
    respond(
        false,
        'Please enter your email and password.',
        422
    );
}

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255
) {
    respond(
        false,
        'Please enter a valid email address.',
        422
    );
}

if (
    strlen($password) > 72 ||
    strpos($password, "\0") !== false
) {
    respond(
        false,
        'Invalid email or password.',
        401
    );
}


/* ==========================================
   DATABASE LOGIN ATTEMPT PROTECTION
========================================== */

if (!checkLoginAttempts($pdo, $email)) {

    header('Retry-After: 300');

    respond(
        false,
        'Too many login attempts. Please try again later.',
        429
    );
}


/* ==========================================
   FIND USER
========================================== */

$statement = $pdo->prepare("
    SELECT
        id,
        full_name,
        email,
        password,
        role
    FROM users
    WHERE email = :email
    LIMIT 1
");

$statement->execute([
    'email' => $email
]);

$user = $statement->fetch(PDO::FETCH_ASSOC);


/* ==========================================
   VERIFY PASSWORD
========================================== */

$hash = $user
    ? $user['password']
    : '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';

$passwordIsValid = password_verify(
    $password,
    $hash
);

if (!$user || !$passwordIsValid) {

    recordFailedLogin($pdo, $email);

    respond(
        false,
        'Incorrect email or password. Please try again.',
        401
    );
}


/* ==========================================
   UPDATE PASSWORD HASH IF REQUIRED
========================================== */

if (
    password_needs_rehash(
        $user['password'],
        PASSWORD_DEFAULT
    )
) {

    $newHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $statement = $pdo->prepare("
        UPDATE users
        SET password = ?
        WHERE id = ?
        AND password = ?
    ");

    $statement->execute([
        $newHash,
        $user['id'],
        $user['password']
    ]);
}


/* ==========================================
   CLEAR FAILED LOGIN ATTEMPTS
========================================== */

clearLoginAttempts($pdo, $email);


/* ==========================================
   CREATE SECURE USER SESSION
========================================== */

if (!session_regenerate_id(true)) {

    throw new RuntimeException(
        'Unable to regenerate session ID.'
    );
}

$now = time();

$_SESSION = [

    'user_id' => (int) $user['id'],

    'full_name' => $user['full_name'],

    'email' => $user['email'],

    'role' => $user['role'],

    'logged_in' => true,

    'login_time' => $now,

    'last_activity' => $now

];

session_write_close();


/* ==========================================
   SUCCESS RESPONSE
========================================== */

respond(
    true,
    'Welcome back, ' . $user['full_name'] . '!',
    200,
    [
        'user' => [
            'id' => (int) $user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'role' => $user['role']
        ]
    ]
);


/* ==========================================
   END OF SECURE USER LOGIN
========================================== */