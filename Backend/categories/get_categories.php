<?php

/* ==========================================
   PET PARADISE - GET CATEGORIES
========================================== */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

require_once dirname(__DIR__) . '/config/database.php';

$type = $_GET['type'] ?? '';

if (!in_array($type, ['', 'pet', 'product'], true)) {
    respond(false, 'Invalid category type.', 400);
}

$sql = "
    SELECT
        id,
        name,
        description,
        image,
        type
    FROM categories
";

$params = [];

if ($type !== '') {

    $sql .= " WHERE type = :type";

    $params['type'] = $type;
}

$sql .= " ORDER BY id ASC";

$statement = $pdo->prepare($sql);

$statement->execute($params);

$categories = $statement->fetchAll(PDO::FETCH_ASSOC);

respond(true, 'Categories loaded successfully.', 200, [
    'total' => count($categories),
    'categories' => $categories
]);