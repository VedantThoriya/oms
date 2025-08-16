# Order Management System (OMS) API

A modular, scalable backend API for a B2B order management platform where clients can place and manage orders for multiple products from suppliers. Built with Node.js, Express, and Prisma ORM.

---

## Features

- Multi-role system: **Admin, Supplier, Buyer**
- JWT-based authentication
- OTP-based login using Twilio
- Product management (CRUD)
- Order management with order history
- Stock management
- Role-based authorization

---

## Tech Stack

- Node.js
- Express.js
- PostgreSQL (via Prisma ORM)
- Joi for request validation
- Twilio for OTP authentication

---

## Setup Instructions

1. **Clone the repo**

git clone <repo_url>
cd <repo_folder>
Install dependencies

npm install
Setup environment variables

Copy .env.example to .env and fill in your credentials

cp .env.example .env
Prisma setup

Generate Prisma client:

bash
Copy
Edit
npx prisma generate
Run migrations (if needed):

npx prisma migrate dev --name init
Start the server

npm run dev
Server will run on http://localhost:5000

API Endpoints (Examples)
Products
GET /api/products – List all products

GET /api/products/:id – Get product by ID

POST /api/products – Create product (Admin/Supplier)

Orders
POST /api/orders – Place an order (Buyer)

PATCH /api/orders/status – Update order status (Admin/Supplier)

Notes
Ensure node_modules is installed.

Never commit your .env with real credentials.

Use .env.example for reference.

Author
Vedant Thoriya
