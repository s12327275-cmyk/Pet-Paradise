@'
# 🐾 Pet Paradise

### Your Pet's Happiness Starts Here!

Pet Paradise is a full-stack pet shop and adoption management website designed to provide a welcoming, interactive, and user-friendly experience for pet lovers.

The platform allows users to explore pets, purchase pet supplies, submit adoption applications, manage their accounts, and communicate with the store. It also provides a dedicated administration dashboard for managing website operations.

---

## 👩‍💻 Project Developers

| Developer | Role |
|---|---|
| Shaimaa Ghanim | Website Design & Development |
| Bana Sarhan | Website Design & Development |

---

## 🎯 Project Objectives

- Create a modern and responsive pet shop website.
- Provide an enjoyable online shopping experience.
- Encourage responsible pet adoption.
- Provide useful pet care information.
- Manage users, pets, products, and orders efficiently.
- Integrate frontend interfaces with a PHP and MySQL backend.
- Implement authentication and application security measures.

---

## ✨ Main Features

### 🏠 Home & Welcome

- Interactive welcome page.
- Sign-in and guest browsing options.
- Attractive pet-themed interface.
- Responsive navigation.
- Light and dark themes.

### 🐶 Pets

- Browse available pets.
- Explore different animal categories.
- View pet images and information.
- Add pets to favorites.
- Access pet care information.

### 🛍️ Pet Shop

- Browse pet food, toys, accessories, and supplies.
- Product categories and filtering.
- Product prices and ratings.
- Database-driven product information.
- Shopping cart integration.
- Stock availability management.

### ❤️ Favorites

- Save favorite pets and products.
- View and remove saved items.
- Store favorites in the database for authenticated users.

### 🛒 Shopping Cart

- Add products to the cart.
- Increase or decrease quantities.
- Remove products.
- Calculate order totals.
- Validate product availability.

### 📦 Checkout & Orders

- Customer delivery information.
- Order summary.
- Cash on delivery payment method.
- Order confirmation.
- Customer order history.
- Order status tracking.
- Automatic stock updates.

### 🐾 Pet Adoption

- Browse pets available for adoption.
- Submit adoption applications.
- Store applications in the database.
- Prevent duplicate active applications.
- Administrative approval and rejection.
- Update pet availability after adoption approval.

### 📚 Pet Care

- Pet care information.
- Animal-specific care categories.
- Educational content for pet owners.

### 📸 Gallery

- Pet image collection.
- Category filtering.
- Interactive image viewing.

### 👤 User Accounts

- User registration.
- Secure login and logout.
- Customer and administrator roles.
- Profile management.
- Password updates.
- Session-based authentication.

### 💌 Contact

- Contact form.
- Database-driven message storage.
- Administrative message management.
- Reply records.

---

## 👑 Admin Dashboard

Pet Paradise includes a dedicated administration interface that is separate from the customer-facing website.

Administrators can manage:

| Module | Functionality |
|---|---|
| Dashboard | Website statistics and recent activity |
| Pets | Add and update pet information |
| Products | Manage products, prices, and stock |
| Customers | View registered customer accounts |
| Orders | Manage order information and statuses |
| Adoptions | Review and process adoption applications |
| Messages | Read messages and save replies |

The administration system uses role-based access control to restrict administrative operations to authorized accounts.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Interactivity and API integration |
| PHP | Backend development |
| MySQL / MariaDB | Database management |
| PDO | Database connectivity |
| JSON | API responses and data exchange |
| Apache | Web server |
| XAMPP | Local development environment |
| phpMyAdmin | Database administration |
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Pages | Static frontend hosting |
| Visual Studio Code | Development environment |

---

## 🎨 Design & User Experience

The website uses a warm, pet-friendly visual identity inspired by natural colors and comfortable spaces.

### Color Palette

| Color | HEX Code |
|---|---|
| Cream | #FAF5EF |
| Beige | #EAD6C9 |
| Brown | #604334 |
| Soft Pink | #C99587 |
| Dusty Rose | #A87566 |
| Soft White | #FFFDFC |

