import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Box } from "@mui/material";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./hooks/ProtectedRoute";
import PublicRoute from "./hooks/PublicRoute";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import ShopDetailsPage from "./pages/ShopDetailsPage";
import BookingPage from "./pages/BookingPage";
import CustomerDashboard from "./pages/CustomerDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import BarberDashboard from "./pages/BarberDashboard";

const publicRoutes = [
  { path: "/", element: <HomePage /> },
  { path: "/shop/:shopId", element: <ShopDetailsPage /> },
  { path: "/login", element: <AuthPage />, restrictWhenAuthenticated: true },
  { path: "/signup", element: <AuthPage />, restrictWhenAuthenticated: true },
];

const privateRoutes = [
  {
    path: "/book-appointment/:shopId/:barberId",
    element: <BookingPage />,
    allowedRoles: ["customer"],
  },
  {
    path: "/appointments",
    element: <CustomerDashboard />,
    allowedRoles: ["customer"],
  },
  {
    path: "/dashboard",
    element: <CustomerDashboard />,
    allowedRoles: ["customer"],
  },
  {
    path: "/owner/dashboard",
    element: <OwnerDashboard />,
    allowedRoles: ["owner"],
  },
  {
    path: "/barber/dashboard",
    element: <BarberDashboard />,
    allowedRoles: ["barber"],
  },
];

const PublicLayout = ({ children }) => (
  <Box
    sx={{
      bgcolor: "background.default",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
    }}
  >
    <Navbar />
    <Box component="main" sx={{ flexGrow: 1 }}>
      {children}
    </Box>
  </Box>
);

const PrivateLayout = ({ children }) => (
  <Box
    sx={{
      bgcolor: "background.default",
      minHeight: "100vh",
      color: "text.primary",
    }}
  >
    {children}
  </Box>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {publicRoutes.map(({ path, element, restrictWhenAuthenticated }) => (
            <Route
              key={path}
              path={path}
              element={
                <PublicRoute
                  restrictWhenAuthenticated={restrictWhenAuthenticated}
                >
                  <PublicLayout>{element}</PublicLayout>
                </PublicRoute>
              }
            />
          ))}

          {privateRoutes.map(({ path, element, allowedRoles }) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute allowedRoles={allowedRoles}>
                  <PrivateLayout>{element}</PrivateLayout>
                </ProtectedRoute>
              }
            />
          ))}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
