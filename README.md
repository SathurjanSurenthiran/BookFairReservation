# 📚 Book Fair Reservation System

A secure web-based **Book Reservation System** for managing book fairs, exhibition halls, stalls, users, reservations, and payments.

The system was developed with a focus on both **functionality and application security**, following security practices inspired by the **OWASP Top 10**.

---

## 📌 Project Overview

The Book Reservation System allows users to register, authenticate, browse available exhibition stalls, make reservations, and manage their bookings.

The system supports different user roles with role-based access control.

### Main Features

* 👤 User registration and login
* 🔐 JWT-based authentication
* 🍪 Secure cookie-based token storage
* 👥 Role-based access control
* 🏢 Exhibition hall management
* 🏪 Stall management
* 📚 Genre management
* 🎫 Stall reservation
* 📅 Reservation management
* 💳 Payment management
* 📱 QR code generation for reservations
* 🔒 Input validation
* 🛡️ Secure API endpoints
* 🗄️ MySQL database
* 🔍 Security testing based on OWASP Top 10

---

# 🛠️ Technology Stack

## Backend

* Java
* Spring Boot
* Spring Security
* Spring Data JPA
* Hibernate
* JWT
* BCrypt
* Maven

## Frontend

* React
* JavaScript
* HTML
* CSS
* Axios

## Database

* MySQL
* MySQL Workbench

## Development Tools

* IntelliJ IDEA
* Visual Studio Code
* Git
* GitHub
* Postman
* MySQL Workbench

---

# 🏗️ System Architecture

The application follows a client-server architecture.

```text
┌──────────────────────────┐
│      React Frontend      │
│                          │
│  Login / Registration    │
│  Hall & Stall Management │
│  Reservations            │
│  Payments                │
└────────────┬─────────────┘
             │
             │ HTTP / REST API
             ▼
┌──────────────────────────┐
│     Spring Boot API      │
│                          │
│  Authentication          │
│  Authorization           │
│  Validation              │
│  Business Logic          │
│  Security                │
└────────────┬─────────────┘
             │
             │ JPA / Hibernate
             ▼
┌──────────────────────────┐
│        MySQL             │
│                          │
│  Users                   │
│  Halls                   │
│  Genres                  │
│  Stalls                  │
│  Reservations            │
│  Payments                │
└──────────────────────────┘
```

---

# 📂 Project Structure

A typical project structure is:

```text
BookReservationSystem/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/example/bookreservation/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── repository/
│   │   │   │       ├── security/
│   │   │   │       ├── service/
│   │   │   │       └── exception/
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   │
│   │   └── test/
│   │
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── utils/
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# ⚙️ Prerequisites

Make sure the following are installed:

```text
Java 17+
Node.js 18+
npm
MySQL 8+
Maven
Git
```

You can verify the installations:

```bash
java -version
node -v
npm -v
mysql --version
mvn -version
git --version
```

---

# 🗄️ Database Setup

## 1. Create the Database

Open **MySQL Workbench** and execute:

```sql
CREATE DATABASE IF NOT EXISTS bookreservation;

USE bookreservation;
```

---

## 2. Create Database Tables

If your Spring Boot application uses Hibernate/JPA to generate tables automatically, configure:

```properties
spring.jpa.hibernate.ddl-auto=update
```

Then start the backend application.

Hibernate will create/update the required database tables based on your entity classes.

---

## 3. Insert Sample Data

After the tables have been created, sample data can be inserted using SQL queries.

Example:

```sql
INSERT INTO halls (id, description, hall_name) VALUES
    (1, 'Main exhibition hall', 'Hall A'),
    (2, 'Secondary hall', 'Hall B'),
    (3, 'Premium publishers hall', 'Hall C'),
    (4, 'Outdoor temporary hall', 'Hall D'),
    (5, 'Conference hall', 'Hall E');
```

Example genres:

```sql
INSERT INTO genres (id, name) VALUES
    (1, 'Fiction'),
    (2, 'Science'),
    (3, 'Technology'),
    (4, 'History'),
    (5, 'Children');
```

---

# 🔐 Environment Configuration

Sensitive credentials should **not** be hardcoded in the source code.

Create your environment configuration according to your project setup.

Example:

```properties
server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/bookreservation
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update

jwt.secret=${JWT_SECRET}
```

Example environment variables:

```text
DB_USERNAME=root
DB_PASSWORD=your_database_password
JWT_SECRET=your_long_random_secret
```

⚠️ **Never commit `.env` files or secrets to GitHub.**

Add sensitive files to `.gitignore`:

```gitignore
.env
*.env
application-local.properties
application-secret.properties
```

---

# 🚀 Running the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies and build:

```bash
mvn clean install
```

Run the application:

```bash
mvn spring-boot:run
```

The backend will normally run at:

```text
http://localhost:8080
```

---

# 🚀 Running the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

# 🔑 Authentication

The application uses **JWT-based authentication**.

The authentication process works as follows:

```text
User
 ↓
Login
 ↓
Spring Boot Authentication
 ↓
Verify Email + Password
 ↓
BCrypt Password Verification
 ↓
Generate JWT
 ↓
