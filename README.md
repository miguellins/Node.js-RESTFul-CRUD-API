# Node.js RESTFul CRUD API

A secure and scalable **CRUD API** built with **Node.js**, **Express**, and **MongoDB (Mongoose)**.

---

## Features

✅ **RESTful Design** — Clean and resource-oriented routes  
✅ **User Authentication** — Secure login/signup with hashed passwords and JWT  
✅ **Role-based Access Control** — Restrict routes by user role (e.g., admin)  
✅ **Global Error Handling** — Centralized middleware for predictable responses  
✅ **Input Sanitization** — Protects against **NoSQL Injection**  
✅ **Helmet Security** — Adds secure HTTP headers  
✅ **Rate Limiting** — Throttles excessive requests  
✅ **Environment Variables** — Managed with `.env` for easy configuration  
✅ **MongoDB Atlas Support** — Fully compatible with cloud databases

---

## ⚙️ Installation

```bash
# 1. Clone the repository
git clone https://github.com/miguellins/Node.js-RESTFul-CRUD-API.git

# 2. Navigate to the folder
cd Node.js-RESTFul-CRUD-API

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp config.env.example config.env

# 5. Run the server (development)
npm run dev
```

---

# Environment Variables (config.env)

| Variable         | Description                                       | Example                                          |
| ---------------- | ------------------------------------------------- | ------------------------------------------------ |
| `PORT`           | Server port                                       | `3000`                                           |
| `DATABASE`       | MongoDB connection string                         | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `JWT_SECRET`     | Secret key for signing JWT tokens (32 characters) | `supersecurekey123!`                             |
| `JWT_EXPIRES_IN` | JWT expiration time                               | `90d`                                            |

---

# Users

| Method   | Endpoint                          | Description                       | Auth   |
| -------- | --------------------------------- | --------------------------------- | ------ |
| `POST`   | `/api/v1/users/signup`            | Create a new user and receive JWT | Public |
| `POST`   | `/api/v1/users/login`             | Login                             | Public |
| `GET`    | `/api/v1/users`                   | Get all users                     | Public |
| `GET`    | `/api/v1/users/:id`               | Get user by ID                    | Public |
| `PATCH`  | `/api/v1/users/:id`               | Update user data                  | Admin  |
| `PATCH`  | `/api/v1/users/updatePassword:id` | Update Password                   | Admin  |
| `DELETE` | `/api/v1/users/:id`               | Delete user                       | Admin  |

---

# Products

| Method   | Endpoint               | Description          | Auth   |
| -------- | ---------------------- | -------------------- | ------ |
| `GET`    | `/api/v1/products`     | Get all products     | Public |
| `POST`   | `/api/v1/products`     | Create a new product | Public |
| `GET`    | `/api/v1/products/:id` | Get product by ID    | Public |
| `PATCH`  | `/api/v1/products/:id` | Update product       | Admin  |
| `DELETE` | `/api/v1/products/:id` | Delete product       | Admin  |

---

# Security Layers

| Middleware                        | Purpose                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `helmet()`                        | Adds secure HTTP headers                                           |
| `express.json({ limit: "10kb" })` | Prevents large payloads                                            |
| `rateLimit()`                     | Limits repeated requests from same IP                              |
| `sanitizeRequest()`               | Removes keys starting with `$` or `_` (NoSQL Injection prevention) |
| `bcryptjs`                        | Hashes user passwords                                              |
| `jsonwebtoken`                    | Authenticates users with tokens                                    |

---

# Example Request (Signup)

```
POST /api/v1/users/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "passwordConfirm": "securepassword123",
  "role": "admin"
}

```

## Response

```
{
  "status": "Successfully Signed Up",
  "token": "your.jwt.token",
  "data": {
    "user": {
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin"
    }
  }
}

```
