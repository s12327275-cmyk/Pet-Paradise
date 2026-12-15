<?php

/* ==========================================
   PET PARADISE - GET ADOPTION PETS
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('GET');

require_once __DIR__ . '/../config/database.php';


$statement = $pdo->query(

    "SELECT
        p.id,
        p.name,
        p.breed,
        p.age,
        p.gender,
        p.description,
        p.image,
        p.purpose,
        p.status,
        c.name AS category

     FROM pets p

     INNER JOIN categories c
        ON p.category_id = c.id

     WHERE p.purpose = 'adoption'
       AND p.status = 'available'
       AND c.type = 'pet'

     ORDER BY p.id ASC"

);

$pets = $statement->fetchAll(PDO::FETCH_ASSOC);


respond(

    true,

    'Adoption pets loaded successfully.',

    200,

    [
        'total' => count($pets),
        'pets' => $pets
    ]

);