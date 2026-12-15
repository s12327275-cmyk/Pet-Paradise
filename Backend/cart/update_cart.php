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

$quantity = filter_var(
    $_POST['quantity'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => [
        'min_range' => 1,
        'max_range' => 100
    ]]
);

if (!$cartId || !$quantity) {
    respond(false, 'Invalid cart item or quantity.', 400);
}

$pdo->beginTransaction();

try {

    $lock = $pdo->prepare(
        "SELECT id FROM users WHERE id = ? FOR UPDATE"
    );

    $lock->execute([$userId]);

    if (!$lock->fetch()) {
        $pdo->rollBack();
        respond(false, 'User not found.', 401);
    }

    $stmt = $pdo->prepare("
        SELECT c.id, p.stock, p.status
        FROM cart_items c
        INNER JOIN products p
            ON c.product_id = p.id
        WHERE c.id = ?
          AND c.user_id = ?
        FOR UPDATE
    ");

    $stmt->execute([$cartId, $userId]);

    $item = $stmt->fetch();

    if (!$item) {
        $pdo->rollBack();
        respond(false, 'Cart item not found.', 404);
    }

    if ($item['status'] !== 'active') {
        $pdo->rollBack();
        respond(false, 'Product unavailable.', 409);
    }

    if ($quantity > (int) $item['stock']) {
        $pdo->rollBack();
        respond(false, 'Not enough stock available.', 409);
    }

    $stmt = $pdo->prepare("
        UPDATE cart_items
        SET quantity = ?
        WHERE id = ?
          AND user_id = ?
    ");

    $stmt->execute([
        $quantity,
        $cartId,
        $userId
    ]);

    $pdo->commit();

    respond(true, 'Cart updated successfully.', 200, [
        'quantity' => $quantity
    ]);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    throw $e;
}