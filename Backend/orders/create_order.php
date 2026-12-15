<?php

/* ==========================================
   PET PARADISE - CREATE ORDER
========================================== */

declare(strict_types=1);

require_once __DIR__ . '/../config/api.php';

requireMethod('POST');

$userId = requireLogin();

require_once __DIR__ . '/../config/database.php';


/* ==========================================
   RECEIVE CUSTOMER INFORMATION
========================================== */

function getField(string $name): string
{
    $value = $_POST[$name] ?? '';

    return is_string($value) ? trim($value) : '';
}

$fullName = getField('full_name');
$email = getField('email');
$phone = getField('phone');
$address = getField('address');
$city = getField('city');
$notes = getField('notes');


/* ==========================================
   VALIDATION
========================================== */

if (
    mb_strlen($fullName) < 2 ||
    mb_strlen($fullName) > 100
) {
    respond(false, 'Please enter a valid full name.', 422);
}

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255
) {
    respond(false, 'Please enter a valid email.', 422);
}

if (!preg_match('/^[0-9+() -]{7,20}$/', $phone)) {

    respond(false, 'Please enter a valid phone number.', 422);
}

if (
    mb_strlen($address) < 5 ||
    mb_strlen($address) > 1000
) {
    respond(false, 'Please enter your delivery address.', 422);
}

if (
    $city === '' ||
    mb_strlen($city) > 100
) {
    respond(false, 'Please enter your city.', 422);
}

if (mb_strlen($notes) > 1000) {

    respond(false, 'Order notes are too long.', 422);
}


/* ==========================================
   CREATE ORDER
========================================== */

try {

    $pdo->beginTransaction();


    /* Lock customer */

    $lockUser = $pdo->prepare(
        "SELECT id
         FROM users
         WHERE id = ?
         FOR UPDATE"
    );

    $lockUser->execute([$userId]);

    if (!$lockUser->fetch()) {

        $pdo->rollBack();

        respond(false, 'Account not found.', 401);
    }


    /* Get shopping cart */

    $statement = $pdo->prepare(

        "SELECT
            c.id,
            c.product_id,
            c.pet_id,
            c.quantity,
            p.name,
            p.price,
            p.stock,
            p.status

         FROM cart_items c

         LEFT JOIN products p
             ON c.product_id = p.id

         WHERE c.user_id = ?

         ORDER BY c.product_id ASC

         FOR UPDATE"

    );

    $statement->execute([$userId]);

    $items = $statement->fetchAll(PDO::FETCH_ASSOC);


    /* Check empty cart */

    if (!$items) {

        $pdo->rollBack();

        respond(false, 'Your shopping cart is empty.', 400);
    }


    /* ======================================
       VALIDATE STOCK AND CALCULATE TOTAL
    ====================================== */

    $totalCents = 0;

    $requiredStock = [];

    foreach ($items as $item) {

        if (
            !$item['product_id'] ||
            $item['pet_id'] !== null ||
            $item['status'] !== 'active'
        ) {

            $pdo->rollBack();

            respond(
                false,
                'An item in your cart is unavailable.',
                409
            );
        }

        $productId = (int) $item['product_id'];

        $quantity = (int) $item['quantity'];

        $stock = (int) $item['stock'];

        if ($quantity < 1) {

            $pdo->rollBack();

            respond(false, 'Invalid item quantity.', 422);
        }

        $requiredStock[$productId] =
            ($requiredStock[$productId] ?? 0) + $quantity;

        if ($requiredStock[$productId] > $stock) {

            $pdo->rollBack();

            respond(
                false,
                'Not enough stock for ' . $item['name'],
                409
            );
        }

        $priceCents = (int) round(
            (float) $item['price'] * 100
        );

        $totalCents += $priceCents * $quantity;
    }

    if ($totalCents > 9999999999) {

        $pdo->rollBack();

        respond(false, 'Order total is too large.', 422);
    }

    $total = number_format(
        $totalCents / 100,
        2,
        '.',
        ''
    );


    /* ======================================
       INSERT ORDER
    ====================================== */

    $orderStatement = $pdo->prepare(

        "INSERT INTO orders (
            user_id,
            full_name,
            email,
            phone,
            address,
            city,
            total_amount,
            payment_method,
            payment_status,
            status,
            notes
        )

        VALUES (
            ?, ?, ?, ?, ?, ?, ?,
            'cash_on_delivery',
            'unpaid',
            'pending',
            ?
        )"

    );

    $orderStatement->execute([

        $userId,
        $fullName,
        $email,
        $phone,
        $address,
        $city,
        $total,
        $notes === '' ? null : $notes

    ]);

    $orderId = (int) $pdo->lastInsertId();


    /* ======================================
       INSERT ORDER ITEMS
    ====================================== */

    $itemStatement = $pdo->prepare(

        "INSERT INTO order_items (
            order_id,
            product_id,
            item_name,
            quantity,
            unit_price
        )

        VALUES (?, ?, ?, ?, ?)"

    );

    foreach ($items as $item) {

        $itemStatement->execute([

            $orderId,
            $item['product_id'],
            $item['name'],
            $item['quantity'],
            $item['price']

        ]);
    }


    /* ======================================
       UPDATE PRODUCT STOCK
    ====================================== */

    $stockStatement = $pdo->prepare(

        "UPDATE products

         SET stock = stock - ?

         WHERE id = ?
           AND stock >= ?
           AND status = 'active'"

    );

    foreach ($requiredStock as $productId => $quantity) {

        $stockStatement->execute([

            $quantity,
            $productId,
            $quantity

        ]);

        if ($stockStatement->rowCount() !== 1) {

            throw new RuntimeException(
                'Product stock update failed.'
            );
        }
    }


    /* ======================================
       CLEAR SHOPPING CART
    ====================================== */

    $clearCart = $pdo->prepare(

        "DELETE FROM cart_items
         WHERE user_id = ?"

    );

    $clearCart->execute([$userId]);


    /* Save all changes */

    $pdo->commit();


    /* SUCCESS */

    respond(

        true,

        'Your order has been placed successfully!',

        201,

        [
            'order_id' => $orderId,
            'total_amount' => $total,
            'status' => 'pending',
            'payment_method' => 'cash_on_delivery'
        ]

    );


} catch (Throwable $e) {

    if ($pdo->inTransaction()) {

        $pdo->rollBack();
    }

    error_log(
        'Pet Paradise Order Error: ' . $e->getMessage()
    );

    respond(
        false,
        'Unable to place your order. Please try again.',
        500
    );
}