<?php

/* ==========================================
   PET PARADISE - SUBMIT ADOPTION
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once __DIR__ . '/../config/database.php';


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

$homeType = getField('home_type');

$experience = getField('experience');

$otherPets = getField('other_pets');

$message = getField('message');

$agreement = getField('agreement');


$petId = filter_input(

    INPUT_POST,

    'pet_id',

    FILTER_VALIDATE_INT,

    [
        'options' => [
            'min_range' => 1
        ]
    ]

);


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


if (!preg_match('/^[0-9+() -]{7,20}$/', $phone)) {

    respond(
        false,
        'Please enter a valid phone number.',
        422
    );
}


if (!$petId) {

    respond(
        false,
        'Please select a pet.',
        422
    );
}


$allowedHomes = [

    'house',
    'apartment',
    'farm',
    'other'

];


if (!in_array($homeType, $allowedHomes, true)) {

    respond(
        false,
        'Please select a valid home type.',
        422
    );
}


if (!in_array($experience, ['yes', 'no'], true)) {

    respond(
        false,
        'Please select your pet experience.',
        422
    );
}


if (!in_array($otherPets, ['yes', 'no'], true)) {

    respond(
        false,
        'Please tell us if you have other pets.',
        422
    );
}


if (
    mb_strlen($message) < 20 ||
    mb_strlen($message) > 2000
) {

    respond(
        false,
        'Your message must contain 20 to 2000 characters.',
        422
    );
}


if (!in_array($agreement, ['1', 'on', 'yes'], true)) {

    respond(
        false,
        'Please accept the adoption agreement.',
        422
    );
}


/* ==========================================
   SAVE ADOPTION APPLICATION
========================================== */

try {

    $pdo->beginTransaction();


    /* CHECK USER */

    $userStatement = $pdo->prepare(

        "SELECT id
         FROM users
         WHERE id = ?
         FOR UPDATE"

    );

    $userStatement->execute([$userId]);

    if (!$userStatement->fetch()) {

        $pdo->rollBack();

        respond(
            false,
            'Account not found.',
            401
        );
    }


    /* CHECK PET AVAILABILITY */

    $petStatement = $pdo->prepare(

        "SELECT id, name

         FROM pets

         WHERE id = ?
           AND purpose = 'adoption'
           AND status = 'available'

         FOR UPDATE"

    );

    $petStatement->execute([$petId]);

    $pet = $petStatement->fetch();


    if (!$pet) {

        $pdo->rollBack();

        respond(
            false,
            'This pet is no longer available for adoption.',
            409
        );
    }


    /* PREVENT DUPLICATE APPLICATIONS */

    $duplicate = $pdo->prepare(

        "SELECT id

         FROM adoptions

         WHERE user_id = ?
           AND pet_id = ?
           AND status IN ('pending', 'approved')

         LIMIT 1"

    );

    $duplicate->execute([

        $userId,
        $petId

    ]);


    if ($duplicate->fetch()) {

        $pdo->rollBack();

        respond(

            false,

            'You already have an active application for this pet.',

            409

        );
    }


    /* INSERT APPLICATION */

    $statement = $pdo->prepare(

        "INSERT INTO adoptions (

            user_id,
            pet_id,
            full_name,
            email,
            phone,
            home_type,
            experience,
            other_pets,
            message,
            agreement,
            status

        )

        VALUES (

            ?, ?, ?, ?, ?, ?, ?, ?, ?,
            1,
            'pending'

        )"

    );


    $statement->execute([

        $userId,
        $petId,
        $fullName,
        $email,
        $phone,
        $homeType,
        $experience,
        $otherPets,
        $message

    ]);


    $applicationId = (int) $pdo->lastInsertId();


    $pdo->commit();


    /* SUCCESS */

    respond(

        true,

        'Your adoption application has been submitted successfully!',

        201,

        [

            'application_id' => $applicationId,

            'pet_name' => $pet['name'],

            'status' => 'pending'

        ]

    );


} catch (Throwable $e) {

    if ($pdo->inTransaction()) {

        $pdo->rollBack();
    }

    error_log(

        'Pet Paradise Adoption Error: ' .
        $e->getMessage()

    );

    respond(

        false,

        'Unable to submit your application. Please try again.',

        500

    );
}