<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin_helpers.php';

$method = adminMethod();

if ($method === 'GET') {

    $messages = $pdo->query(

        "SELECT *
         FROM messages
         ORDER BY id DESC"

    )->fetchAll();

    respond(true, 'Messages loaded.', 200, [

        'messages' => $messages

    ]);
}

$id = adminId();

$action = adminChoice(
    'action',
    ['read', 'reply']
);

if ($action === 'read') {

    $statement = $pdo->prepare(

        "UPDATE messages
         SET status = 'read'
         WHERE id = ?
         AND status = 'unread'"

    );

    $statement->execute([$id]);

    respond(true, 'Message marked as read.');
}

$reply = adminText('admin_reply', 2, 3000);

$statement = $pdo->prepare(

    "UPDATE messages
     SET admin_reply = ?,
         status = 'replied',
         replied_at = CURRENT_TIMESTAMP
     WHERE id = ?"

);

$statement->execute([$reply, $id]);

respond(true, 'Reply saved successfully.');