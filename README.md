---

# Product Catalog – Full‑Stack Exercise

Full‑stack web application that implements a simple product catalog with two roles: **Customer** and **Admin**. Customers can browse and search products, while Admins can manage the catalog (CRUD + bulk discounts) through a protected admin panel.

## Tech Stack

- **Frontend:** React, React Router
- **Backend:** Node.js, Express
- **Auth:** JSON Web Tokens (JWT)
- **Data storage (exercise):** In‑memory arrays (designed to be easily replaced by a real database such as PostgreSQL)

## Features

### Customer

- Public home page (`/`) showing a **paginated** list of products.
- **Search** by product name and **filtering** by category and price range (min/max).
- Product details page (`/product/:id`) with full information for a single product.

### Admin

- Login page (`/login`) with sample users:
  - `admin@example.com / admin123`
  - `customer@example.com / customer123`
- Protected admin route (`/admin`) – only accessible with a valid **admin** JWT.
- Admin panel allows:
  - Creating new products (name, SKU, price, category, description).
  - Editing existing products.
  - Soft‑deleting products.
  - Applying a **bulk discount** to multiple selected products at once.

## Architecture

- **Frontend**

  - Uses React Router for navigation between `/`, `/product/:id`, `/login`, `/admin`.
  - `AuthContext` stores the authenticated user and access token, and attaches the token to all API requests.
  - `ProtectedRoute` component checks `isAuthenticated` and `user.role` before rendering the admin panel.

- **Backend**
  - Express app exposing REST endpoints under `/api`:
    - `POST /api/auth/login` – authenticate user and return JWT.
    - `GET /api/products` – list products with pagination and filters (`page`, `limit`, `search`, `category`, `minPrice`, `maxPrice`).
    - `GET /api/products/:id` – get a single product by id.
    - `POST /api/products` – create product (admin only).
    - `PUT /api/products/:id` – update product (admin only).
    - `DELETE /api/products/:id` – soft delete product (admin only).
    - `POST /api/products/bulk-discount` – apply bulk price discount (admin only).
  - Authentication middleware verifies JWT and attaches `req.user`.
  - Authorization middleware ensures that only admin users can perform write operations.

## Data Model

Even though the current implementation stores data in memory, the code is designed around a logical schema that can be mapped directly to a relational database.

**Users**

- `id`: string (primary key)
- `email`: string (unique)
- `passwordHash`: string
- `role`: `'admin' | 'customer'`
- `isActive`: boolean

**Products**

- `id`: string (primary key)
- `name`: string (indexed for search)
- `sku`: string (unique)
- `price`: number
- `currency`: string
- `category`: string (indexed for filtering)
- `description`: string
- `isActive`: boolean (soft delete)

In a production setup this schema would typically live in PostgreSQL/MySQL behind an ORM such as Prisma or TypeORM, with indices on `users.email` and `(products.category, products.price)` for efficient filtering.

## Security Considerations

The project intentionally focuses on good security practices for a small exercise:

- **Authentication**

  - Users authenticate via `POST /api/auth/login`.
  - The server issues a short‑lived **JWT access token** containing `sub`, `email`, and `role`.

- **Authorization**

  - Every admin‑only route is protected by:
    - `authenticate` middleware – validates the JWT and populates `req.user`.
    - An authorization check that ensures `req.user.role === 'admin'` for write operations.
  - The frontend guards `/admin` using `ProtectedRoute`, but the backend remains the source of truth.

- **API & Input Hardening**
  - All write operations validate required fields (name, price, category, description, etc.).
  - Bulk discount endpoint validates that `discountPercent` is between 0 and 100 and that `productIds` is a non‑empty array.
  - Express is configured with:
    - `helmet()` for basic security headers.
    - `express.json({ limit: "1mb" })` to avoid overly large payloads.
    - `cors()` to control cross‑origin access (can be locked down per environment).

### Potential Future Improvements

If this project were to evolve beyond an exercise:

- Replace in‑memory arrays with a real database (PostgreSQL + Prisma), and add migrations + seed scripts.
- Implement **refresh tokens** stored in HttpOnly cookies and rotate them on each login/refresh.
- Add **rate limiting** to auth and admin endpoints to mitigate brute‑force attacks.
- Introduce a richer **RBAC** model (roles + permissions like `product:read`, `product:write`, `product:discount`).
- Add structured logging and basic metrics (request counts, error rates, p95 latency).

## Getting Started

### Prerequisites

- Node.js (LTS)
- npm or yarn

### Backend

```bash
cd backend
npm install
npm start
# Backend will run on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm start
# Frontend will run on http://localhost:3000 (or 3001 in StackBlitz setup)
```

By default, the frontend expects the backend at `http://localhost:4000/api`. Update the base URL in `frontend/src/api.js` if needed.

## Project Structure

```text
backend/
  index.js
  data/
    users.js
    products.js
  routes/
    auth.js
    products.js
  middleware/
    auth.js
  security/
    jwt.js
  package.json

frontend/
  src/
    api.js
    App.js
    index.js
    context/
      AuthContext.js
    components/
      ProtectedRoute.js
    pages/
      CustomerHome.js
      ProductDetails.js
      LoginPage.js
      AdminPage.js
  public/
    index.html
  package.json
```

---
