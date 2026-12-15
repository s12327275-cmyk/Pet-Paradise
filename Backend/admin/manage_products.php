<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

$method = adminMethod();

if ($method === 'GET') {

    $products = $pdo->query(

        "SELECT p.*, c.name AS category
         FROM products p
         JOIN categories c ON p.category_id = c.id
         ORDER BY p.id DESC"

    )->fetchAll();

    respond(true, 'Products loaded.', 200, [
        'products' => $products
    ]);
}

$action = adminChoice('action', ['add', 'update']);

$categoryId = adminId('category_id');

adminCategory($categoryId, 'product');

$name = adminText('name', 2, 150);

$description = adminText('description', 0, 5000);

$price = adminPrice();

$image = adminImage();

$status = adminChoice(
    'status',
    ['active', 'inactive']
);

$stock = filter_var(
    adminField('stock'),
    FILTER_VALIDATE_INT,
    [
        'options' => [
            'min_range' => 0,
            'max_range' => 1000000
        ]
    ]
);

$rating = filter_var(
    adminField('rating'),
    FILTER_VALIDATE_FLOAT
);

if ($stock === false) {
    respond(false, 'Invalid stock quantity.', 422);
}

if (
    $rating === false ||
    !is_finite($rating) ||
    $rating < 0 ||
    $rating > 5
) {
    respond(false, 'Invalid rating.', 422);
}

$values = [
    $categoryId,
    $name,
    $description,
    $price,
    $rating,
    $stock,
    $image,
    $status
];

if ($action === 'add') {

    $statement = $pdo->prepare(

        "INSERT INTO products (
            category_id,
            name,
            description,
            price,
            rating,
            stock,
            image,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)"

    );

    $statement->execute($values);

    respond(true, 'Product added successfully.', 201);
}

$id = adminId();

$values[] = $id;

$statement = $pdo->prepare(

    "UPDATE products SET
        category_id = ?,
        name = ?,
        description = ?,
        price = ?,
        rating = ?,
        stock = ?,
        image = ?,
        status = ?
     WHERE id = ?"

);

$statement->execute($values);

respond(true, 'Product updated successfully.');