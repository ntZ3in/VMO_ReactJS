import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import UserPage from './components/user/UserPage';
import AdminPage from './components/admin/AdminPage';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './App.css';
import { authAPI, parkingAPI, reservationAPI, adminAPI } from './services/api';

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // User & Auth States
  const [currentUser, setCurrentUser] = useState(null);
  const [userList, setUserList] = useState([]);
  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Parking & Reservation States
  const [parkingLots, setParkingLots] = useState([]);
  const [selectedParkingLot, setSelectedParkingLot] = useState(null);
  const [userReservations, setUserReservations] = useState([]);

  // Load parking lots when user logs in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (currentUser) {
      loadParkingLots();
      loadUserReservations();
      // Load users if admin
      if (currentUser.role === 'admin') {
        loadUsers();
      }
    }
  }, [currentUser]);

  // Function to load parking lots
  const loadParkingLots = async () => {
    try {
      const response = await parkingAPI.getAllParkingLots();
      if (response?.success) {
        // Chuẩn hoá mọi format có thể từ BE:
        // { success, data: [...] }  hoặc { success, data: { parkingLots: [...] } }
        const lots =
          Array.isArray(response.data)
            ? response.data
            : Array.isArray(response.data?.parkingLots)
              ? response.data.parkingLots
              : Array.isArray(response.data?.data)
                ? response.data.data
                : [];

        setParkingLots(lots);
        if (lots.length > 0) {
          setSelectedParkingLot(lots[0]);
        }
        // Nếu backend chưa có bãi nào và bạn **vẫn** muốn tạo mẫu thì để nguyên đoạn gọi createSampleParkingLot()
        // Còn nếu backend đã bỏ route đó thì KHÔNG gọi nữa (tránh 404).
      }
    } catch (error) { 
      console.error('❌ Load parking lots error:', error);
      setNotification({ type: 'error', message: 'Failed to load parking lots' });
    }
  };

  // Function to create sample parking lot
  const createSampleParkingLot = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await parkingAPI.createSampleParkingLot(token);
      
      if (response.success) {
        setParkingLots([response.data.parkingLot]);
        setSelectedParkingLot(response.data.parkingLot);
        setNotification({
          type: 'success',
          message: 'Sample parking lot created!'
        });
      }
    } catch (error) {
      console.error('❌ Create sample parking lot error:', error);
    }
  };

  // Function to load user reservations
  const loadUserReservations = async () => {
      const token = localStorage.getItem('token');
    if (!token) return; 
    try {
      const response = await reservationAPI.getUserReservations(token);
      if (response?.success) {
        // Chuẩn hoá: {data:[...]} hoặc {data:{reservations:[...]}}
        const list = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.reservations)
            ? response.data.reservations
            : [];
        setUserReservations(list);
      }
    } catch (error) {
      if (err.code === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        setCurrentUser(null);
        setCurrentPage('login');
        setNotification({ type: 'error', message: 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại.' });
        return;
      }
      console.error('❌ Load reservations error:', error?.message || error);
    }
  };

  // Function to load users (for admin)
  const loadUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token || !currentUser || currentUser.role !== 'admin') {
      console.log('🔍 loadUsers skipped - token:', !!token, 'currentUser:', currentUser?.role);
      return;
    }
    
    console.log('🔍 loadUsers starting...');
    try {
      const response = await adminAPI.getAllUsers(token);
      console.log('📋 Load users response:', response);
      
      if (response?.success) {
        const users = Array.isArray(response.data) 
          ? response.data 
          : Array.isArray(response.data?.users)
            ? response.data.users
            : [];
        setUserList(users);
        console.log('✅ Users loaded:', users.length);
      }
    } catch (error) {
      console.error('❌ Load users error:', error);
      setNotification({
        type: 'error',
        message: 'Failed to load users'
      });
    }
  };

  // Function to handle slot reservation
  const handleReserveSlot = async (slotData) => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      console.log('🔍 handleReserveSlot received slotData:', slotData);
      console.log('🔍 selectedParkingLot:', selectedParkingLot);
      
      const reservationData = {
        parkingLotId: selectedParkingLot._id,
        slotId: slotData.slotId || slotData._id || slotData.id,
        slotName: slotData.slotName || slotData.name,
        vehicle: {
          licensePlate: slotData.licensePlate || slotData.vehicle?.licensePlate || 'N/A',
          vehicleType: slotData.vehicle?.vehicleType || 'car'
        },
        startTime: slotData.startTime || new Date(),
        endTime: slotData.endTime || new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours
      };

      console.log('🔵 Creating reservation with data:', reservationData);
      console.log('🔍 slotName value:', reservationData.slotName);

      const response = await reservationAPI.createReservation(token, reservationData);

      if (response.success) {
        // Reload parking lot data to update slot status
        await loadParkingLots();
        // Reload user reservations
        await loadUserReservations();
        
        setNotification({
          type: 'success',
          message: 'Parking slot reserved successfully!'
        });
      }

    } catch (error) {
      console.error('❌ Reserve slot error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to reserve parking slot'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Check for saved login on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        // React Router sẽ tự động redirect dựa trên current path
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
    setIsLoading(false);
  }, []);

  // Handle login
  const handleLogin = async (credentials) => {
    try {
      setIsLoading(true);
      
      const response = await authAPI.login(credentials);

      if (response.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('currentUser', JSON.stringify(response.data.user));
        
        setCurrentUser(response.data.user);
        
        // Navigate dựa trên role
        const targetPath = response.data.user.role === 'admin' ? '/admin' : '/user';
        navigate(targetPath);
        
        setNotification({
          type: 'success',
          message: 'Login successful!'
        });

        console.log('✅ User logged in:', response.data.user);
        return true;

      } else {
        setNotification({
          type: 'error',
          message: response.message || 'Login failed'
        });
        return false;
      }

    } catch (error) {
      console.error('❌ Login error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Login failed. Please try again.'
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Cập nhật hàm handleRegister
  const handleRegister = async (userData) => {
    try {
      setIsLoading(true);
      
      const response = await authAPI.register(userData);

      if (response.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('currentUser', JSON.stringify(response.data.user));
        
        setCurrentUser(response.data.user);
        
        // Navigate dựa trên role
        const targetPath = response.data.user.role === 'admin' ? '/admin' : '/user';
        navigate(targetPath);
        
        setNotification({
          type: 'success',
          message: 'Registration successful! Welcome to Parking Management!'
        });

        console.log('✅ User registered successfully:', response.data.user);

      } else {
        setNotification({
          type: 'error',
          message: response.message || 'Registration failed'
        });
      }

    } catch (error) {
      console.error('❌ Registration error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Network error. Please check your connection.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        await authAPI.logout(token);
      }
      
      // Clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      
      // Reset state
      setCurrentUser(null);
      navigate('/login');
      
      setNotification({
        type: 'success',
        message: 'Logged out successfully!'
      });

    } catch (error) {
      console.error('❌ Logout error:', error);
      // Vẫn logout dù có lỗi
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      setCurrentUser(null);
      navigate('/login');
    }
  };

  // Navigation helpers (có thể dùng thay vì truyền props)
  const handleGoToRegister = () => navigate('/register');
  const handleBackToLogin = () => navigate('/login');

  // Handle profile update
  const handleUpdateProfile = (profileData) => {
    setCurrentUser(prev => ({ ...prev, ...profileData }));
    localStorage.setItem('currentUser', JSON.stringify({ ...currentUser, ...profileData }));
    
    // Update user in userList as well
    setUserList(prev => prev.map(user => 
      user.id === currentUser.id ? { ...user, ...profileData } : user
    ));
  };

  // Handle user status update (for admin)
  const handleUpdateUserStatus = async (userId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await adminAPI.updateUserStatus(token, userId, newStatus);
      
      if (response.success) {
        setUserList(prev => prev.map(user => 
          user._id === userId ? { ...user, status: newStatus } : user
        ));
        setNotification({
          type: 'success',
          message: 'User status updated successfully!'
        });
      }
    } catch (error) {
      console.error('❌ Update user status error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to update user status'
      });
    }
  };

  // Handle user role update (for admin)
  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      const response = await adminAPI.updateUserRole(token, userId, newRole);
      
      if (response.success) {
        setUserList(prev => prev.map(user => 
          user._id === userId ? { ...user, role: newRole } : user
        ));
        setNotification({
          type: 'success',
          message: 'User role updated successfully!'
        });
      }
    } catch (error) {
      console.error('❌ Update user role error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to update user role'
      });
    }
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Function to select parking lot
  const handleSelectParkingLot = (parkingLot) => {
    console.log('🏢 Selected parking lot:', parkingLot);
    setSelectedParkingLot(parkingLot);
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            currentUser ? (
              <Navigate to={currentUser.role === 'admin' ? '/admin' : '/user'} replace />
            ) : (
              <LoginPage 
                onLogin={handleLogin}
                onGoToRegister={handleGoToRegister}
              />
            )
          } 
        />
        
        <Route 
          path="/register" 
          element={
            currentUser ? (
              <Navigate to={currentUser.role === 'admin' ? '/admin' : '/user'} replace />
            ) : (
              <RegisterPage 
                onRegister={handleRegister}
                onBackToLogin={handleBackToLogin}
              />
            )
          } 
        />

        {/* Protected User Routes */}
        <Route
          path="/user/*"
          element={
            <ProtectedRoute currentUser={currentUser} requiredRole="user">
              <UserPage
                currentUser={currentUser}
                parkingLots={parkingLots}
                selectedParkingLot={selectedParkingLot}
                userReservations={userReservations}
                onReserveSlot={handleReserveSlot}
                onLogout={handleLogout}
                notification={notification}
                isLoading={isLoading}
                onUpdateProfile={handleUpdateProfile}
                onSelectParkingLot={handleSelectParkingLot}
                showNotification={showNotification}
              />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute currentUser={currentUser} requiredRole="admin">
              <div style={{ width: '100vw', height: '100vh' }}>
                <AdminPage
                  currentUser={currentUser}
                  userList={userList}
                  parkingLots={parkingLots}
                  onLogout={handleLogout}
                  onUpdateUserStatus={handleUpdateUserStatus}
                  onUpdateUserRole={handleUpdateUserRole}
                  notification={notification}
                />
              </div>
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route 
          path="/" 
          element={
            currentUser ? (
              <Navigate to={currentUser.role === 'admin' ? '/admin' : '/user'} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default App;