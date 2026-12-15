/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: pet_paradise
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `adoptions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `adoptions` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned DEFAULT NULL,
  `pet_id` int(10) unsigned NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `home_type` varchar(100) NOT NULL,
  `experience` varchar(100) NOT NULL,
  `other_pets` varchar(100) NOT NULL,
  `message` text NOT NULL,
  `agreement` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `pet_id` (`pet_id`),
  CONSTRAINT `adoptions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `adoptions_ibfk_2` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`agreement` = 1)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cart_items`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `pet_id` int(10) unsigned DEFAULT NULL,
  `product_id` int(10) unsigned DEFAULT NULL,
  `quantity` int(10) unsigned NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`pet_id`),
  UNIQUE KEY `user_id_2` (`user_id`,`product_id`),
  KEY `pet_id` (`pet_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `CONSTRAINT_1` CHECK (`quantity` > 0),
  CONSTRAINT `CONSTRAINT_2` CHECK (`pet_id` is not null and `product_id` is null and `quantity` = 1 or `pet_id` is null and `product_id` is not null)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `categories`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `type` enum('pet','product') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`,`type`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `favorites`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `pet_id` int(10) unsigned DEFAULT NULL,
  `product_id` int(10) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`pet_id`),
  UNIQUE KEY `user_id_2` (`user_id`,`product_id`),
  KEY `pet_id` (`pet_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `CONSTRAINT_1` CHECK (`pet_id` is not null and `product_id` is null or `pet_id` is null and `product_id` is not null)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `login_attempts`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `login_attempts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `email_hash` char(64) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `attempted_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_email_time` (`email_hash`,`attempted_at`),
  KEY `idx_ip_time` (`ip_address`,`attempted_at`),
  KEY `idx_attempted_at` (`attempted_at`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `messages`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned DEFAULT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `subject` varchar(150) NOT NULL,
  `message` text NOT NULL,
  `status` enum('unread','read','replied') NOT NULL DEFAULT 'unread',
  `admin_reply` text DEFAULT NULL,
  `replied_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `order_items`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` int(10) unsigned NOT NULL,
  `pet_id` int(10) unsigned DEFAULT NULL,
  `product_id` int(10) unsigned DEFAULT NULL,
  `item_name` varchar(150) NOT NULL,
  `quantity` int(10) unsigned NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) unsigned NOT NULL,
  `subtotal` decimal(12,2) GENERATED ALWAYS AS (`quantity` * `unit_price`) STORED,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `pet_id` (`pet_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`),
  CONSTRAINT `order_items_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`quantity` > 0),
  CONSTRAINT `CONSTRAINT_2` CHECK (`pet_id` is not null and `product_id` is null and `quantity` = 1 or `pet_id` is null and `product_id` is not null)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `orders`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `city` varchar(100) NOT NULL,
  `total_amount` decimal(10,2) unsigned NOT NULL,
  `payment_method` enum('cash_on_delivery') NOT NULL DEFAULT 'cash_on_delivery',
  `payment_status` enum('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  `status` enum('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `pets`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pets` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` int(10) unsigned NOT NULL,
  `name` varchar(100) NOT NULL,
  `breed` varchar(100) DEFAULT NULL,
  `age` varchar(50) DEFAULT NULL,
  `gender` enum('male','female','unknown') DEFAULT 'unknown',
  `description` text DEFAULT NULL,
  `price` decimal(10,2) unsigned DEFAULT 0.00,
  `image` varchar(255) NOT NULL,
  `purpose` enum('sale','adoption') NOT NULL DEFAULT 'sale',
  `status` enum('available','reserved','sold','adopted') NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `pets_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `products`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` int(10) unsigned NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) unsigned NOT NULL,
  `rating` decimal(2,1) NOT NULL DEFAULT 0.0,
  `stock` int(10) unsigned NOT NULL DEFAULT 0,
  `image` varchar(255) NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 19:22:24

/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: pet_paradise
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'Cats','Lovely cats and kittens',NULL,'pet','2026-12-15 14:16:24'),
(2,'Dogs','Friendly dogs and puppies',NULL,'pet','2026-12-15 14:16:24'),
(3,'Birds','Beautiful pet birds',NULL,'pet','2026-12-15 14:16:24'),
(4,'Fish','Colorful aquarium fish',NULL,'pet','2026-12-15 14:16:24'),
(5,'Rabbits','Cute and lovely rabbits',NULL,'pet','2026-12-15 14:16:24'),
(6,'Hamsters','Small and adorable hamsters',NULL,'pet','2026-12-15 14:16:24'),
(7,'Turtles','Lovely pet turtles',NULL,'pet','2026-12-15 14:16:24'),
(8,'Food','Healthy food for pets',NULL,'product','2026-12-15 14:16:24'),
(9,'Toys','Fun and entertaining pet toys',NULL,'product','2026-12-15 14:16:24'),
(10,'Accessories','Accessories for your pets',NULL,'product','2026-12-15 14:16:24'),
(11,'Grooming','Pet grooming and hygiene products',NULL,'product','2026-12-15 14:16:24'),
(12,'Beds','Comfortable beds for pets',NULL,'product','2026-12-15 14:16:24'),
(13,'Cages','Safe and comfortable pet cages',NULL,'product','2026-12-15 14:16:24'),
(14,'Health','Pet health and wellness products',NULL,'product','2026-12-15 14:16:24'),
(15,'Collars','Comfortable collars for pets',NULL,'product','2026-12-15 14:20:29');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `pets`
--

