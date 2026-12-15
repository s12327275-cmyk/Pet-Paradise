<?php

/* ==========================================
   PET PARADISE - GET USER ORDERS
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('GET');

$userId = requireLogin();

require_once __DIR__ . '/../config/database.php';


$statement = $pdo->prepare(

    "SELECT

        o.id,
        o.full_name,
        o.total_amount,
        o.payment_method,
        o.payment_status,
        o.status,
        o.created_at,

        (
            SELECT COALESCE(SUM(oi.quantity), 0)

            FROM order_items oi

            WHERE oi.order_id = o.id

        ) AS total_items

     FROM orders o

     WHERE o.user_id = ?

     ORDER BY o.id DESC"

);

$statement->execute([$userId]);

$orders = $statement->fetchAll(PDO::FETCH_ASSOC);


respond(

    true,

    'Orders loaded successfully.',

    200,

    [
        'total' => count($orders),
        'orders' => $orders
    ]

);