# ECG Billing System - Backend Integration Guide

## Overview
This document outlines the backend architecture, database schema, API endpoints, security considerations, and deployment recommendations for the ECG Billing System.

---

## Database Schema

### PostgreSQL / MySQL

#### `users` table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('collector', 'municipal', 'regional', 'headquarters') NOT NULL,
  phone VARCHAR(20),
  town VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### `readings` table
```sql
CREATE TABLE readings (
  id SERIAL PRIMARY KEY,
  customer_id INT NOT NULL,
  meter_number VARCHAR(50) UNIQUE NOT NULL,
  previous_reading DECIMAL(10, 2),
  current_reading DECIMAL(10, 2) NOT NULL,
  reading_date DATE NOT NULL,
  collector_id INT,
  meter_photo_url VARCHAR(500),
  customer_photo_url VARCHAR(500),
  status ENUM('collected', 'processed', 'sent_to_regional', 'verified') DEFAULT 'collected',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (collector_id) REFERENCES users(id),
  INDEX idx_meter_number (meter_number),
  INDEX idx_reading_date (reading_date)
);
```

#### `bills` table
```sql
CREATE TABLE bills (
  id SERIAL PRIMARY KEY,
  reading_id INT UNIQUE NOT NULL,
  customer_id INT NOT NULL,
  units DECIMAL(10, 2),
  rate_per_unit DECIMAL(10, 4) DEFAULT 0.50,
  amount DECIMAL(12, 2) NOT NULL,
  bill_date DATE NOT NULL,
  due_date DATE,
  status ENUM('generated', 'sent', 'paid', 'overdue') DEFAULT 'generated',
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reading_id) REFERENCES readings(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  INDEX idx_customer_id (customer_id),
  INDEX idx_status (status)
);
```

#### `payments` table
```sql
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  bill_id INT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  method ENUM('cash', 'mtn', 'vodafone') NOT NULL,
  reference_number VARCHAR(255),
  provider_transaction_id VARCHAR(255),
  provider_name VARCHAR(100),
  status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
  collector_id INT,
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bill_id) REFERENCES bills(id),
  FOREIGN KEY (collector_id) REFERENCES users(id),
  INDEX idx_bill_id (bill_id),
  INDEX idx_status (status)
);
```

#### `customers` table
```sql
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  town VARCHAR(100),
  address VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## REST API Endpoints

### Authentication
```
POST /api/auth/login
  Request: { username, password }
  Response: { token, user: { id, role, name } }

POST /api/auth/logout
  Response: { success: true }

GET /api/auth/verify
  Headers: Authorization: Bearer <token>
  Response: { user: { ... } }
```

### Readings
```
POST /api/readings
  Headers: Authorization: Bearer <token>
  Request: { customerName, meterNumber, town, previousReading, currentReading, readingDate }
  Response: { id, meterPhotoUploadUrl, customerPhotoUploadUrl, status }
  Note: Return pre-signed S3/GCS URLs for photo uploads

POST /api/readings/:id/photos
  Headers: Authorization: Bearer <token>
  Request: { type: 'meter'|'customer', photoUrl }
  Response: { success: true }

GET /api/readings
  Headers: Authorization: Bearer <token>
  Query: ?status=collected&town=Adumasa&page=1&limit=20
  Response: { data: [...], total, page, limit }

GET /api/readings/:id
  Response: { id, customerName, ... }

PATCH /api/readings/:id
  Headers: Authorization: Bearer <token>
  Request: { status, processed, ... }
  Response: { ... }
```

### Billing
```
POST /api/bills/calculate
  Headers: Authorization: Bearer <token>
  Request: { readingId }
  Response: { id, units, amount, billId }

GET /api/bills
  Query: ?status=pending&customer_id=123&page=1
  Response: { data: [...], total }

GET /api/bills/:id
  Response: { id, readingId, amount, status, ... }

PATCH /api/bills/:id
  Request: { status }
  Response: { ... }
```

### Payments
```
POST /api/payments/initiate
  Headers: Authorization: Bearer <token>
  Request: { billId, amount, method: 'cash'|'mtn'|'vodafone', phoneNumber }
  Response: { transactionId, status, redirectUrl (for mobile money) }

POST /api/payments/confirm
  Headers: Authorization: Bearer <token>
  Request: { transactionId, providerReference }
  Response: { success: true, receipt: {...} }

POST /api/webhooks/payment-provider
  (No Auth - secret key in header)
  Request: { transactionId, status, reference }
  Response: { success: true }
  Note: Update payment status and bill accordingly
```

### Reports & Analytics
```
GET /api/reports/collection
  Query: ?startDate=2025-01-01&endDate=2025-01-31&town=Adumasa
  Response: { totalReadings, paid, pending, totalAmount, collectionRate }

GET /api/reports/revenue
  Query: ?groupBy=day|week|month
  Response: { data: [{ date, amount }, ...] }

GET /api/reports/by-town
  Response: { data: [{ town, readings, paid, amount, rate }, ...] }

GET /api/reports/top-customers
  Query: ?limit=10
  Response: { data: [{ name, meterNumber, amount, status }, ...] }