Set Authentication Cookie
 ↓
Browser Stores Cookie
 ↓
Protected API Request
 ↓
JWT Validation
 ↓
Authorization
 ↓
Access Granted
```

---

# 🍪 Cookie-Based JWT Authentication

Authentication tokens are stored in cookies rather than `localStorage`.

The preferred secure configuration is:

```text
HttpOnly
Secure
SameSite
```

### HttpOnly

Prevents JavaScript from directly reading the authentication cookie.

This reduces the risk of token theft through client-side JavaScript.

### Secure

Ensures the cookie is transmitted only over HTTPS in production.

### SameSite

Controls whether cookies are sent with cross-site requests and helps reduce CSRF-related risks.

Example Spring configuration:

```java
ResponseCookie cookie = ResponseCookie.from("access_token", token)
        .httpOnly(true)
        .secure(true)
        .sameSite("Strict")
        .path("/")
        .maxAge(Duration.ofHours(1))
        .build();

response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
```

> During local HTTP development, `secure(true)` may need to be adjusted depending on your local setup. For production, HTTPS should be used.

---

# 🛡️ Security Implementation

The application was reviewed against common OWASP Top 10 security risks.

---

# 1. Broken Access Control

### Problem

Users could potentially access functionality that should be restricted to another role or another user.

### Solution

Authorization is enforced on the backend.

For example:

```java
@PreAuthorize("hasRole('EMPLOYEE')")
@GetMapping("/admin/users")
public ResponseEntity<?> getUsers() {
    return ResponseEntity.ok(userService.getAllUsers());
}
```

The backend verifies the user's role before processing the request.

### Protection

```text
Frontend
   ↓
API Request
   ↓
JWT Authentication
   ↓
Role Authorization
   ↓
Controller
```

This prevents users from bypassing frontend restrictions by directly calling APIs.

---

# 2. Identification and Authentication Failures

### Problem

Weak authentication mechanisms can allow attackers to access accounts or bypass login protection.

### Solution

The application uses:

* BCrypt password hashing
* JWT authentication
* Secure cookies
* Authentication middleware/filter
* Token expiration
* Role-based authorization

Passwords are never stored as plain text.

Instead of:

```text
1234
```

the database stores:

```text
$2a$10$...
```

---

# 3. Authentication Bypass

### Problem

An attacker may attempt to directly access protected endpoints without logging in.

For example:

```text
GET /api/reservations
```

### Solution

Protected endpoints require a valid JWT.

```text
Request
   ↓
JWT Filter
   ↓
Read Cookie
   ↓
Validate JWT
   ↓
Identify User
   ↓
Check Authorization
   ↓
Controller
```

Invalid or missing authentication results in:

```text
401 Unauthorized
```

Unauthorized role access results in:

```text
403 Forbidden
```

---

# 4. Injection

### Problem

Directly concatenating user input into SQL queries can result in SQL Injection.

Unsafe example:

```java
String query =
    "SELECT * FROM users WHERE email = '" + email + "'";
```

### Solution

The application uses Spring Data JPA/Hibernate and parameterized database access.

Example:

```java
Optional<User> findByEmail(String email);
```

Instead of constructing SQL manually, JPA handles parameter binding.

Input validation is also performed before processing user-controlled data.

---

# 5. Cryptographic Failures

### Problem

Sensitive information such as passwords and application secrets can be exposed when stored or transmitted insecurely.

### Solution

The application protects sensitive information using:

* BCrypt password hashing
* Environment variables for secrets
* HTTPS in production
* Secure authentication cookies
* JWT signing secrets stored outside source code

Example:

```properties
jwt.secret=${JWT_SECRET}
```

instead of:

```properties
jwt.secret=mysecret123
```

---

# 6. Security Misconfiguration

The application was reviewed for insecure configuration.

### CORS

The backend should only allow trusted frontend origins.

Example:

```java
configuration.setAllowedOrigins(
    List.of("http://localhost:5173")
);
```

For production, replace this with the actual deployed frontend domain.

Avoid unnecessarily using:

```text
*
```

for authenticated applications.

### Error Handling

Internal stack traces should not be returned to clients.

Instead of:

```text
NullPointerException
at com.example...
at service...
at controller...
```

the API should return a controlled response:

```json
{
  "message": "An unexpected error occurred"
}
```

Detailed errors can be logged internally.

---

# 7. Vulnerable and Outdated Components

Third-party dependencies can contain known vulnerabilities.

The project dependencies should be regularly reviewed and updated.

For Maven:

```bash
mvn dependency:tree
```

The dependency versions in `pom.xml` should be kept up to date.

Security scanning should also be performed regularly using appropriate dependency scanning tools.

Updating dependencies helps reduce exposure to known vulnerabilities.

---

# 8. Software and Data Integrity Failures

Important business information should not be trusted directly from the frontend.

For example, the client should not be allowed to determine the final reservation price.

An attacker could modify:

```json
{
  "amount": 40000
}
```

to:

```json
{
  "amount": 1
}
```

### Solution

The backend should retrieve the actual stall price from the database and calculate the reservation total.

```text
Frontend
   ↓
