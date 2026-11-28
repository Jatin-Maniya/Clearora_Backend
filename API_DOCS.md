# Clearora API Documentation

**Base URL**: `http://localhost:5000/api`

## Authentication

All protected admin routes require a valid JWT token sent either in an `HttpOnly` cookie (`token`) or via `Authorization: Bearer <token>`. The cookie is automatically set upon successful login.

---

## 1. Services & Pricing API

### Get All Services
- **Endpoint:** `GET /services`
- **Access:** Public (returns `is_active: true` services; pass `?all=true` as an authenticated Admin to include inactive services; optional `?pricing_type=starting_price|hourly|custom|quote_required`)

### Get Single Service (Individual Service Page)
- **Endpoint:** `GET /services/:slugOrId`
- **Access:** Public
- **Response:** Single service object matching the `slug` or `id` (`404` if not found).

### Create / Update / Delete Service
- **Endpoints:**
  - `POST /services` (Admin Only, validated)
  - `PATCH /services/:id` (Admin Only, partial validation)
  - `DELETE /services/:id` (Admin Only)

---

## 2. Quote / Cleaning-Time Estimator & Quotes API

### Cleaning-Time & Price Estimator
- **Endpoints:** `POST /quotes/estimate` or `POST /estimate`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "service_type": "Deep Cleaning",
    "property_type": "House",
    "bedrooms": 3,
    "bathrooms": 2,
    "cleaning_frequency": "Biweekly"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "service": { "name": "Deep Cleaning", "pricing_type": "starting_price", "base_price": 250 },
      "property_type": "House",
      "bedrooms": 3,
      "bathrooms": 2,
      "cleaning_frequency": "Biweekly",
      "estimated_hours": 6,
      "frequency_discount_percent": 10,
      "estimated_price_min": 329,
      "estimated_price_max": 394,
      "requires_custom_quote": false
    }
  }
  ```

### Submit a Quote Request
- **Endpoint:** `POST /quotes`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "customer": {
      "full_name": "John Doe",
      "email": "john@example.com",
      "phone": "5550192123"
    },
    "address": {
      "postal_code": "SW1A 1AA",
      "property_type": "Apartment",
      "address_details": "London"
    },
    "service_type": "Regular Cleaning",
    "bedrooms": 2,
    "bathrooms": 1,
    "preferred_date": "2026-12-01",
    "preferred_time": "Morning",
    "cleaning_frequency": "One time",
    "additional_requirements": "Please bring eco-friendly products."
  }
  ```

### Manage Quotes (Admin Only)
- **Endpoints:**
  - `GET /quotes` (supports `?page=`, `?limit=`, `?search=`, `?status=`, `?service=`, `?startDate=`, `?endDate=`)
  - `GET /quotes/:id`
  - `PATCH /quotes/:id/status` — valid statuses: `New`, `Pending`, `Contacted`, `Quoted`, `Converted`, `Confirmed`, `Completed`, `Cancelled`. Setting `status: "Converted"` automatically creates a corresponding `Booking` record (`Confirmed`) inside a transaction without creating duplicates.
  - `DELETE /quotes/:id`

---

## 3. Bookings API

### Create a Direct Booking
- **Endpoint:** `POST /bookings`
- **Access:** Public
- **Request Body:** Same as `POST /quotes`, with required `booking_date` and `booking_time`.

### Manage Bookings (Admin Only)
- **Endpoints:**
  - `GET /bookings` (supports `?page=`, `?limit=`, `?search=`, `?status=`, `?service=`, `?startDate=`, `?endDate=`)
  - `GET /bookings/:id`
  - `PATCH /bookings/:id/status` — valid statuses: `New`, `Contacted`, `Quoted`, `Confirmed`, `Completed`, `Cancelled`
  - `DELETE /bookings/:id`

---

## 4. Reviews API

### Get Reviews
- **Endpoint:** `GET /reviews`
- **Access:** Public (returns approved reviews only plus `meta.averageRating`); `?all=true` requires Admin authentication (`401` otherwise).

### Submit a Review
- **Endpoint:** `POST /reviews`
- **Access:** Public (always saved with `is_approved: false` until approved by an Admin)

### Moderate Reviews (Admin Only)
- **Endpoints:**
  - `PATCH /reviews/:id`
  - `PATCH /reviews/:id/approve` (`{ "is_approved": true }`)
  - `DELETE /reviews/:id`

---

## 5. Contact API

*(Mounted on both `/api/contact` and `/api/contacts`)*

- **Public:** `POST /contact` (or `POST /contacts`)
- **Admin Only:**
  - `GET /contact` (supports `?status=`, `?search=`, `?page=`, `?limit=`)
  - `PATCH /contact/:id/status` — valid statuses: `New`, `Read`, `Replied`, `Resolved`, `Archived`
  - `DELETE /contact/:id`

---

## 6. Customers API (Admin Only)

- `GET /customers` (supports `?page=`, `?limit=`, `?search=`, `?startDate=`, `?endDate=`)
- `GET /customers/:id`
- `PATCH /customers/:id`
- `DELETE /customers/:id` (cascades to associated addresses, quotes, and bookings)

---

## 7. Admin Dashboard & Authentication API

- `POST /auth/login` (Public)
- `POST /auth/logout` (Public)
- `GET /auth/me` (Admin Only)
- `GET /dashboard` (Admin Only — returns `stats`, `summary` (`newQuotes`, `upcomingBookings`, `completedJobs`, `unreadContacts`, `pendingReviews`), `chartData`, `recentQuotes`, and `recentBookings`)