LOCK TABLES `pets` WRITE;
/*!40000 ALTER TABLE `pets` DISABLE KEYS */;
INSERT INTO `pets` VALUES
(1,1,'Luna','British Shorthair','2 years old','unknown','A gentle and playful little cat who loves quiet afternoons.',NULL,'../Images/cats/cat1.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(2,1,'Milo','Domestic Shorthair','1 year old','unknown','Curious, friendly and always ready for a little adventure.',NULL,'../Images/cats/cat2.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(3,2,'Max','Golden Retriever','1 year old','unknown','A happy and energetic companion who enjoys outdoor activities.',NULL,'../Images/dogs/dog1.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(4,2,'Bella','Small Companion Dog','8 months old','unknown','Sweet, affectionate and full of adorable little moments.',NULL,'../Images/dogs/dog2.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(5,3,'Kiwi','Budgerigar','6 months old','unknown','A cheerful little bird with colorful feathers.',NULL,'../Images/birds/budgie.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(6,3,'Sunny','Cockatiel','1 year old','unknown','A curious companion with a lovely little personality.',NULL,'../Images/birds/cockatiel.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(7,5,'Snowy','Domestic Rabbit','8 months old','unknown','A soft and gentle rabbit who enjoys exploring.',NULL,'../Images/rabbits/rabbit1.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(8,5,'Coco','Domestic Rabbit','1 year old','unknown','A fluffy little companion with an adorable personality.',NULL,'../Images/rabbits/rabbit2.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(9,6,'Peanut','Syrian Hamster','5 months old','female','A tiny explorer who enjoys tunnels and cozy hiding places.',0.00,'../Images/hamsters/hamster1.jpg','adoption','adopted','2026-12-15 14:21:39','2026-12-15 17:17:26'),
(10,6,'Cookie','Hamster','5 months old','unknown','Small, curious and full of little adventures.',NULL,'../Images/hamsters/hamster2.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(11,4,'Goldie','Goldfish','1 year old','unknown','A beautiful golden fish with graceful movements.',NULL,'../Images/fish/goldfish.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(12,4,'Bubbles','Betta Fish','6 months old','unknown','A colorful little fish with beautiful flowing fins.',NULL,'../Images/fish/betta.jpg','sale','available','2026-12-15 14:21:39','2026-12-15 14:21:39'),
(13,1,'Luna',NULL,'1 Year','female','A gentle little soul who loves peaceful naps and warm cuddles.',0.00,'../Images/cats/cat1.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21'),
(14,2,'Teddy',NULL,'8 Months','male','A playful companion with a happy tail and a heart full of love.',0.00,'../Images/dogs/dog1.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21'),
(15,5,'Coco',NULL,'6 Months','female','A curious little bunny who enjoys exploring and quiet moments.',0.00,'../Images/rabbits/rabbit1.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21'),
(16,3,'Sunny',NULL,'1 Year','male','A cheerful little friend who brings beautiful sounds to every morning.',0.00,'../Images/birds/budgie.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21'),
(17,6,'Peanut',NULL,'4 Months','male','A tiny adventurer who loves discovering new hiding places.',0.00,'../Images/hamsters/hamster1.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21'),
(18,1,'Bella',NULL,'2 Years','female','A sweet and affectionate cat looking for a peaceful forever home.',0.00,'../Images/cats/cat2.jpg','adoption','available','2026-12-15 15:52:21','2026-12-15 15:52:21');
/*!40000 ALTER TABLE `pets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES
(1,8,'Premium Cat Food','Delicious dry food for cats.',18.00,4.9,10,'../Images/products/food.jpg','active','2026-12-15 14:20:55','2026-12-15 17:18:32'),
(2,8,'Daily Dog Food','Everyday meals for happy dogs.',25.00,4.8,10,'../Images/products/dog_food.jpg','active','2026-12-15 14:20:55','2026-12-15 17:18:32'),
(3,9,'Colorful Rope Ball',NULL,8.00,4.7,10,'../Images/products/toy.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(4,9,'Little Teddy Toy',NULL,10.00,4.8,10,'../Images/products/plush_toy.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(5,15,'Rosy Pink Collar',NULL,12.00,4.8,10,'../Images/products/collar.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(6,15,'Classic Brown Collar',NULL,15.00,4.9,10,'../Images/products/brown_collar.jpg','active','2026-12-15 14:20:55','2026-12-15 17:18:32'),
(7,12,'Cozy Round Bed','',25.00,5.0,15,'../Images/products/bed.jpg','active','2026-12-15 14:20:55','2026-12-15 16:18:11'),
(8,12,'Luxury Comfort Bed',NULL,35.00,4.9,10,'../Images/products/rectangle_bed.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(9,13,'Bird Habitat',NULL,45.00,4.7,10,'../Images/products/bird_cage.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(10,13,'Small Animal Habitat',NULL,55.00,4.8,10,'../Images/products/cage.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(11,10,'Soft Grooming Brush',NULL,9.00,4.6,10,'../Images/products/accessory.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55'),
(12,10,'Ceramic Feeding Set',NULL,20.00,4.8,10,'../Images/products/pet_bowls.jpg','active','2026-12-15 14:20:55','2026-12-15 14:20:55');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 19:22:24