Stall ID
   ↓
Backend
   ↓
Database
   ↓
Get Actual Stall Price
   ↓
Calculate Total
   ↓
Create Reservation
```

The server remains responsible for important business values.

---

# 9. Server-Side Request Forgery (SSRF)

SSRF occurs when an application makes server-side requests to URLs controlled by users without proper validation.

The application was reviewed to ensure that user-controlled URLs are not blindly fetched by the backend.

If external URL requests are required in future features, the following protections should be considered:

* Allowlist trusted domains
* Block localhost
* Block private IP ranges
* Validate URL schemes
* Limit redirects
* Apply network restrictions

For example, requests to:

```text
http://localhost
```

should be blocked when access to internal services is not required.

---

# 10. Insecure Design

Important business rules must be enforced by the backend.

For example:

```text
Maximum 3 stalls per business
```

should not be enforced only in React.

An attacker could bypass the frontend and send multiple API requests.

The backend therefore validates rules such as:

* Maximum stall limit
* Stall availability
* Reservation ownership
* Reservation status
* Payment status
* User permissions
* Reservation amount

The frontend provides the user interface, while the backend enforces the actual rules.

---

# 11. Logging and Monitoring Failures

Security-related events should be logged so that suspicious behavior can be investigated.

Useful events include:

```text
Failed login
Successful login
Unauthorized access
Admin actions
Reservation changes
Payment failures
Application errors
```

However, sensitive information should never be logged.

Never log:

```text
Passwords
JWT tokens
JWT secrets
Database passwords
Payment credentials
```

Logging should provide useful information without exposing sensitive data.

---

# 🧪 Security Testing

The application was tested after implementing the security controls.

## Authentication Test

Attempt to access a protected endpoint without authentication:

```text
GET /api/reservations
```

Expected:

```text
401 Unauthorized
```

---

## Authorization Test

Attempt to access an employee-only endpoint using a vendor account.

Expected:

```text
403 Forbidden
```

---

## ID Manipulation Test

Change a reservation ID in the request:

```text
/api/reservations/2
```

The backend checks whether the authenticated user actually has permission to access reservation `2`.

Unauthorized access is rejected.

---

## Input Validation Test

Send invalid values:

```json
{
  "amount": -5000
}
```

The backend should reject the request.

Expected:

```text
400 Bad Request
```

---

## Cookie Security Test

Authentication cookies should be checked for:

```text
HttpOnly
Secure
SameSite
```

These settings help protect authentication tokens from common browser-based attacks.

---

# 🔄 Secure Request Flow

A protected request follows this general flow:

```text
┌───────────────┐
│    Browser    │
└───────┬───────┘
        │
        │ JWT Cookie
        ▼
┌───────────────────────┐
│ Spring Security Filter│
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│     JWT Validation    │
│                       │
│ • Signature           │
│ • Expiration          │
│ • User                │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ Authorization Check   │
│                       │
│ • Role                │
│ • Ownership           │
│ • Permissions         │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│       Controller      │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│       Service         │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│        MySQL          │
└───────────────────────┘
```

---

# 📊 OWASP Security Improvements

| OWASP Category                           | Implemented Protection                       |
| ---------------------------------------- | -------------------------------------------- |
| Broken Access Control                    | Backend role and ownership checks            |
| Identification & Authentication Failures | JWT + BCrypt + secure cookies                |
| Injection                                | JPA, parameterized queries, input validation |
| Cryptographic Failures                   | BCrypt and protected secrets                 |
| Security Misconfiguration                | CORS and controlled error handling           |
| Vulnerable & Outdated Components         | Dependency review and updates                |
| Software & Data Integrity Failures       | Server-side business validation              |
| SSRF                                     | URL validation and request restrictions      |
| Insecure Design                          | Backend-enforced business rules              |
| Logging & Monitoring Failures            | Security event and error logging             |

---

# 📌 Important Security Practices

When deploying this application, make sure to:

* Use HTTPS
* Never commit passwords or secrets to GitHub
* Use strong JWT secrets
* Use secure cookie settings
* Keep dependencies updated
* Restrict CORS to trusted origins
* Validate all user input
* Enforce authorization on the backend
* Never trust frontend-calculated prices
* Avoid exposing stack traces
* Never log passwords or authentication tokens
* Use a dedicated database user
* Regularly perform security testing

---

# 🤝 Git Setup

Initialize Git:

```bash
git init
```

Add files:

```bash
git add .
```

Create the initial commit:

```bash
git commit -m "feat: initial setup of book reservation system"
```

Connect the GitHub repository:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

Rename the branch:

```bash
git branch -M main
```

Push the project:

```bash
git push -u origin main
```

---

# ⚠️ Security Notice

This project is developed for educational and academic purposes.

Security controls should be reviewed and tested again before using the system in a real production environment.

Security configurations such as cookie attributes, CORS origins, HTTPS, JWT expiration, database permissions, and secret management must be adapted to the actual deployment environment.

---

# 👨‍💻 Author

**Sathurjan Surenthiran**

BSc (Hons) Software Engineering

University of Kelaniya

---

# 📄 License

This project is intended for educational purposes.
