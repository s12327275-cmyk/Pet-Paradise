<?php

/* ==========================================
   PET PARADISE - GET PETS
========================================== */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/api.php';

requireMethod('GET');

require_once dirname(__DIR__) . '/config/database.php';

$purpose = $_GET['purpose'] ?? 'sale';

if (!in_array($purpose, ['sale', 'adoption'], true)) {
    respond(false, 'Invalid pet purpose.', 400);
}

$sql = "
    SELECT
        p.id,
        p.category_id,
        p.name,
        p.breed,
        p.age,
        p.gender,
        p.description,
        p.price,
        p.image,
        p.purpose,
        p.status,
        c.name AS category
    FROM pets p
    INNER JOIN categories c
        ON p.category_id = c.id
    WHERE p.status = 'available'
      AND p.purpose = :purpose
      AND c.type = 'pet'
    ORDER BY p.id ASC
";

$statement = $pdo->prepare($sql);

$statement->execute([
    'purpose' => $purpose
]);

$pets = $statement->fetchAll(PDO::FETCH_ASSOC);

respond(true, 'Pets loaded successfully.', 200, [
    'total' => count($pets),
    'pets' => $pets
]);