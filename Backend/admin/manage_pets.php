<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

$method = adminMethod();

if ($method === 'GET') {

    $pets = $pdo->query(

        "SELECT p.*, c.name AS category
         FROM pets p
         JOIN categories c ON p.category_id = c.id
         ORDER BY p.id DESC"

    )->fetchAll();

    respond(true, 'Pets loaded.', 200, [
        'pets' => $pets
    ]);
}

$action = adminChoice('action', ['add', 'update']);

$categoryId = adminId('category_id');

adminCategory($categoryId, 'pet');

$name = adminText('name', 2, 100);
$breed = adminText('breed', 0, 100);
$age = adminText('age', 0, 50);

$gender = adminChoice(
    'gender',
    ['male', 'female', 'unknown']
);

$description = adminText('description', 0, 5000);

$price = adminPrice();

$image = adminImage();

$purpose = adminChoice(
    'purpose',
    ['sale', 'adoption']
);

$status = adminChoice(
    'status',
    ['available', 'reserved', 'sold', 'adopted']
);

if ($purpose === 'adoption') {
    $price = '0.00';
}

if (
    ($purpose === 'sale' && $status === 'adopted') ||
    ($purpose === 'adoption' && $status === 'sold')
) {
    respond(false, 'Invalid pet status.', 422);
}

$values = [
    $categoryId,
    $name,
    $breed,
    $age,
    $gender,
    $description,
    $price,
    $image,
    $purpose,
    $status
];

if ($action === 'add') {

    $statement = $pdo->prepare(

        "INSERT INTO pets (
            category_id,
            name,
            breed,
            age,
            gender,
            description,
            price,
            image,
            purpose,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"

    );

    $statement->execute($values);

    respond(true, 'Pet added successfully.', 201);
}

$id = adminId();

try {

    $pdo->beginTransaction();

    $check = $pdo->prepare(
        "SELECT purpose, status FROM pets
         WHERE id = ? FOR UPDATE"
    );

    $check->execute([$id]);

    $pet = $check->fetch();

    if (!$pet) {

        $pdo->rollBack();

        respond(false, 'Pet not found.', 404);
    }

    $applications = $pdo->prepare(
        "SELECT COUNT(*) FROM adoptions
         WHERE pet_id = ?
         AND status IN ('pending', 'approved')"
    );

    $applications->execute([$id]);

    if (
        $applications->fetchColumn() > 0 &&
        (
            $purpose !== $pet['purpose'] ||
            $status !== $pet['status']
        )
    ) {

        $pdo->rollBack();

        respond(
            false,
            'Manage active adoption applications first.',
            409
        );
    }

    $values[] = $id;

    $statement = $pdo->prepare(

        "UPDATE pets SET
            category_id = ?,
            name = ?,
            breed = ?,
            age = ?,
            gender = ?,
            description = ?,
            price = ?,
            image = ?,
            purpose = ?,
            status = ?
         WHERE id = ?"

    );

    $statement->execute($values);

    $pdo->commit();

    respond(true, 'Pet updated successfully.');

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    throw $e;
}