The interface includes responsive layouts, interactive cards, animations, modal windows, accessible form controls, and theme switching.

---

## 📁 Project Structure

```text
Pet-Paradise/
│
├── welcome.html
├── README.md
├── .gitignore
├── .htaccess
│
├── HTML/
│   ├── index.html
│   ├── pets.html
│   ├── shop.html
│   ├── care.html
│   ├── adoption.html
│   ├── gallery.html
│   ├── about.html
│   ├── contact.html
│   ├── register.html
│   ├── login.html
│   ├── profile.html
│   ├── checkout.html
│   ├── orders.html
│   └── admin.html
│
├── CSS/
│   ├── style.css
│   ├── entrance.css
│   ├── orders.css
│   └── admin.css
│
├── JavaScript/
│   ├── main.js
│   ├── entrance.js
│   ├── catalog.js
│   ├── shopping.js
│   ├── shopping-ui.js
│   ├── checkout.js
│   ├── orders.js
│   ├── adoption.js
│   ├── contact.js
│   └── admin.js
│
├── Images/
│
├── Backend/
│   ├── config/
│   ├── auth/
│   ├── users/
│   ├── categories/
│   ├── pets/
│   ├── products/
│   ├── favorites/
│   ├── cart/
│   ├── orders/
│   ├── adoption/
│   ├── contact/
│   └── admin/
│
└── Database/
    ├── pet_paradise.sql
    ├── security_migration.sql
    └── .htaccess
```

---

## 🗄️ Database Structure

The Pet Paradise database contains 11 main tables.

| Table | Description |
|---|---|
| users | Customer and administrator accounts |
| categories | Pet and product categories |
| pets | Pet information and availability |
| products | Product details, prices, and stock |
| favorites | User favorite items |
| cart_items | Shopping cart items |
| orders | Customer orders |
| order_items | Individual order items |
| adoptions | Pet adoption applications |
| messages | Customer contact messages |
| login_attempts | Failed login attempt records |

The database uses relational tables, primary keys, foreign keys, and indexes to support data integrity and efficient operations.

### Database Relationships

- Users can have multiple favorites.
- Users can have multiple shopping cart items.
- Users can place multiple orders.
- Each order can contain multiple order items.
- Categories organize pets and products.
- Pets can receive adoption applications.
- Users can submit contact messages.

The public SQL export contains the database structure and catalog data without private customer records.

---

## 🔗 Backend API Modules

| Module | Purpose |
|---|---|
| auth | Registration, login, logout, and session checking |
| users | Profile and password management |
| categories | Retrieve available categories |
| pets | Retrieve pet information |
| products | Retrieve product information |
| favorites | Retrieve and manage favorite items |
| cart | Retrieve and manage shopping cart items |
| orders | Create and retrieve customer orders |
| adoption | Retrieve adoption pets and submit applications |
| contact | Submit customer messages |
| admin | Administrative management operations |

The frontend communicates with the backend using JavaScript Fetch requests and JSON responses.

---

## 🔐 Security & Protection

The project implements several application security measures:

- Password hashing using PHP password_hash().
- Password verification using password_verify().
- PDO prepared statements.
- Session-based authentication.
- Role-based administrator authorization.
- Login attempt rate limiting.
- Session ID regeneration.
- Session inactivity timeout of 30 minutes.
- Maximum session lifetime of 8 hours.
- HttpOnly session cookies.
- SameSite cookie protection.
- Request origin validation.
- Server-side input validation.
- Safer DOM rendering for dynamic pet information.
- Restricted access to sensitive configuration files.
- Apache security headers.
- Database credentials excluded from Git tracking.
- Private database backups stored outside the repository.

Security testing has been performed in the local development environment. Production deployment requires additional configuration and verification.

---

## ⚙️ Installation & Setup

### Requirements

- XAMPP
- Apache
- PHP 8 or later
- MySQL or MariaDB
- Git
- A modern web browser

### Step 1: Clone the Repository

```bash
git clone https://github.com/s12327275-cmyk/Pet-Paradise.git
```

Place the project inside:

```text
C:\xampp\htdocs\Pet-Paradise
```

