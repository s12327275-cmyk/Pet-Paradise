<?php

/* ==========================================
   PET PARADISE - SEND CONTACT MESSAGE
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('POST');

require_once __DIR__ . '/../config/session.php';

require_once __DIR__ . '/../config/database.php';


/* ==========================================
   CHECK OPTIONAL USER SESSION
========================================== */

$userId = null;

if (
    !empty($_SESSION['logged_in']) &&
    !empty($_SESSION['user_id'])
) {

    $userId = (int) $_SESSION['user_id'];
}


/* ==========================================
   RECEIVE FORM DATA
========================================== */

function getField(string $name): string
{
    $value = $_POST[$name] ?? '';

    return is_string($value) ? trim($value) : '';
}


$fullName = getField('full_name');

$email = getField('email');

$phone = getField('phone');

$subject = getField('subject');

$message = getField('message');


/* ==========================================
   VALIDATION
========================================== */

if (
    mb_strlen($fullName) < 3 ||
    mb_strlen($fullName) > 100
) {

    respond(
        false,
        'Please enter a valid full name.',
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
    $phone !== '' &&
    !preg_match('/^[0-9+() -]{7,20}$/', $phone)
) {

    respond(
        false,
        'Please enter a valid phone number.',
        422
    );
}


if (
    mb_strlen($subject) < 2 ||
    mb_strlen($subject) > 150
) {

    respond(
        false,
        'Please enter a valid subject.',
        422
    );
}


if (
    mb_strlen($message) < 10 ||
    mb_strlen($message) > 3000
) {

    respond(

        false,

        'Your message must contain 10 to 3000 characters.',

        422

    );
}


/* ==========================================
   SIMPLE SESSION RATE LIMIT
========================================== */

$lastMessage = (int) (

    $_SESSION['last_contact_message'] ?? 0

);

if (time() - $lastMessage < 30) {

    header('Retry-After: 30');

    respond(

        false,

        'Please wait before sending another message.',

        429

    );
}


/* ==========================================
   SAVE MESSAGE
========================================== */

try {

    $statement = $pdo->prepare(

        "INSERT INTO messages (

            user_id,
            full_name,
            email,
            phone,
            subject,
            message,
            status

        )

        VALUES (

            ?, ?, ?, ?, ?, ?,
            'unread'

        )"

    );


    $statement->execute([

        $userId,

        $fullName,

        $email,

        $phone === '' ? null : $phone,

        $subject,

        $message

    ]);


    $messageId = (int) $pdo->lastInsertId();


    $_SESSION['last_contact_message'] = time();


    respond(

        true,

        'Thank you! Your message has been sent successfully.',

        201,

        [

            'message_id' => $messageId

        ]

    );


} catch (Throwable $e) {

    error_log(

        'Pet Paradise Contact Error: ' .
        $e->getMessage()

    );

    respond(

        false,

        'Unable to send your message. Please try again.',

        500

    );
}