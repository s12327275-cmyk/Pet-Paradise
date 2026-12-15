<?php

/* ==========================================
   PET PARADISE - ORDER DETAILS
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('GET');

$userId = requireLogin();

require_once __DIR__ . '/../config/database.php';


/* Validate order ID */

$orderId = filter_input(

    INPUT_GET,

    'id',

    FILTER_VALIDATE_INT,

    [
        'options' => [
            'min_range' => 1
        ]
    ]

);

if (!$orderId) {

    respond(false, 'Invalid order ID.', 422);
}


/* ==========================================
   GET ORDER INFORMATION
========================================== */

$statement = $pdo->prepare(

    "SELECT
        id,
        full_name,
        email,
        phone,
        address,
        city,
        total_amount,
        payment_method,
        payment_status,
        status,
        notes,
        created_at,
        updated_at

     FROM orders

     WHERE id = ?
       AND user_id = ?

     LIMIT 1"

);

$statement->execute([

    $orderId,
    $userId

]);

$order = $statement->fetch(PDO::FETCH_ASSOC);


if (!$order) {

    respond(false, 'Order not found.', 404);
}


/* ==========================================
   GET ORDER ITEMS
========================================== */

$itemStatement = $pdo->prepare(

    "SELECT
        oi.id,
        oi.product_id,
        oi.pet_id,
        oi.item_name,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        p.image

     FROM order_items oi

     LEFT JOIN products p
         ON oi.product_id = p.id

     WHERE oi.order_id = ?

     ORDER BY oi.id ASC"

);

$itemStatement->execute([$orderId]);

$items = $itemStatement->fetchAll(PDO::FETCH_ASSOC);


/* ==========================================
   SUCCESS RESPONSE
========================================== */

respond(

    true,

    'Order details loaded successfully.',

    200,

    [
        'order' => $order,
        'items' => $items
    ]

);