```

---

## Security Considerations

### Authentication & Authorization
- Use JWT tokens with 24-hour expiry.
- Implement role-based access control (RBAC) server-side.
- Validate user permissions on every protected endpoint.
- Use HTTPS in production (TLS 1.2+).

### Data Protection
- Hash passwords using bcrypt (cost factor ≥ 12).
- Encrypt sensitive data (photos, phone numbers) using AES-256.
- Store phone numbers separately and mask in logs.
- Implement rate limiting (e.g., 100 requests/minute per user).

### Photo Storage
- Use cloud storage (S3, GCS, Azure Blob Storage).
- Never store base64 images in the database.
- Use pre-signed URLs for uploads (15-minute expiry).
- Scan uploads for malware and validate file type/size (max 5 MB).

### Payment Security
- **Never handle payment card data on the client or server.** Use payment gateway SDKs (e.g., Paystack, Flutterwave, Stripe).
- Validate all payment requests server-side.
- Use webhooks for payment confirmations (verify webhook signatures).
- Implement idempotency keys to prevent duplicate charges.
- Store only transaction IDs and provider references, never PCI data.

### Audit & Logging
- Log all sensitive actions (login, payment, bill generation).
- Include user ID, timestamp, and action details.
- Retain logs for 6–12 months.
- Monitor for suspicious patterns (repeated failed logins, anomalous payments).

### Input Validation
- Validate all inputs server-side (don't trust client).
- Reject readings with negative values or illogical meter increases.
- Check for SQL injection, XSS, and CSRF.
- Use prepared statements or ORMs.

---

## Deployment Recommendations

### Backend Stack
- **Runtime:** Node.js (v18+) with Express, or Python with FastAPI/Django.
- **Database:** PostgreSQL (for relational data).
- **Cache:** Redis (for session management and rate limiting).
- **Storage:** AWS S3 / Google Cloud Storage (for photos).
- **Queue:** Bull or Celery (for async tasks like bill generation, SMS/email).

### Infrastructure
- Use containerized deployment (Docker).
- Orchestrate with Kubernetes or Docker Compose for development.
- Use environment variables for secrets (not hardcoded).
- Enable CORS only for trusted frontend domains.

### Monitoring & Logging
- Use centralized logging (ELK Stack, CloudWatch, Datadog).
- Set up alerts for errors, payment failures, and quota issues.
- Monitor API response times and database query performance.

### Backup & Recovery
- Daily encrypted database backups with point-in-time recovery.
- Store backups in a separate region.
- Test restore procedures monthly.

---

## Mobile Money Integration (Ghana)

### Example: MTN Mobile Money

1. **Initiate Payment:**
   ```
   POST https://api.mtn.com/v1/payments
   {
     "amount": 150.00,
     "currency": "GHS",
     "externalId": "BILL_123",
     "payer": { "partyIdType": "MSISDN", "partyId": "233XXXXXXXXX" },
     "payerMessage": "ECG Bill Payment",
     "payeeNote": "Bill ID: BILL_123"
   }
   ```

2. **Poll Status:**
   ```
   GET https://api.mtn.com/v1/payments/TRANSACTION_ID
   ```

3. **Handle Webhook:**
   ```
   POST /api/webhooks/mtn
   {
     "transactionId": "...",
     "status": "SUCCESS",
     "amount": 150.00
   }
   ```

---

## Example: Backend Route (Node.js + Express)

```javascript
// POST /api/bills/calculate
app.post('/api/bills/calculate', authenticateToken, async (req, res) => {
  const { readingId } = req.body;
  const reading = await db.query('SELECT * FROM readings WHERE id = ?', [readingId]);
  
  if (!reading) return res.status(404).json({ error: 'Reading not found' });
  if (reading.current_reading < reading.previous_reading) {
    return res.status(400).json({ error: 'Invalid reading values' });
  }

  const units = reading.current_reading - reading.previous_reading;
  const amount = units * 0.5;

  const bill = await db.query(
    'INSERT INTO bills (reading_id, customer_id, units, amount, bill_date, status) VALUES (?, ?, ?, ?, NOW(), ?)',
    [readingId, reading.customer_id, units, amount, 'generated']
  );

  await db.query('UPDATE readings SET status = ? WHERE id = ?', ['processed', readingId]);

  res.json({ id: bill.id, units, amount, billId: bill.id });
});
```

---

## Frontend Integration

### API Client (Fetch Wrapper)
```javascript
// src/api/client.js
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

export async function apiCall(method, path, data = null) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const opts = { method, headers };
  if (data) opts.body = JSON.stringify(data);

  const res = await fetch(`${API_BASE}${path}`, opts);
  if (res.status === 401) localStorage.removeItem('token'); // Redirect to login
  return res.json();
}

// Usage in store:
export const useAppStore = create((set) => ({
  async addReadingFromServer(reading) {
    const res = await apiCall('POST', '/readings', reading);
    set(state => ({ readings: [...state.readings, res] }));
  }
}));
```

---

## Next Steps

1. Implement backend API with authentication.
2. Set up database schema and migrations.
3. Integrate payment provider SDKs.
4. Deploy to staging for testing.
5. Add integration tests for critical paths (bill calculation, payments).
6. Set up monitoring and alerting.

---

## References
- [OWASP Security Guidelines](https://owasp.org/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8949)
- [PCI DSS Compliance](https://www.pcisecuritystandards.org/)
