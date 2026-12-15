<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$productId = filter_var(
    $_POST['product_id'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

$quantity = filter_var(
    $_POST['quantity'] ?? 1,
    FILTER_VALIDATE_INT,
    ['options' => [
        'min_range' => 1,
        'max_range' => 100
    ]]
);

if (!$productId || !$quantity) {
    respond(false, 'Invalid product or quantity.', 400);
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
        SELECT id, stock, status
        FROM products
        WHERE id = ?
        FOR UPDATE
    ");

    $stmt->execute([$productId]);

    $product = $stmt->fetch();

    if (!$product || $product['status'] !== 'active') {
        $pdo->rollBack();
        respond(false, 'Product unavailable.', 404);
    }

    $stmt = $pdo->prepare("
        SELECT id, quantity
        FROM cart_items
        WHERE user_id = ?
          AND product_id = ?
    ");

    $stmt->execute([$userId, $productId]);

    $existing = $stmt->fetch();

    $newQuantity = $quantity;

    if ($existing) {
        $newQuantity += (int) $existing['quantity'];
    }

    if ($newQuantity > (int) $product['stock']) {
        $pdo->rollBack();
        respond(false, 'Not enough stock available.', 409);
    }

    if ($existing) {

        $stmt = $pdo->prepare("
            UPDATE cart_items
            SET quantity = ?
            WHERE id = ? AND user_id = ?
        ");

        $stmt->execute([
            $newQuantity,
            $existing['id'],
            $userId
        ]);

    } else {

        $stmt = $pdo->prepare("
            INSERT INTO cart_items
            (user_id, product_id, quantity)
            VALUES (?, ?, ?)
        ");

        $stmt->execute([
            $userId,
            $productId,
            $quantity
        ]);
    }

    $pdo->commit();

    respond(true, 'Product added to cart.', 200, [
        'quantity' => $newQuantity
    ]);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    throw $e;
}