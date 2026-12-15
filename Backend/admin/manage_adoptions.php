<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

$method = adminMethod();

if ($method === 'GET') {

    $adoptions = $pdo->query(

        "SELECT
            a.*,
            p.name AS pet_name,
            p.image AS pet_image
         FROM adoptions a
         JOIN pets p ON a.pet_id = p.id
         ORDER BY a.id DESC"

    )->fetchAll();

    respond(true, 'Adoptions loaded.', 200, [

        'adoptions' => $adoptions

    ]);
}

$id = adminId();

$status = adminChoice(
    'status',
    ['approved', 'rejected', 'cancelled']
);

$notes = adminText('admin_notes', 0, 2000);

try {

    $pdo->beginTransaction();

    $lookup = $pdo->prepare(

        "SELECT pet_id
         FROM adoptions
         WHERE id = ?"

    );

    $lookup->execute([$id]);

    $petId = $lookup->fetchColumn();

    if (!$petId) {

        $pdo->rollBack();

        respond(false, 'Application not found.', 404);
    }

    $petStatement = $pdo->prepare(

        "SELECT id, status, purpose
         FROM pets
         WHERE id = ?
         FOR UPDATE"

    );

    $petStatement->execute([$petId]);

    $pet = $petStatement->fetch();

    $statement = $pdo->prepare(

        "SELECT *
         FROM adoptions
         WHERE id = ?
         FOR UPDATE"

    );

    $statement->execute([$id]);

    $application = $statement->fetch();

    if (
        !$application ||
        $application['status'] !== 'pending'
    ) {

        $pdo->rollBack();

        respond(
            false,
            'This application has already been reviewed.',
            409
        );
    }

    if ($status === 'approved') {

        if (
            !$pet ||
            $pet['status'] !== 'available' ||
            $pet['purpose'] !== 'adoption'
        ) {

            $pdo->rollBack();

            respond(false, 'Pet is unavailable.', 409);
        }

        $updatePet = $pdo->prepare(

            "UPDATE pets
             SET status = 'adopted'
             WHERE id = ?"

        );

        $updatePet->execute([$petId]);

        $rejectOthers = $pdo->prepare(

            "UPDATE adoptions
             SET status = 'rejected',
                 admin_notes = 'Pet has been adopted.'
             WHERE pet_id = ?
             AND id != ?
             AND status = 'pending'"

        );

        $rejectOthers->execute([$petId, $id]);
    }

    $update = $pdo->prepare(

        "UPDATE adoptions
         SET status = ?, admin_notes = ?
         WHERE id = ?"

    );

    $update->execute([$status, $notes, $id]);

    $pdo->commit();

    respond(true, 'Application updated successfully.');

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {

        $pdo->rollBack();
    }

    throw $e;
}