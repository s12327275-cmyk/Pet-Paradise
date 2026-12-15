<?php

declare(strict_types=1);

function loginEmailHash(string $email): string
{
    return hash('sha256', strtolower(trim($email)));
}

function loginIpAddress(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';

    return filter_var($ip, FILTER_VALIDATE_IP)
        ? $ip
        : 'unknown';
}

function checkLoginAttempts(PDO $pdo, string $email): bool
{
    $pdo->exec("
        DELETE FROM login_attempts
        WHERE attempted_at < NOW() - INTERVAL 1 DAY
    ");

    $statement = $pdo->prepare("
        SELECT COUNT(*)
        FROM login_attempts
        WHERE email_hash = ?
        AND attempted_at >= NOW() - INTERVAL 5 MINUTE
    ");

    $statement->execute([
        loginEmailHash($email)
    ]);

    $emailAttempts = (int) $statement->fetchColumn();

    $statement = $pdo->prepare("
        SELECT COUNT(*)
        FROM login_attempts
        WHERE ip_address = ?
        AND attempted_at >= NOW() - INTERVAL 5 MINUTE
    ");

    $statement->execute([
        loginIpAddress()
    ]);

    $ipAttempts = (int) $statement->fetchColumn();

    return $emailAttempts < 5 && $ipAttempts < 20;
}

function recordFailedLogin(PDO $pdo, string $email): void
{
    $statement = $pdo->prepare("
        INSERT INTO login_attempts
        (email_hash, ip_address)
        VALUES (?, ?)
    ");

    $statement->execute([
        loginEmailHash($email),
        loginIpAddress()
    ]);
}

function clearLoginAttempts(PDO $pdo, string $email): void
{
    $statement = $pdo->prepare("
        DELETE FROM login_attempts
        WHERE email_hash = ?
        AND ip_address = ?
    ");

    $statement->execute([
        loginEmailHash($email),
        loginIpAddress()
    ]);
}