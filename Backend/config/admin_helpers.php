<?php

declare(strict_types=1);

require_once __DIR__ . '/admin.php';

function adminField(string $name): string
{
    $value = $_POST[$name] ?? '';

    return is_string($value) ? trim($value) : '';
}

function adminId(string $name = 'id'): int
{
    $id = filter_var(
        $_POST[$name] ?? null,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );

    if (!$id) {
        respond(false, 'Invalid ID.', 422);
    }

    return (int) $id;
}

function adminChoice(string $name, array $allowed): string
{
    $value = adminField($name);

    if (!in_array($value, $allowed, true)) {
        respond(false, 'Invalid ' . $name . '.', 422);
    }

    return $value;
}

function adminText(
    string $name,
    int $min,
    int $max
): string
{
    $value = adminField($name);

    if (
        mb_strlen($value) < $min ||
        mb_strlen($value) > $max
    ) {
        respond(false, 'Invalid ' . $name . '.', 422);
    }

    return $value;
}

function adminCategory(int $id, string $type): void
{
    global $pdo;

    $statement = $pdo->prepare(
        "SELECT id FROM categories
         WHERE id = ? AND type = ?"
    );

    $statement->execute([$id, $type]);

    if (!$statement->fetch()) {
        respond(false, 'Invalid category.', 422);
    }
}

function adminPrice(): string
{
    $price = adminField('price');

    if (!preg_match('/^\d{1,8}(\.\d{1,2})?$/D', $price)) {
        respond(false, 'Invalid price.', 422);
    }

    return $price;
}

function adminImage(): string
{
    $image = adminField('image');

    if (
        strlen($image) > 255 ||
        !preg_match(
            '~^\.\./Images/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp|gif)$~iD',
            $image
        )
    ) {
        respond(false, 'Invalid image path.', 422);
    }

    return $image;
}

function adminMethod(): string
{
    $method = $_SERVER['REQUEST_METHOD'];

    if (!in_array($method, ['GET', 'POST'], true)) {
        respond(false, 'Invalid request method.', 405);
    }

    requireMethod($method);

    requireAdmin();

    return $method;
}