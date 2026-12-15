<?php

/* ==========================================
   PET PARADISE - USER REGISTRATION
========================================== */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

/* ==========================================
   JSON RESPONSE FUNCTION
========================================== */

function sendResponse(
    bool $success,
    string $message,
    int $statusCode = 200
): void {

    http_response_code($statusCode);

    echo json_encode([
        'success' => $success,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

/* ==========================================
   ALLOW POST REQUESTS ONLY
========================================== */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    header('Allow: POST');

    sendResponse(
        false,
        'Invalid request method.',
        405
    );
}

/* ==========================================
   BASIC CROSS-ORIGIN PROTECTION
========================================== */

if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {

    sendResponse(
        false,
        'Request not allowed.',
        403
    );
}

if (
    ($_SERVER['HTTP_ORIGIN'] ?? '') !==
    'http://localhost'
) {

    sendResponse(
        false,
        'Invalid request origin.',
        403
    );
}

/* ==========================================
   RECEIVE FORM DATA
========================================== */

$fields = [
    'full_name',
    'email',
    'phone',
    'password',
    'confirm_password'
];

foreach ($fields as $field) {

    if (
        isset($_POST[$field]) &&
        !is_string($_POST[$field])
    ) {

        sendResponse(
            false,
            'Invalid form data.',
            400
        );
    }
}

$fullName = trim($_POST['full_name'] ?? '');

$email = strtolower(
    trim($_POST['email'] ?? '')
);

$phone = trim($_POST['phone'] ?? '');

$password = $_POST['password'] ?? '';

$confirmPassword = $_POST['confirm_password'] ?? '';

/* ==========================================
   VALIDATE REQUIRED FIELDS
========================================== */

if (
    $fullName === '' ||
    $email === '' ||
    $password === '' ||
    $confirmPassword === ''
) {

    sendResponse(
        false,
        'Please fill in all required fields.',
        422
    );
}

/* ==========================================
   VALIDATE FULL NAME
========================================== */

if (
    mb_strlen($fullName, 'UTF-8') < 3 ||
    mb_strlen($fullName, 'UTF-8') > 100
) {

    sendResponse(
        false,
        'Full name must be between 3 and 100 characters.',
        422
    );
}

/* ==========================================
   VALIDATE EMAIL
========================================== */

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255
) {

    sendResponse(
        false,
        'Please enter a valid email address.',
        422
    );
}

/* ==========================================
   VALIDATE PHONE NUMBER
========================================== */

if ($phone !== '') {

    $phoneDigits = preg_replace('/\D/', '', $phone);

    if (
        !preg_match('/^[+\d\s().-]+$/', $phone) ||
        strlen($phoneDigits) < 7 ||
        strlen($phoneDigits) > 15 ||
        strlen($phone) > 20
    ) {

        sendResponse(
            false,
            'Please enter a valid phone number.',
            422
        );
    }

} else {

    $phone = null;
}

/* ==========================================
   VALIDATE PASSWORD
========================================== */

if (mb_strlen($password, 'UTF-8') < 8) {

    sendResponse(
        false,
        'Password must contain at least 8 characters.',
        422
    );
}

if (
    mb_strlen($password, 'UTF-8') > 64 ||
    strlen($password) > 72 ||
    strpos($password, "\0") !== false
) {

    sendResponse(
        false,
        'Invalid password or password is too long.',
        422
    );
}

/* ==========================================
   CONFIRM PASSWORD
========================================== */

if ($password !== $confirmPassword) {

    sendResponse(
        false,
        'Passwords do not match.',
        422
    );
}

/* ==========================================
   DATABASE CONNECTION
========================================== */

require_once __DIR__ . '/../config/database.php';

/* ==========================================
   REGISTER USER
========================================== */

try {

    /* Check if email already exists */

    $checkEmail = $pdo->prepare(
        "SELECT id
         FROM users
         WHERE email = :email
         LIMIT 1"
    );

    $checkEmail->execute([
        'email' => $email
    ]);

    if ($checkEmail->fetch()) {

        sendResponse(
            false,
            'An account with this email already exists.',
            409
        );
    }

    /* Hash password */

    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    /* Insert new user */

    $statement = $pdo->prepare(
        "INSERT INTO users (
            full_name,
            email,
            password,
            phone,
            role
        ) VALUES (
            :full_name,
            :email,
            :password,
            :phone,
            :role
        )"
    );

    $statement->execute([

        'full_name' => $fullName,

        'email' => $email,

        'password' => $hashedPassword,

        'phone' => $phone,

        'role' => 'customer'

    ]);

    /* Registration successful */

    sendResponse(
        true,
        'Welcome to Pet Paradise! Your account has been created successfully.',
        201
    );

} catch (PDOException $e) {

    /* Handle duplicate email */

    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {

        sendResponse(
            false,
            'An account with this email already exists.',
            409
        );
    }

    /* Save technical error in server log */

    error_log(
        'Registration Error: ' . $e->getMessage()
    );

    sendResponse(
        false,
        'Unable to create your account. Please try again later.',
        500
    );

} catch (Throwable $e) {

    error_log(
        'Registration Error: ' . $e->getMessage()
    );

    sendResponse(
        false,
        'Something went wrong. Please try again later.',
        500
    );
}

/* ==========================================
   END OF USER REGISTRATION
========================================== */