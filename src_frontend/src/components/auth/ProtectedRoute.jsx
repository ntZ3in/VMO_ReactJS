import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, currentUser, requiredRole = null }) => {
  const location = useLocation();

  // Kiểm tra user đã đăng nhập chưa
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Kiểm tra role nếu được yêu cầu
  if (requiredRole && currentUser.role !== requiredRole) {
    // Redirect về trang phù hợp với role của user
    const redirectPath = currentUser.role === 'admin' ? '/admin' : '/user';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
