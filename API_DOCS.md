# Clearora API Documentation

**Base URL**: `http://localhost:5000/api`

## Authentication

All protected admin routes require a valid JWT token sent in an `HttpOnly` cookie. This cookie is automatically set upon successful login.

---

## 1. Services API

### Get All Services
- **Endpoint:** `GET /services`
- **Access:** Public
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "e8b2a3f7-...",
        "name": "Regular Cleaning",
        "slug": "regular-cleaning",
        "description": "Standard cleaning service...",
        "benefits": ["Dusting", "Vacuuming"],
        "inclusions": ["Kitchen", "Bathrooms"],
        "base_price": 120.0,
        "pricing_type": "starting_price",
        "is_active": true,
        "created_at": "2024-10-12T10:00:00.000Z",
        "updated_at": "2024-10-12T10:00:00.000Z"
      }
    ]
  }
  ```

---

## 2. Quotes API

### Submit a Quote Request
- **Endpoint:** `POST /quotes`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "customer": {
      "full_name": "John Doe",
      "email": "john@example.com",
      "phone": "555-0192"
    },
    "address": {
      "postal_code": "London",
      "property_type": "1500 sqft",
      "address_details": "London"
    },
    "service_id": "e8b2a3f7-...",
    "bedrooms": 2,
    "bathrooms": 1,
    "preferred_date": "2024-11-20",
    "preferred_time": "Morning",
    "cleaning_frequency": "One time",
    "additional_requirements": "Please bring eco-friendly products."
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "b1a7d6e4-...",
      "customer_id": "c9d8e7f6-...",
      "address_id": "d8e7f6a5-...",
      "service_id": "e8b2a3f7-...",
      "status": "New",
      "created_at": "2024-10-12T10:30:00.000Z"
    }
  }
  ```

### Get All Quotes
- **Endpoint:** `GET /quotes`
- **Access:** Admin Only
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "b1a7d6e4-...",
        "status": "New",
        "customer": { "full_name": "John Doe", "email": "john@example.com" },
        "service": { "name": "Regular Cleaning" }
      }
    ]
  }
  ```

---

## 3. Bookings API

### Create a Direct Booking
- **Endpoint:** `POST /bookings`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "customer": {
      "full_name": "Online Booker",
      "email": "booker@example.com",
      "phone": "555-1234"
    },
    "address": {
      "postal_code": "Manchester",
      "property_type": "Residential",
      "address_details": "Manchester"
    },
    "service_id": "e8b2a3f7-...",
    "bedrooms": 3,
    "bathrooms": 2,
    "booking_date": "2024-12-01",
    "booking_time": "Morning",
    "cleaning_frequency": "Biweekly",
    "additional_requirements": "Half Bathrooms: 1"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "a9b8c7d6-...",
      "status": "New",
      "created_at": "2024-10-12T11:00:00.000Z"
    }
  }
  ```

### Get All Bookings
- **Endpoint:** `GET /bookings`
- **Access:** Admin Only
- **Response:** Array of booking objects (similar to Quotes structure).

### Update Booking Status
- **Endpoint:** `PATCH /bookings/:id/status`
- **Access:** Admin Only
- **Request Body:**
  ```json
  {
    "status": "Confirmed" 
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "id": "a9b8c7d6-...",
      "status": "Confirmed"
    }
  }
  ```

---

## 4. Contact API

### Send Contact Message
- **Endpoint:** `POST /contacts`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "555-9876",
    "message": "I would like to inquire about office cleaning."
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "f5e4d3c2-...",
      "status": "New"
    }
  }
  ```

### Get Contact Messages
- **Endpoint:** `GET /contacts`
- **Access:** Admin Only
- **Response:** Array of contact messages sorted by newest first.

---

## 5. Customers API

### Get All Customers
- **Endpoint:** `GET /customers`
- **Access:** Admin Only
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c9d8e7f6-...",
        "full_name": "John Doe",
        "email": "john@example.com",
        "phone": "555-0192",
        "addresses": [ ... ]
      }
    ]
  }
  ```

---

## 6. Admin Authentication API

### Login
- **Endpoint:** `POST /auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "admin@clearora.com",
    "password": "securepassword123"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "id": "admin-uuid",
      "name": "Super Admin",
      "email": "admin@clearora.com",
      "role": "Admin",
      "token": "eyJhbGciOiJIUzI1..."
    }
  }
  ```
  *(Note: A cookie named `token` is also set on the client)*

### Get Current Admin Profile
- **Endpoint:** `GET /auth/me`
- **Access:** Admin Only
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "id": "admin-uuid",
      "name": "Super Admin",
      "email": "admin@clearora.com",
      "role": "Admin"
    }
  }
  ```

### Logout
- **Endpoint:** `POST /auth/logout`
- **Access:** Public
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "message": "Logged out successfully"
    }
  }
  ```
  *(Note: Clears the `token` cookie)*
