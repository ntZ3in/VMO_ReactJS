const API_BASE_URL = 'http://localhost:5000/api';

// Chuẩn hóa response về cùng một format App.jsx đang dùng
async function toAppFormat(response, mapper = (d) => d) {
  const data = await response.json();
  if (!response.ok) {
    const msg = data?.message || 'Something went wrong';
    throw new Error(msg);
  }
  return { success: true, data: mapper(data) };
}

// ============ AUTH ============
export const authAPI = {
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    // BE của bạn trả { success, message, data: { user, token } }
    // hoặc có thể trả { token, user } -> map cả 2
    return toAppFormat(response, (d) => ({
      token: d?.data?.token ?? d?.token,
      user: d?.data?.user ?? d?.user,
    }));
  },

  // Cho phép gọi login({username, password}) hoặc login(username, password)
  login: async (credsOrUsername, pw) => {
    const body =
      typeof credsOrUsername === 'object' && credsOrUsername !== null
        ? { username: credsOrUsername.username, password: credsOrUsername.password }
        : { username: credsOrUsername, password: pw };

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    return toAppFormat(response, (d) => ({
      token: d?.data?.token ?? d?.token,
      user: d?.data?.user ?? d?.user,
    }));
  },

  logout: async (token) => {
    const res = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => d);
  },
};

// ============ USER ============
export const userAPI = {
  updateProfile: async (token, userData) => {
    const res = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return toAppFormat(res, (d) => ({ user: d?.user || d }));
  },
};

// ============ PARKING ============
export const parkingAPI = {
  getAllParkingLots: async () => {
    const res = await fetch(`${API_BASE_URL}/parking`);
    // Chuẩn hóa để App.jsx đọc response.data.parkingLots
    return toAppFormat(res, (d) => ({
      parkingLots: d?.parkingLots || d?.data || d || [],
    }));
  },

  getParkingLotById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/parking/${id}`);
    return toAppFormat(res, (d) => ({ parkingLot: d?.parkingLot || d }));
  },

  // Nếu bạn có API tạo mẫu (App.jsx có gọi), giữ nguyên:
  createSampleParkingLot: async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/parking-lots/sample`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({ parkingLot: d?.parkingLot || d }));
  },
};

// ============ RESERVATION ============
export const reservationAPI = {
  getUserReservations: async (token) => {
    const res = await fetch(`${API_BASE_URL}/reservations/my`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({
      reservations: d?.reservations || d?.data || d || [],
    }));
  },

  createReservation: async (token, reservationData) => {
    const res = await fetch(`${API_BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(reservationData),
    });
    return toAppFormat(res, (d) => ({ reservation: d?.reservation || d }));
  },

  extendReservation: async (token, reservationId, data) => {
    const res = await fetch(`${API_BASE_URL}/reservations/${reservationId}/extend`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return toAppFormat(res, (d) => ({ reservation: d?.reservation || d }));
  },

  cancelReservation: async (token, reservationId) => {
    const res = await fetch(`${API_BASE_URL}/reservations/${reservationId}/cancel`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return toAppFormat(res, (d) => ({ reservation: d?.reservation || d }));
  },
};

// ============ ADMIN ============
export const adminAPI = {
  getAllUsers: async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({ users: d?.users || d || [] }));
  },

  getAllReservations: async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/reservations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({ reservations: d?.reservations || d || [] }));
  },

  createParkingLot: async (token, parkingLotData) => {
    const res = await fetch(`${API_BASE_URL}/admin/parking-lots`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parkingLotData),
    });
    return toAppFormat(res, (d) => ({ parkingLot: d?.parkingLot || d }));
  },

  getAllParkingLots: async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/parking-lots`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({
      parkingLots: d?.data?.parkingLots || d?.parkingLots || d?.data || d || [],
    }));
  },

  updateParkingLot: async (token, parkingLotId, parkingLotData) => {
    const res = await fetch(`${API_BASE_URL}/admin/parking-lots/${parkingLotId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parkingLotData),
    });
    return toAppFormat(res, (d) => ({ parkingLot: d?.parkingLot || d }));
  },

  deleteParkingLot: async (token, parkingLotId) => {
    const res = await fetch(`${API_BASE_URL}/admin/parking-lots/${parkingLotId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => d);
  },

  // User Management APIs
  getAllUsers: async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toAppFormat(res, (d) => ({
      users: d?.data?.users || d?.users || d?.data || d || [],
    }));
  },

  updateUserStatus: async (token, userId, status) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return toAppFormat(res, (d) => ({ user: d?.user || d?.data?.user || d }));
  },

  updateUserRole: async (token, userId, role) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role }),
    });
    return toAppFormat(res, (d) => ({ user: d?.user || d?.data?.user || d }));
  },
};
