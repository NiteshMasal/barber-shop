# API Testing Guide

This document provides curl examples for testing all API endpoints.

## Base URL

```
http://localhost:5000/api
```

## Variables

Replace these in the examples:

- `{accessToken}` - JWT access token from login/signup
- `{refreshToken}` - JWT refresh token
- `{userId}` - User ID
- `{shopId}` - Barber Shop ID
- `{barberId}` - Barber ID
- `{serviceId}` - Service ID
- `{appointmentId}` - Appointment ID

## Auth Endpoints

### Signup (Customer)

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "9876543210",
    "role": "customer"
  }'
```

### Signup (Shop Owner)

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Shop Owner",
    "email": "owner@example.com",
    "password": "password123",
    "phone": "9876543211",
    "role": "owner"
  }'
```

### Signup (Barber)

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Barber Name",
    "email": "barber@example.com",
    "password": "password123",
    "phone": "9876543212",
    "role": "barber"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response includes `accessToken` and `refreshToken`.

### Get Current User

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer {accessToken}"
```

### Update Profile

```bash
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Updated Name",
    "phone": "9999999999",
    "bio": "Professional barber with 5 years experience"
  }'
```

### Refresh Token

```bash
curl -X POST http://localhost:5000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "{refreshToken}"
  }'
```

## Barber Shop Endpoints

### Get All Shops

```bash
# Get all shops with pagination
curl -X GET "http://localhost:5000/api/barber-shops?page=1&limit=10"

# Search by city
curl -X GET "http://localhost:5000/api/barber-shops?city=Mumbai"

# Filter by rating
curl -X GET "http://localhost:5000/api/barber-shops?rating=4"

# Combined search
curl -X GET "http://localhost:5000/api/barber-shops?city=Mumbai&rating=4&page=1&limit=10"

# Category ranking
curl -X GET "http://localhost:5000/api/barber-shops?category=Haircut"
```

### Get Shop Details

```bash
curl -X GET http://localhost:5000/api/barber-shops/{shopId}
```

### Create Barber Shop (Owner)

```bash
curl -X POST http://localhost:5000/api/barber-shops \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Elite Barber Shop",
    "description": "Premium barber services with experienced barbers",
    "phone": "9876543210",
    "email": "elite@example.com",
    "location": {
      "address": "123 Main Street",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    },
    "openingHours": {
      "monday": { "open": "09:00", "close": "21:00" },
      "tuesday": { "open": "09:00", "close": "21:00" },
      "wednesday": { "open": "09:00", "close": "21:00" },
      "thursday": { "open": "09:00", "close": "21:00" },
      "friday": { "open": "09:00", "close": "21:00" },
      "saturday": { "open": "10:00", "close": "22:00" },
      "sunday": { "open": "11:00", "close": "20:00" }
    }
  }'
```

### Update Barber Shop (Owner)

```bash
curl -X PUT http://localhost:5000/api/barber-shops/{shopId} \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Shop Name",
    "description": "Updated description"
  }'
```

### Get Owner''s Shop

```bash
curl -X GET http://localhost:5000/api/barber-shops/owner/my-shop \
  -H "Authorization: Bearer {ownerAccessToken}"
```

## Service Endpoints

### Create Service (Owner)

```bash
curl -X POST http://localhost:5000/api/services \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "barberShopId": "{shopId}",
    "name": "Professional Haircut",
    "category": "Haircut",
    "description": "Clean and professional haircut",
    "duration": 30,
    "price": 500
  }'
```

### Get Services by Shop

```bash
curl -X GET http://localhost:5000/api/services/shop/{shopId}
```

### Update Service

```bash
curl -X PUT http://localhost:5000/api/services/{serviceId} \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 600,
    "description": "Updated description"
  }'
```

### Delete Service

```bash
curl -X DELETE http://localhost:5000/api/services/{serviceId} \
  -H "Authorization: Bearer {accessToken}"
```

## Barber Endpoints

### Add Barber to Shop (Owner)

```bash
curl -X POST http://localhost:5000/api/barbers \
  -H "Authorization: Bearer {ownerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "{barberUserId}",
    "barberShopId": "{shopId}",
    "specialization": ["Haircut", "Beard Trim", "Shaving"],
    "experience": 5
  }'
```

### Get Barbers by Shop

```bash
curl -X GET http://localhost:5000/api/barbers/shop/{shopId}
```

### Get Barber Details

```bash
curl -X GET http://localhost:5000/api/barbers/{barberId}
```

### Update Barber Profile (Barber)

```bash
curl -X PUT http://localhost:5000/api/barbers/{barberId} \
  -H "Authorization: Bearer {barberAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "specialization": ["Haircut", "Beard Design"],
    "experience": 6,
    "bio": "Expert barber with modern techniques"
  }'
