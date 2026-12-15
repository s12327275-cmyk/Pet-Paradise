<?php

/* ==========================================
   PET PARADISE - USER LOGIN
========================================== */

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');


/* ==========================================
   DEVELOPMENT MODE
========================================== */

// Local development only.
// Change to false before deployment.

const DEVELOPMENT_MODE = true;


/* ==========================================
   JSON RESPONSE
========================================== */

function sendResponse(
    bool $success,
    string $message,
    int $statusCode = 200,
    array $data = []
): void {

    http_response_code($statusCode);

    echo json_encode(
        array_merge([
            'success' => $success,
            'message' => $message
        ], $data),
        JSON_UNESCAPED_UNICODE
    );

    exit;
}


/* ==========================================
   REQUEST METHOD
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
   REQUEST PROTECTION
========================================== */

if (
    ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site' ||
    ($_SERVER['HTTP_ORIGIN'] ?? '') !== 'http://localhost'
) {

    sendResponse(
        false,
        'Request not allowed.',
        403
    );
}


/* ==========================================
   RECEIVE LOGIN DATA
========================================== */

if (
    !isset($_POST['email'], $_POST['password']) ||
    !is_string($_POST['email']) ||
    !is_string($_POST['password'])
) {

    sendResponse(
        false,
        'Invalid login data.',
        400
    );
}

$email = strtolower(trim($_POST['email']));
$password = $_POST['password'];


/* ==========================================
   VALIDATE LOGIN DATA
========================================== */

if ($email === '' || $password === '') {

    sendResponse(
        false,
        'Please enter your email and password.',
        422
    );
}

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

if (
    strlen($password) > 72 ||
    strpos($password, "\0") !== false
) {

    sendResponse(
        false,
        'Invalid email or password.',
        401
    );
}


/* ==========================================
   LOGIN PROCESS
========================================== */

try {

    /* Configuration files */

    $configPath = dirname(__DIR__) . '/config';

    $sessionFile = $configPath . '/session.php';

    $databaseFile = $configPath . '/database.php';


    /* Check configuration */

    if (
        !is_file($sessionFile) ||
        !is_file($databaseFile)
    ) {

        throw new RuntimeException(
            'Required configuration files are missing.'
        );
    }


    /* Start session */

    require_once $sessionFile;

    if (session_status() !== PHP_SESSION_ACTIVE) {

        throw new RuntimeException(
            'Unable to start session.'
        );
    }


    /* ======================================
       LOGIN ATTEMPT PROTECTION
    ====================================== */

    $localRequest = in_array(
        $_SERVER['REMOTE_ADDR'] ?? '',
        ['127.0.0.1', '::1'],
        true
    );

    $localDevelopment =
        DEVELOPMENT_MODE && $localRequest;

    if ($localDevelopment) {

        // Clear old failed attempts during local testing.

        unset($_SESSION['login_attempts']);

    } else {

        $now = time();

        $attempts = $_SESSION['login_attempts'] ?? [];

        $attempts = array_values(
            array_filter(
                $attempts,
                function ($attempt) use ($now) {

                    return ($now - $attempt) < 300;

                }
            )
        );

        $_SESSION['login_attempts'] = $attempts;

        if (count($attempts) >= 5) {

            $remaining = max(
                1,
                300 - ($now - min($attempts))
            );

            header('Retry-After: ' . $remaining);

            sendResponse(
                false,
                'Too many login attempts. Please try again later.',
                429
            );
        }
    }


    /* ======================================
       DATABASE CONNECTION
    ====================================== */

    require_once $databaseFile;

    if (!isset($pdo) || !($pdo instanceof PDO)) {

        throw new RuntimeException(
            'Database connection is unavailable.'
        );
    }


    /* ======================================
       FIND USER
    ====================================== */

    $statement = $pdo->prepare(

        "SELECT
            id,
            full_name,
            email,
            password,
            role

         FROM users

         WHERE email = :email

         LIMIT 1"

    );

    $statement->execute([
        'email' => $email
    ]);

    $user = $statement->fetch(PDO::FETCH_ASSOC);


    /* ======================================
       VERIFY PASSWORD
    ====================================== */

    $hash = $user
        ? $user['password']
        : '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';

    $passwordIsValid = password_verify(
        $password,
        $hash
    );

    if (!$user || !$passwordIsValid) {

        if (!$localDevelopment) {

            $_SESSION['login_attempts'][] = time();

        }

        sendResponse(
            false,
            'Incorrect email or password. Please try again.',
            401
        );
    }


    /* ======================================
       CREATE SECURE USER SESSION
    ====================================== */

    if (!session_regenerate_id(true)) {

        throw new RuntimeException(
            'Unable to regenerate session ID.'
        );
    }

    $_SESSION = [

        'user_id' => (int) $user['id'],

        'full_name' => $user['full_name'],

        'email' => $user['email'],

        'role' => $user['role'],

        'logged_in' => true,

        'login_time' => time()

    ];

    session_write_close();


    /* ======================================
       SUCCESS RESPONSE
    ====================================== */

    sendResponse(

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


} catch (Throwable $e) {

    error_log(
        'Pet Paradise Login Error: ' .
        $e->getMessage()
    );

    sendResponse(
        false,
        'Unable to sign in. Please try again later.',
        500
    );
}


/* ==========================================
   END OF USER LOGIN
========================================== */