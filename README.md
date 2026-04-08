# Barber Booking System 💈

A modern, full-stack barber shop booking system built with the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features

- **User Authentication** - Login/Signup for Customers, Barbers, and Shop Owners
- **Appointment Booking** - Easy booking system with real-time slot availability
- **Multi-role System** - Customer, Barber, and Shop Owner roles
- **Service Management** - Shop owners can manage services and pricing
- **Barber Management** - Add and manage barbers with their availability
- **Review System** - Customers can rate and review services
- **Category Ranking** - Top shops by service category
- **Settings & Analytics** - Owner, barber, and customer settings panels
- **Responsive Design** - Modern UI that works on all devices

## 🧮 Algorithms Implementation (College Project Requirement)

This project implements **2 important algorithms** with complete documentation:

### 1. **Merge Sort Algorithm** (O(n log n))

- **Purpose:** Efficiently sort appointments, services, barbers, time slots, and category-ranked shops
- **Why:** Consistent performance, stable sort, better than Bubble/Quick Sort
- **Used in:** Appointment management, service listing, barber ranking

### 2. **Binary Search Algorithm** (O(log n))

- **Purpose:** Fast searching in sorted data (time slots, services, barbers)
- **Why:** 100-2000x faster than linear search for large datasets
- **Used in:** Finding available slots, closest time slot suggestions

📚 **Complete Documentation:**

- [Detailed Algorithm Analysis](./ALGORITHMS_DOCUMENTATION.md) - Full comparison with alternatives
- [Quick Reference Guide](./ALGORITHMS_QUICK_REFERENCE.md) - For presentations/viva
- [Implementation Code](./backend/src/algorithms/) - Merge Sort & Binary Search
- [Live Examples](./backend/src/algorithms/algorithmExamples.js) - Run to see algorithms in action

## 🛠️ Tech Stack

### Frontend

- React 19.2.0
- Material-UI (MUI) 7.3.7
- Framer Motion (Animations)
- React Router Dom
- Axios

### Backend

- Node.js
- Express.js
- MongoDB (Database)
- JWT (Authentication)
- bcrypt (Password Hashing)

## 📁 Project Structure

```
Barber/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── context/         # Context API (Auth)
│   │   └── services/        # API services
│   └── package.json
│
├── backend/                  # Node.js backend application
│   ├── src/
│   │   ├── algorithms/      # 🧮 Merge Sort & Binary Search
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth & error handling
│   │   └── config/          # Database config
│   ├── server.js
│   └── package.json
│
├── ALGORITHMS_DOCUMENTATION.md       # 📚 Complete algorithm analysis
├── ALGORITHMS_QUICK_REFERENCE.md     # 🎓 Quick guide for presentations
└── README.md                         # This file
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   cd /home/genimanda/Code/Barber
   ```

2. **Setup Backend**

   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables**

   Create `.env` file in backend folder:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/barber-booking
   JWT_SECRET=your_secret_key_here
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Setup Frontend**

   ```bash
   cd frontend
   npm install
   ```

5. **Run the Application**

   Terminal 1 (Backend):

   ```bash
   cd backend
   npm start
   ```

   Terminal 2 (Frontend):

   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🧪 Testing Algorithms

Run the algorithm demonstration to see them in action:

```bash
cd backend
node src/algorithms/algorithmExamples.js
```

This will show:

- 10 practical examples with real data
- Performance comparisons
- Side-by-side algorithm analysis
- Real-world use cases

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Appointments (With Algorithms!)

- `GET /api/appointments/slots` - Get available slots (uses **Merge Sort**)
- `GET /api/appointments/customer/my-appointments` - Get user appointments (uses **Merge Sort**)
- `GET /api/appointments/find-closest-slot` - Find closest available slot (uses **Binary Search**)
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id/cancel` - Cancel appointment

### Barber Shops

- `GET /api/barber-shops?category=Haircut` - Rank shops by category rating

### Services

- `GET /api/services/shop/:shopId` - Get shop services
- `POST /api/services` - Create service (Owner only)

### Barbers

- `GET /api/barbers/shop/:shopId` - Get shop barbers
- `POST /api/barbers` - Add barber (Owner only)

### Reviews

- `GET /api/reviews/shop/:shopId` - Get shop reviews
- `POST /api/reviews` - Add review
- `GET /api/reviews/customer/my` - Get my reviews

## 🎓 College Project Highlights

### Algorithms Implemented ✅

1. **Merge Sort** - For efficient sorting (O(n log n))
2. **Binary Search** - For fast searching (O(log n))

### Features Demonstrating DSA Concepts ✅

- Time Complexity Analysis
- Space Complexity Analysis
- Algorithm Comparison (with alternatives)
- Practical Real-world Application
- Performance Optimization

### Documentation ✅

- Complete algorithm documentation
- Code comments explaining logic
- Examples and use cases
- Performance benchmarks

## 📊 Performance Benefits

Using our algorithms vs naive approaches:

| Dataset Size | Without Algorithms     | With Our Algorithms | Improvement     |
| ------------ | ---------------------- | ------------------- | --------------- |
| 100 items    | ~5,000 operations      | ~700 operations     | **7x faster**   |
| 1,000 items  | ~500,000 operations    | ~13,000 operations  | **38x faster**  |
| 10,000 items | ~50,000,000 operations | ~140,000 operations | **357x faster** |

## 👥 User Roles

### Customer

- Browse barber shops and services
- Book appointments
- View booking history
- Leave reviews

### Barber

- View assigned appointments
- Update appointment status
- Manage availability

### Shop Owner

- Manage barber shop details
- Add/remove services
- Manage barbers
- View all appointments
- Track business metrics

## 🎨 UI Features

- Modern, dark-themed interface
- Smooth animations with Framer Motion
- Responsive design for mobile and desktop
- Real-time form validation
- Loading states and error handling
- Beautiful Material-UI components

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Protected API routes
- Input validation

## 📝 Default Account (for Testing)

After starting the server, a default shop owner account is created:

**Email:** owner@barber.com  
**Password:** owner123

## 🤝 Contributing

This is a college project. If you'd like to contribute:

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is created for educational purposes as a college project.

## 👨‍💻 Developer

Developed as a college project demonstrating:

- Full-stack web development
- Data Structures & Algorithms
- Database management
- RESTful API design
- Modern UI/UX principles

## 🙏 Acknowledgments

- MongoDB for the database
- Material-UI for the component library
- Framer Motion for animations
- All the open-source contributors

---

**⭐ Star this repository if you find it helpful!**

For algorithm details and documentation:

- 📚 [Complete Algorithm Documentation](./ALGORITHMS_DOCUMENTATION.md)
- 🎓 [Quick Reference for Presentations](./ALGORITHMS_QUICK_REFERENCE.md)
- 💻 [Algorithm Implementation Code](./backend/src/algorithms/)
# Barber-MERN
