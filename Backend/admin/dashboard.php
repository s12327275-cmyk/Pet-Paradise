<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/admin.php';

requireMethod('GET');

$adminId = requireAdmin();


/* ==========================================
   DASHBOARD STATISTICS
========================================== */

$statistics = [

    'total_pets' => (int) $pdo->query(
        "SELECT COUNT(*) FROM pets"
    )->fetchColumn(),

    'available_pets' => (int) $pdo->query(
        "SELECT COUNT(*) FROM pets
         WHERE status = 'available'"
    )->fetchColumn(),

    'total_products' => (int) $pdo->query(
        "SELECT COUNT(*) FROM products"
    )->fetchColumn(),

    'total_customers' => (int) $pdo->query(
        "SELECT COUNT(*) FROM users
         WHERE role = 'customer'"
    )->fetchColumn(),

    'total_orders' => (int) $pdo->query(
        "SELECT COUNT(*) FROM orders"
    )->fetchColumn(),

    'pending_orders' => (int) $pdo->query(
        "SELECT COUNT(*) FROM orders
         WHERE status = 'pending'"
    )->fetchColumn(),

    'total_adoptions' => (int) $pdo->query(
        "SELECT COUNT(*) FROM adoptions"
    )->fetchColumn(),

    'pending_adoptions' => (int) $pdo->query(
        "SELECT COUNT(*) FROM adoptions
         WHERE status = 'pending'"
    )->fetchColumn(),

    'total_messages' => (int) $pdo->query(
        "SELECT COUNT(*) FROM messages"
    )->fetchColumn(),

    'unread_messages' => (int) $pdo->query(
        "SELECT COUNT(*) FROM messages
         WHERE status = 'unread'"
    )->fetchColumn(),

    'low_stock' => (int) $pdo->query(
        "SELECT COUNT(*) FROM products
         WHERE stock <= 3
         AND status = 'active'"
    )->fetchColumn(),

    'total_revenue' => (float) $pdo->query(
        "SELECT COALESCE(SUM(total_amount), 0)
         FROM orders
         WHERE payment_status = 'paid'
         AND status != 'cancelled'"
    )->fetchColumn()

];


/* ==========================================
   RECENT ORDERS
========================================== */

$recentOrders = $pdo->query(

    "SELECT
        id,
        full_name,
        total_amount,
        status,
        created_at

     FROM orders

     ORDER BY id DESC

     LIMIT 5"

)->fetchAll();


/* ==========================================
   RECENT ADOPTIONS
========================================== */

$recentAdoptions = $pdo->query(

    "SELECT
        a.id,
        a.full_name,
        p.name AS pet_name,
        a.status,
        a.created_at

     FROM adoptions a

     INNER JOIN pets p
        ON a.pet_id = p.id

     ORDER BY a.id DESC

     LIMIT 5"

)->fetchAll();


/* ==========================================
   RECENT MESSAGES
========================================== */

$recentMessages = $pdo->query(

    "SELECT
        id,
        full_name,
        subject,
        status,
        created_at

     FROM messages

     ORDER BY id DESC

     LIMIT 5"

)->fetchAll();


/* ==========================================
   ADMIN INFORMATION
========================================== */

$statement = $pdo->prepare(

    "SELECT id, full_name, email, role
     FROM users
     WHERE id = ?"

);

$statement->execute([$adminId]);

$admin = $statement->fetch();


/* ==========================================
   RESPONSE
========================================== */

respond(

    true,

    'Dashboard loaded successfully.',

    200,

    [

        'admin' => $admin,

        'statistics' => $statistics,

        'recent_orders' => $recentOrders,

        'recent_adoptions' => $recentAdoptions,

        'recent_messages' => $recentMessages

    ]

);