### Step 2: Start XAMPP

Open the XAMPP Control Panel and start:

- Apache
- MySQL

### Step 3: Import the Database

1. Open phpMyAdmin.
2. Create a database named pet_paradise.
3. Select utf8mb4_unicode_ci as the collation.
4. Import Database/pet_paradise.sql.

The public database export includes the required tables and catalog data.

### Step 4: Configure Database Connection

Copy:

```text
Backend/config/database.example.php
```

To:

```text
Backend/config/database.local.php
```

Update the local configuration with your database credentials.

Example configuration:

```php
<?php

return [
    'host' => '127.0.0.1',
    'port' => 3307,
    'dbname' => 'pet_paradise',
    'username' => 'YOUR_DATABASE_USERNAME',
    'password' => 'YOUR_DATABASE_PASSWORD'
];
```

The original development environment uses database port 3307. Other installations may use port 3306.

Never upload the local configuration file or real database credentials to a public repository.

### Step 5: Open the Website

```text
http://localhost/Pet-Paradise/welcome.html
```

### Step 6: Create an Administrator Account

Register an account through the website.

Using an authorized database administrator account, assign the administrator role to the intended user:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'YOUR_ADMIN_EMAIL';
```

Replace the placeholder with the registered administrator email.

No default administrator password is included in the public database export.

---

## 🌐 Project Links

### Local Full-Stack Website

http://localhost/Pet-Paradise/welcome.html

### Local Home Page

http://localhost/Pet-Paradise/HTML/index.html

### Local Admin Dashboard

http://localhost/Pet-Paradise/HTML/admin.html

### GitHub Repository

https://github.com/s12327275-cmyk/Pet-Paradise

### GitHub Pages

https://s12327275-cmyk.github.io/Pet-Paradise/welcome.html

**Note:** GitHub Pages supports static frontend hosting only. PHP and MySQL functionality requires a compatible web server.

---

## 🧪 Testing

Development testing covers the following areas:

- User registration and authentication.
- Profile management.
- Pet and product retrieval.
- Favorites and shopping cart operations.
- Checkout and order creation.
- Product stock updates.
- Adoption application submission.
- Contact message submission.
- Administrative management.
- PHP syntax validation.
- Login attempt rate limiting.
- Cross-origin request rejection.
- Sensitive file access restrictions.

Additional production testing is required before public deployment.

---

## 💾 Database Backup

The project includes a public database export containing:

- Database table definitions.
- Database relationships.
- Pet categories.
- Product categories.
- Pet catalog data.
- Product catalog data.
- Security-related table definitions.

Private customer information and account records are excluded from the public export.

A separate full backup is maintained locally and is not included in the public repository.

---

## 🚀 Future Improvements

- Full-stack online deployment.
- Online payment gateway integration.
- Email notifications.
- Advanced product search.
- Customer product reviews.
- Delivery tracking.
- Enhanced analytics and reporting.
- Additional accessibility improvements.
- Automated application testing.

---

## 📌 Project Status

| Component | Status |
|---|---|
| Frontend | Implemented |
| Backend | Implemented |
| Database | Implemented |
| Authentication | Implemented |
| Shopping System | Implemented |
| Adoption System | Implemented |
| Contact System | Implemented |
| Admin Dashboard | Implemented |
| Security Measures | Implemented - further verification required |
| Database Export | Completed |
| Documentation | Completed |
| Full-Stack Online Hosting | Pending |

---

## 🤎 About Pet Paradise

Pet Paradise combines technology, creativity, and a love for animals to create a digital platform that makes pet shopping, adoption, and care information more accessible.

The project demonstrates practical full-stack web development through the integration of frontend design, backend programming, relational databases, authentication, and administrative management.

---

## © Project Credits

Designed and Developed by:

**Shaimaa Ghanim & Bana Sarhan**

**2026**

Made with love for pets. 🐾

---

# 🐾 Pet Paradise

### A Little Paradise for Every Pet.
'@ | Set-Content -Path "README.md" -Encoding UTF8

Write-Host "README CREATED SUCCESSFULLY!" -ForegroundColor Green