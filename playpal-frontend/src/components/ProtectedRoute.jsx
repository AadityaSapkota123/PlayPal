import React from 'react';
import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ user, allowedRoles = [], children }) {
  if (!user) {
    return <Navigate to="/login" />;
  }

  const userRole = user.profile?.role;
  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // Redirect to a default page if role is not authorized
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
