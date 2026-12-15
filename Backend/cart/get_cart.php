<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$sql = "
    SELECT
        c.id,
        c.product_id,
        c.quantity,
        p.name,
        p.image,
        p.price,
        p.stock,
        p.status,
        (p.price * c.quantity) AS subtotal
    FROM cart_items c
    INNER JOIN products p
        ON c.product_id = p.id
    WHERE c.user_id = ?
    ORDER BY c.id DESC
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$userId]);

$items = $stmt->fetchAll();

$total = 0;
$totalQuantity = 0;

foreach ($items as $item) {

    $total += (float) $item['subtotal'];

    $totalQuantity += (int) $item['quantity'];
}

respond(true, 'Cart loaded successfully.', 200, [
    'items' => $items,
    'total_items' => $totalQuantity,
    'total_price' => round($total, 2)
]);