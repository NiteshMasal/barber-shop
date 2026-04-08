import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ children, restrictWhenAuthenticated = false }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated && restrictWhenAuthenticated) {
    const dashboardRoutes = {
      customer: "/dashboard",
      owner: "/owner/dashboard",
      barber: "/barber/dashboard",
      admin: "/owner/dashboard",
    };

    const redirectUrl = dashboardRoutes[user?.role] || "/dashboard";
    return <Navigate to={redirectUrl} replace />;
  }

  return children;
};

export default PublicRoute;
