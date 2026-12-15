<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

$userId = requireLogin();

require_once dirname(__DIR__) . '/config/database.php';

$sql = "
    SELECT
        f.id,
        f.pet_id,
        f.product_id,
        CASE
            WHEN f.pet_id IS NOT NULL THEN 'pet'
            ELSE 'product'
        END AS type,
        COALESCE(p.name, pr.name) AS name,
        COALESCE(p.image, pr.image) AS image,
        COALESCE(p.price, pr.price) AS price,
        f.created_at
    FROM favorites f
    LEFT JOIN pets p ON f.pet_id = p.id
    LEFT JOIN products pr ON f.product_id = pr.id
    WHERE f.user_id = :user_id
    ORDER BY f.id DESC
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    'user_id' => $userId
]);

$favorites = $stmt->fetchAll();

respond(true, 'Favorites loaded successfully.', 200, [
    'total' => count($favorites),
    'favorites' => $favorites
]);