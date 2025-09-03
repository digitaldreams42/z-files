# API Documentation

This document provides documentation for the ZFiles platform APIs.

## Authentication

All API endpoints require authentication unless otherwise specified.

### Login

```
POST /api/auth/login
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "user": {
    "uid": "user123",
    "email": "user@example.com",
    "displayName": "User Name",
    "roles": ["buyer"]
  },
  "token": "jwt_token_here"
}
```

### Register

```
POST /api/auth/register
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "User Name"
}
```

**Response:**

```json
{
  "user": {
    "uid": "user123",
    "email": "user@example.com",
    "displayName": "User Name",
    "roles": ["buyer"]
  },
  "token": "jwt_token_here"
}
```

## Users

### Get User Profile

```
GET /api/users/{userId}
```

**Response:**

```json
{
  "uid": "user123",
  "email": "user@example.com",
  "displayName": "User Name",
  "photoURL": "https://example.com/photo.jpg",
  "emailVerified": true,
  "roles": ["buyer", "seller"],
  "tpin": "123456789",
  "kycStatus": "approved"
}
```

### Update User Profile

```
PUT /api/users/{userId}
```

**Request Body:**

```json
{
  "displayName": "New Name",
  "photoURL": "https://example.com/newphoto.jpg"
}
```

**Response:**

```json
{
  "uid": "user123",
  "email": "user@example.com",
  "displayName": "New Name",
  "photoURL": "https://example.com/newphoto.jpg",
  "emailVerified": true,
  "roles": ["buyer", "seller"],
  "tpin": "123456789",
  "kycStatus": "approved"
}
```

## Sellers

### Get Seller Profile

```
GET /api/sellers/{sellerId}
```

**Response:**

```json
{
  "sellerId": "seller123",
  "userId": "user123",
  "profile": {
    "displayName": "Tech Store",
    "slug": "tech-store",
    "subdomain": "techstore",
    "logo": "https://example.com/logo.jpg",
    "colors": {
      "primary": "#3b82f6",
      "secondary": "#64748b"
    },
    "socials": {
      "facebook": "https://facebook.com/techstore",
      "twitter": "https://twitter.com/techstore"
    },
    "about": "We sell the latest tech gadgets"
  },
  "kyc": {
    "status": "approved",
    "docs": ["id_front.jpg", "id_back.jpg"],
    "tpin": "123456789"
  },
  "payout": {
    "methods": ["mobileMoney", "bankTransfer"],
    "defaultMethod": "mobileMoney",
    "schedule": "weekly"
  },
  "preferences": {
    "currencyDefault": "ZMW",
    "taxPolicy": {
      "vatRate": 16,
      "applyVAT": true
    },
    "refundWindowDays": 14
  }
}
```

### Update Seller Profile

```
PUT /api/sellers/{sellerId}
```

**Request Body:**

```json
{
  "profile": {
    "displayName": "New Tech Store",
    "about": "We sell the latest and greatest tech gadgets"
  }
}
```

**Response:**

```json
{
  "sellerId": "seller123",
  "userId": "user123",
  "profile": {
    "displayName": "New Tech Store",
    "slug": "tech-store",
    "subdomain": "techstore",
    "logo": "https://example.com/logo.jpg",
    "colors": {
      "primary": "#3b82f6",
      "secondary": "#64748b"
    },
    "socials": {
      "facebook": "https://facebook.com/techstore",
      "twitter": "https://twitter.com/techstore"
    },
    "about": "We sell the latest and greatest tech gadgets"
  },
  "kyc": {
    "status": "approved",
    "docs": ["id_front.jpg", "id_back.jpg"],
    "tpin": "123456789"
  },
  "payout": {
    "methods": ["mobileMoney", "bankTransfer"],
    "defaultMethod": "mobileMoney",
    "schedule": "weekly"
  },
  "preferences": {
    "currencyDefault": "ZMW",
    "taxPolicy": {
      "vatRate": 16,
      "applyVAT": true
    },
    "refundWindowDays": 14
  }
}
```

