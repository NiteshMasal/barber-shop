# Quick Start Guide

Get the Barber Shop Management System running in 10 minutes!

## Prerequisites Check

- ✅ Node.js v14+ installed
- ✅ MongoDB running (local or Atlas)
- ✅ npm or yarn

## Step 1: Setup Backend (5 minutes)

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file with your configuration
cp .env.example .env

# Update .env with your MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/barber_shop
# JWT_SECRET=your_secret_key_here (change for production)
```

## Step 2: Start Backend

```bash
# From backend directory
npm run dev
```

You should see:

```
MongoDB connected: localhost
Server running on port 5000
```

✅ Backend is ready at `http://localhost:5000`

## Step 3: Setup Frontend (3 minutes)

```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional, defaults to localhost:5000)
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

## Step 4: Start Frontend

```bash
# From frontend directory
npm run dev
```

Vite will open automatically at `http://localhost:5173`

✅ Frontend is running and ready!

## Quick Test Flow

### 1. Create an Account

- Go to `http://localhost:5173`
- Click "Sign Up"
- Choose role: Customer, Owner, or Barber
- Fill in details and create account

### 2. For Shop Owner

1. Login as owner
2. Go to Owner Dashboard
3. Create a new shop
4. Add services with categories (Haircut, Beard Trim, etc.)
5. Add barbers to your shop
6. Update settings and shop profile details

### 3. For Barbers

1. Login as barber
2. Go to Barber Dashboard
3. Set your availability
4. View your appointments

### 4. For Customers

1. Login as customer
2. Browse shops on home page
3. Filter by category to see top-rated shops
4. View shop details
5. Select barber and book appointment
6. Leave a review after completion
7. Update profile settings if needed

## API Health Check

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "Server is running"
}
```

## Test API Endpoints

See [API_TESTING.md](./API_TESTING.md) for curl examples of all endpoints.

Quick example - Create account:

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

## Troubleshooting

### MongoDB Connection Error

```
"MongooseError: Cannot connect to MongoDB"
```

**Solution:** Make sure MongoDB is running

```bash
# Start MongoDB (if local)
mongod
```

### Port Already in Use

```
"Port 5000 already in use" or "Port 5173 already in use"
```

**Solution:** Kill existing process or change port in .env

### CORS Error

```
"Access to XMLHttpRequest has been blocked by CORS policy"
```

**Solution:** Ensure backend is running and CORS_ORIGIN in .env matches frontend URL

### Token Expired

**Solution:** The app automatically refreshes tokens. If still having issues:

1. Clear localStorage
2. Login again

## Production Deployment Checklist

- [ ] Update JWT_SECRET in .env
- [ ] Set NODE_ENV=production
- [ ] Configure MongoDB Atlas
- [ ] Deploy backend (Heroku, Railway, etc.)
- [ ] Deploy frontend (Vercel, Netlify, etc.)
- [ ] Update CORS_ORIGIN for production domain
- [ ] Enable HTTPS
- [ ] Add rate limiting
- [ ] Setup monitoring and logging

## Project Features Overview

### Authentication

- ✅ JWT-based auth
- ✅ Role-based access (Admin, Owner, Barber, Customer)
- ✅ Refresh tokens
- ✅ Password hashing

### Barber Shop Management

- ✅ Create/manage shops
- ✅ Opening hours configuration
- ✅ Location-based search
- ✅ Shop ratings and reviews

### Services

- ✅ Create/manage services
- ✅ Pricing and duration
- ✅ Service availability

### Appointments

- ✅ Time-slot based booking
- ✅ Automatic conflict detection
- ✅ Reschedule/cancel options
- ✅ Payment tracking

### Reviews & Ratings

- ✅ Customer reviews
- ✅ Verified purchase badges
- ✅ Rating aggregation
- ✅ Category-based ranking

### Dashboards

- ✅ Customer dashboard (appointments, bookings)
- ✅ Barber dashboard (schedule, appointments, settings)
- ✅ Owner dashboard (analytics, barber management, settings)

## File Structure Overview

```
barber-shop/
├── backend/
│   ├── src/
│   │   ├── models/         # Database schemas
│   │   ├── controllers/    # Business logic
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth, validation
│   │   ├── config/         # Database connection
│   │   └── utils/          # Helpers
│   ├── server.js           # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/          # Page components
│   │   ├── components/     # Reusable components
│   │   ├── services/       # API integration
│   │   ├── context/        # State management
│   │   ├── utils/          # Helper functions
│   │   └── styles/         # CSS files
│   ├── public/
│   └── package.json
│
├── README.md               # Full documentation
├── API_TESTING.md          # API examples
└── QUICK_START.md          # This file
```

## Next Steps

1. **Read Full Documentation**: See [README.md](./README.md)
2. **Test Endpoints**: Check [API_TESTING.md](./API_TESTING.md)
3. **Customize**: Modify components and styles
4. **Deploy**: Follow deployment checklist

## Support

- Check logs in browser console (Frontend)
- Check terminal output (Backend)
- Review error responses in Network tab
- Check API_TESTING.md for endpoint examples

## Tips

- Use Postman to test API endpoints
- Browser DevTools > Application tab to view localStorage tokens
- Use MongoDB Compass to view database
- Enable hot reload: Backend already uses nodemon, Frontend uses React built-in

Happy coding! 🚀