```

### Update Availability (Barber)

```bash
curl -X PUT http://localhost:5000/api/barbers/{barberId}/availability \
  -H "Authorization: Bearer {barberAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "day": "monday",
    "slots": [
      { "startTime": "09:00", "endTime": "17:00" },
      { "startTime": "18:00", "endTime": "21:00" }
    ]
  }'
```

## Appointment Endpoints

### Get Available Slots

```bash
curl -X GET "http://localhost:5000/api/appointments/slots?barberId={barberId}&appointmentDate=2024-01-25"
```

### Create Appointment (Customer)

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer {customerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "barberShopId": "{shopId}",
    "barberId": "{barberId}",
    "serviceId": "{serviceId}",
    "appointmentDate": "2024-01-25",
    "startTime": "10:00",
    "notes": "Please trim the sides short"
  }'
```

### Get Customer Appointments

```bash
curl -X GET http://localhost:5000/api/appointments/customer/my-appointments \
  -H "Authorization: Bearer {customerAccessToken}"
```

### Get Shop Appointments (Owner)

```bash
curl -X GET http://localhost:5000/api/appointments/shop/{shopId} \
  -H "Authorization: Bearer {ownerAccessToken}"
```

### Update Appointment Status (Owner/Barber)

```bash
curl -X PUT http://localhost:5000/api/appointments/{appointmentId}/status \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "confirmed"
  }'
```

Possible statuses: `pending`, `confirmed`, `completed`, `cancelled`, `rescheduled`

### Cancel Appointment (Customer)

```bash
curl -X PUT http://localhost:5000/api/appointments/{appointmentId}/cancel \
  -H "Authorization: Bearer {customerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Emergency came up"
  }'
```

### Reschedule Appointment (Customer)

```bash
curl -X PUT http://localhost:5000/api/appointments/{appointmentId}/reschedule \
  -H "Authorization: Bearer {customerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "newAppointmentDate": "2024-01-26",
    "newStartTime": "14:00"
  }'
```

## Review Endpoints

### Create Review (Customer)

```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer {customerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "appointmentId": "{appointmentId}",
    "barberShopId": "{shopId}",
    "barberId": "{barberId}",
    "rating": 5,
    "comment": "Excellent service! Very professional and friendly staff."
  }'
```

Note: `appointmentId` is required and must be a completed appointment.

### Get My Reviews

```bash
curl -X GET http://localhost:5000/api/reviews/customer/my \
  -H "Authorization: Bearer {customerAccessToken}"
```

### Get Shop Reviews

```bash
# Get reviews with pagination
curl -X GET "http://localhost:5000/api/reviews/shop/{shopId}?page=1&limit=10"

# Sort by rating
curl -X GET "http://localhost:5000/api/reviews/shop/{shopId}?sortBy=rating-high"
```

### Get Barber Reviews

```bash
curl -X GET "http://localhost:5000/api/reviews/barber/{barberId}?page=1&limit=10"
```

### Update Review (Customer)

```bash
curl -X PUT http://localhost:5000/api/reviews/{reviewId} \
  -H "Authorization: Bearer {customerAccessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 4,
    "comment": "Good service but a bit expensive"
  }'
```

### Delete Review (Customer)

```bash
curl -X DELETE http://localhost:5000/api/reviews/{reviewId} \
  -H "Authorization: Bearer {customerAccessToken}"
```

### Mark Review as Helpful

```bash
curl -X PUT http://localhost:5000/api/reviews/{reviewId}/helpful \
  -H "Authorization: Bearer {accessToken}"
```

## Error Handling

All endpoints follow this error response format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error"
    }
  ]
}
```

## Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (Validation Error)
- `401` - Unauthorized (Missing/Invalid Token)
- `403` - Forbidden (Insufficient Permissions)
- `404` - Not Found
- `409` - Conflict (Duplicate Entry)
- `500` - Server Error

## Testing Tips

1. **Store tokens**: After login, save the accessToken for subsequent requests
2. **Use Postman**: Import these curl commands into Postman for easier testing
3. **Test workflow**:
   - Signup customer, owner, and barber
   - Owner creates shop and adds services
   - Owner adds barber to shop
   - Barber updates availability
   - Customer books appointment
   - Customer leaves review

## Postman Collection

You can import the endpoints into Postman using the collection format for easier testing with UI.
