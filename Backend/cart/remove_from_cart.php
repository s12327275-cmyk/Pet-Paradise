<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$cartId = filter_var(
    $_POST['cart_id'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

if (!$cartId) {
    respond(false, 'Invalid cart item.', 400);
}

$stmt = $pdo->prepare("
    DELETE FROM cart_items
    WHERE id = ?
      AND user_id = ?
");

$stmt->execute([
    $cartId,
    $userId
]);

if ($stmt->rowCount() === 0) {
    respond(false, 'Cart item not found.', 404);
}

respond(true, 'Product removed from cart.');