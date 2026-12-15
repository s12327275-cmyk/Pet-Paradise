<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

$method = adminMethod();

if ($method === 'GET') {

    $orders = $pdo->query(

        "SELECT
            id,
            user_id,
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
            created_at
         FROM orders
         ORDER BY id DESC"

    )->fetchAll();

    $items = $pdo->query(

        "SELECT
            order_id,
            item_name,
            quantity,
            unit_price,
            subtotal
         FROM order_items
         ORDER BY id ASC"

    )->fetchAll();

    respond(true, 'Orders loaded.', 200, [

        'orders' => $orders,

        'items' => $items

    ]);
}

$id = adminId();

$newStatus = adminChoice('status', [

    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'

]);

try {

    $pdo->beginTransaction();

    $statement = $pdo->prepare(

        "SELECT *
         FROM orders
         WHERE id = ?
         FOR UPDATE"

    );

    $statement->execute([$id]);

    $order = $statement->fetch();

    if (!$order) {

        $pdo->rollBack();

        respond(false, 'Order not found.', 404);
    }

    $current = $order['status'];

    $allowed = [

        'pending' => ['confirmed', 'cancelled'],

        'confirmed' => ['processing', 'cancelled'],

        'processing' => ['shipped', 'cancelled'],

        'shipped' => ['delivered'],

        'delivered' => [],

        'cancelled' => []

    ];

    if ($newStatus === $current) {

        $pdo->commit();

        respond(true, 'Order status unchanged.');
    }

    if (!in_array($newStatus, $allowed[$current], true)) {

        $pdo->rollBack();

        respond(false, 'Invalid status transition.', 409);
    }

    if ($newStatus === 'cancelled') {

        if ($order['payment_status'] === 'paid') {

            $pdo->rollBack();

            respond(
                false,
                'Paid orders require a refund process.',
                409
            );
        }

        $items = $pdo->prepare(

            "SELECT product_id, quantity
             FROM order_items
             WHERE order_id = ?
             AND product_id IS NOT NULL
             ORDER BY product_id"

        );

        $items->execute([$id]);

        $restore = $pdo->prepare(

            "UPDATE products
             SET stock = stock + ?
             WHERE id = ?"

        );

        foreach ($items->fetchAll() as $item) {

            $restore->execute([

                $item['quantity'],

                $item['product_id']

            ]);
        }
    }

    $paymentStatus = $order['payment_status'];

    if ($newStatus === 'delivered') {

        $paymentStatus = adminChoice(
            'payment_status',
            ['paid', 'unpaid']
        );
    }

    $update = $pdo->prepare(

        "UPDATE orders
         SET status = ?, payment_status = ?
         WHERE id = ?"

    );

    $update->execute([

        $newStatus,

        $paymentStatus,

        $id

    ]);

    $pdo->commit();

    respond(true, 'Order updated successfully.');

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {

        $pdo->rollBack();
    }

    throw $e;
}