## Products

### Get Products

```
GET /api/products
```

**Query Parameters:**

- `sellerId` (optional): Filter by seller
- `type` (optional): Filter by product type
- `limit` (optional): Number of products to return (default: 10)
- `offset` (optional): Number of products to skip (default: 0)

**Response:**

```json
[
  {
    "productId": "product123",
    "sellerId": "seller123",
    "type": "digital",
    "title": "Ebook",
    "slug": "ebook",
    "description": "An amazing ebook",
    "media": ["https://example.com/image.jpg"],
    "price": 29.99,
    "currency": "ZMW",
    "variants": [],
    "files": ["https://example.com/file.pdf"],
    "status": "published",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Get Product

```
GET /api/products/{productId}
```

**Response:**

```json
{
  "productId": "product123",
  "sellerId": "seller123",
  "type": "digital",
  "title": "Ebook",
  "slug": "ebook",
  "description": "An amazing ebook",
  "media": ["https://example.com/image.jpg"],
  "price": 29.99,
  "currency": "ZMW",
  "variants": [],
  "files": ["https://example.com/file.pdf"],
  "status": "published",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Create Product

```
POST /api/products
```

**Request Body:**

```json
{
  "type": "digital",
  "title": "New Ebook",
  "description": "An amazing new ebook",
  "price": 39.99,
  "currency": "ZMW",
  "media": ["https://example.com/image.jpg"],
  "files": ["https://example.com/file.pdf"]
}
```

**Response:**

```json
{
  "productId": "product456",
  "sellerId": "seller123",
  "type": "digital",
  "title": "New Ebook",
  "slug": "new-ebook",
  "description": "An amazing new ebook",
  "media": ["https://example.com/image.jpg"],
  "price": 39.99,
  "currency": "ZMW",
  "variants": [],
  "files": ["https://example.com/file.pdf"],
  "status": "draft",
  "createdAt": "2023-01-02T00:00:00.000Z",
  "updatedAt": "2023-01-02T00:00:00.000Z"
}
```

### Update Product

```
PUT /api/products/{productId}
```

**Request Body:**

```json
{
  "title": "Updated Ebook",
  "price": 49.99
}
```

**Response:**

```json
{
  "productId": "product123",
  "sellerId": "seller123",
  "type": "digital",
  "title": "Updated Ebook",
  "slug": "ebook",
  "description": "An amazing ebook",
  "media": ["https://example.com/image.jpg"],
  "price": 49.99,
  "currency": "ZMW",
  "variants": [],
  "files": ["https://example.com/file.pdf"],
  "status": "published",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-02T00:00:00.000Z"
}
```

### Delete Product

```
DELETE /api/products/{productId}
```

**Response:**

```json
{
  "success": true
}
```

## Orders

### Get Orders

```
GET /api/orders
```

**Query Parameters:**

- `userId` (optional): Filter by user
- `sellerId` (optional): Filter by seller
- `status` (optional): Filter by order status
- `limit` (optional): Number of orders to return (default: 10)
- `offset` (optional): Number of orders to skip (default: 0)

**Response:**

```json
[
  {
    "orderId": "order123",
    "buyerId": "user123",
    "sellerId": "seller123",
    "items": [
      {
        "productId": "product123",
        "quantity": 1,
        "price": 29.99
      }
    ],
    "subtotal": 29.99,
    "tax": 4.8,
    "fees": 2.99,
    "discounts": 0,
    "total": 37.78,
    "currency": "ZMW",
    "status": "paid",
    "payment": {
      "gateway": "paystack",
      "txRef": "tx123",
      "status": "success"
    },
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Get Order

```
GET /api/orders/{orderId}
```

**Response:**

```json
{
  "orderId": "order123",
  "buyerId": "user123",
  "sellerId": "seller123",
  "items": [
    {
      "productId": "product123",
      "quantity": 1,
      "price": 29.99
    }
  ],
  "subtotal": 29.99,
  "tax": 4.8,
  "fees": 2.99,
  "discounts": 0,
  "total": 37.78,
  "currency": "ZMW",
  "status": "paid",
  "payment": {
    "gateway": "paystack",
    "txRef": "tx123",
    "status": "success"
  },
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Create Order

```
POST /api/orders
```

**Request Body:**

```json
{
  "items": [
    {
      "productId": "product123",
      "quantity": 1
    }
  ]
}
```

**Response:**

```json
{
  "orderId": "order456",
  "buyerId": "user123",
  "sellerId": "seller123",
  "items": [
    {
      "productId": "product123",
      "quantity": 1,
      "price": 29.99
    }
  ],
  "subtotal": 29.99,
  "tax": 4.8,
  "fees": 2.99,
  "discounts": 0,
  "total": 37.78,
  "currency": "ZMW",
  "status": "pending",
  "payment": {
    "gateway": "",
    "txRef": "",
    "status": "pending"
  },
  "createdAt": "2023-01-02T00:00:00.000Z",
  "updatedAt": "2023-01-02T00:00:00.000Z"
}
```

## Payments

### Get Payment

```
GET /api/payments/{paymentId}
```

**Response:**

```json
{
  "paymentId": "payment123",
  "orderId": "order123",
  "gateway": "paystack",
  "events": [
    {
      "id": "event123",
      "type": "charge.success",
      "data": {},
      "timestamp": "2023-01-01T00:00:00.000Z"
    }
  ],
  "status": "success",
  "amount": 37.78,
  "currency": "ZMW",
  "timestamps": {
    "created": "2023-01-01T00:00:00.000Z",
    "updated": "2023-01-01T00:00:00.000Z"
  }
}
```

## Affiliates

### Get Affiliate

```
GET /api/affiliates/{affiliateId}
```

**Response:**

```json
{
  "affiliateId": "affiliate123",
  "userId": "user123",
  "sellerId": "seller123",
  "status": "active",
  "termsAcceptedAt": "2023-01-01T00:00:00.000Z",
  "defaultRate": 0.1,
  "payouts": {
    "due": 100,
    "paid": 500
  }
}
```

### Create Affiliate

```
POST /api/affiliates
```

**Request Body:**

```json
{
  "sellerId": "seller123",
  "termsAcceptedAt": "2023-01-01T00:00:00.000Z"
}
```

**Response:**

```json
{
  "affiliateId": "affiliate456",
  "userId": "user123",
  "sellerId": "seller123",
  "status": "pending",
  "termsAcceptedAt": "2023-01-01T00:00:00.000Z",
  "defaultRate": 0.1,
  "payouts": {
    "due": 0,
    "paid": 0
  }
}
```

## Analytics

### Get Seller Stats

```
GET /api/analytics/sellers/{sellerId}
```

**Query Parameters:**

- `days` (optional): Number of days of data to return (default: 30)

**Response:**

```json
{
  "revenue": [
    {
      "date": "2023-01-01",
      "revenue": 1000,
      "orders": 10
    }
  ],
  "visitors": [
    {
      "date": "2023-01-01",
      "visitors": 100
    }
  ],
  "summary": {
    "totalRevenue": 10000,
    "totalOrders": 100,
    "conversionRate": 0.1,
    "averageOrderValue": 100
  }
}
```

## Error Responses

All API endpoints return standardized error responses:

```json
{
  "error": {
    "code": "error_code",
    "message": "Error message",
    "details": {}
  }
}
```

### Common Error Codes

- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API endpoints are rate limited to 100 requests per 15 minutes per IP address.

## Webhooks

### Payment Webhooks

Payment gateways send webhooks to the following endpoints:

- Paystack: `POST /api/webhooks/paystack`
- Flutterwave: `POST /api/webhooks/flutterwave`
- Mobile Money: `POST /api/webhooks/mobile-money`

These endpoints handle payment events and update order/payment statuses accordingly.
