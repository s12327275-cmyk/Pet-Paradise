<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$type = $_POST['type'] ?? '';

$itemId = filter_var(
    $_POST['item_id'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

if (!in_array($type, ['pet', 'product'], true) || !$itemId) {
    respond(false, 'Invalid favorite item.', 400);
}

$table = $type === 'pet' ? 'pets' : 'products';

$column = $type === 'pet' ? 'pet_id' : 'product_id';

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
        SELECT id
        FROM favorites
        WHERE user_id = ?
          AND $column = ?
    ");

    $stmt->execute([$userId, $itemId]);

    if ($stmt->fetch()) {

        $delete = $pdo->prepare("
            DELETE FROM favorites
            WHERE user_id = ?
              AND $column = ?
        ");

        $delete->execute([$userId, $itemId]);

        $pdo->commit();

        respond(true, 'Removed from favorites.', 200, [
            'favorited' => false
        ]);
    }

    $status = $type === 'pet' ? 'available' : 'active';

    $check = $pdo->prepare("
        SELECT id FROM $table
        WHERE id = ? AND status = ?
    ");

    $check->execute([$itemId, $status]);

    if (!$check->fetch()) {
        $pdo->rollBack();
        respond(false, 'Item is unavailable.', 404);
    }

    $insert = $pdo->prepare("
        INSERT INTO favorites
        (user_id, pet_id, product_id)
        VALUES (?, ?, ?)
    ");

    $insert->execute([
        $userId,
        $type === 'pet' ? $itemId : null,
        $type === 'product' ? $itemId : null
    ]);

    $pdo->commit();

    respond(true, 'Added to favorites.', 200, [
        'favorited' => true
    ]);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    throw $e;
}