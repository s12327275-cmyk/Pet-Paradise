<?php

// Pet Paradise - Secure Database Connection

$configFile = __DIR__ . '/database.local.php';

if (!is_file($configFile)) {
    http_response_code(500);
    exit('Database configuration is missing.');
}

$config = require $configFile;

try {

    $dsn = "mysql:host={$config['host']};"
         . "port={$config['port']};"
         . "dbname={$config['dbname']};"
         . "charset=utf8mb4";

    $pdo = new PDO(
        $dsn,
        $config['username'],
        $config['password'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );

} catch (PDOException $e) {

    error_log($e->getMessage());

    http_response_code(500);

    exit('Database connection failed.');

}