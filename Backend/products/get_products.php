<?php

/* ==========================================
   PET PARADISE - GET PRODUCTS
========================================== */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

require_once dirname(__DIR__) . '/config/database.php';

$sql = "
    SELECT
        p.id,
        p.category_id,
        p.name,
        p.description,
        p.price,
        p.rating,
        p.stock,
        p.image,
        p.status,
        c.name AS category
    FROM products p
    INNER JOIN categories c
        ON p.category_id = c.id
    WHERE p.status = 'active'
      AND c.type = 'product'
    ORDER BY p.id ASC
";

$statement = $pdo->query($sql);

$products = $statement->fetchAll(PDO::FETCH_ASSOC);

respond(true, 'Products loaded successfully.', 200, [
    'total' => count($products),
    'products' => $products
]);