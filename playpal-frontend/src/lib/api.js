export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_BASE = `${BASE_URL}/api`;

function getToken() {
  return localStorage.getItem('access');
}

export async function loginWithEmail(email, password) {
  const res = await fetch(`${API_BASE}/auth/login-email/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Invalid credentials');
  localStorage.setItem('access', data.access);
  localStorage.setItem('refresh', data.refresh);
  return data;
}

export async function signup(userData) {
  // If userData is FormData (has image), don't set Content-Type header (browser sets it with boundary)
  // If it's a plain object, convert to JSON and set header.
  
  let body;
  let headers = {};

  if (userData instanceof FormData) {
    body = userData;
  } else {
    headers['Content-Type'] = 'application/json';
    const username = userData.email.split('@')[0];
    body = JSON.stringify({ ...userData, username });
  }

  const res = await fetch(`${API_BASE}/auth/register/`, {
    method: 'POST',
    headers,
    body
  });
  const data = await res.json();
  if (!res.ok) {
    // Handle nested errors from DRF
    const errorMsg = Object.entries(data).map(([key, val]) => `${key}: ${val}`).join('\n') || 'Sign up failed';
    throw new Error(errorMsg);
  }
  return data;
}

export async function getMe() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/auth/me/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Not authenticated');
  return data;
}

export async function updateProfile(userData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/auth/me/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(userData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Update failed');
  return data;
}

// Turf Specific APIs
export async function getTurfProfile() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/turf/profile/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Turf profile fetch failed');
  return data;
}

export async function updateTurfProfile(turfData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/turf/profile/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(turfData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Turf profile update failed');
  return data;
}

export async function manualBooking(bookingData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/bookings/manual/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(bookingData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Manual booking failed');
  return data;
}

export async function getTurfDashboard() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/turf/dashboard/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Dashboard stats fetch failed');
  return data;
}

export function logout() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
}

export async function requestPasswordReset(email) {
  const res = await fetch(`${API_BASE}/auth/password-reset/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Request failed');
  return data;
}

export async function confirmPasswordReset(uid, token, password) {
  const res = await fetch(`${API_BASE}/auth/password-reset-confirm/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, token, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Reset failed');
  return data;
}

// Matchmaking APIs
export async function getMatches() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/matchmaking/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch matches failed');
  return data;
}

export async function createMatch(matchData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/matchmaking/create/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(matchData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Create match failed');
  return data;
}

export async function joinMatch(matchId) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/matchmaking/${matchId}/join/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Join match failed');
  return data;
}

export async function leaveMatch(matchId) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/matchmaking/${matchId}/leave/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Leave match failed');
  return data;
}

// Booking APIs
export async function getTurfs() {
  const res = await fetch(`${API_BASE}/turfs/`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch turfs failed');
  return data;
}

export async function getTurfAvailability(turfId, date) {
  const res = await fetch(`${API_BASE}/turfs/${turfId}/availability/?date=${date}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch availability failed');
  return data;
}

export async function getPlayerStats() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/auth/stats/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch stats failed');
  return data;
}

export async function getBookingHistory() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/bookings/history/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch history failed');
  return data;
}

export async function cancelBooking(bookingId) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/bookings/${bookingId}/cancel/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Cancel booking failed');
  return data;
}

export async function createBooking(bookingData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/bookings/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(bookingData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Booking failed');
  return data;
}

// Tournament APIs
export async function getTournaments() {
  const res = await fetch(`${API_BASE}/tournaments/`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch tournaments failed');
  return data;
}

export async function createTournament(tournamentData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(tournamentData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Create tournament failed');
  return data;
}

export async function getTournamentDetails(id) {
  const res = await fetch(`${API_BASE}/tournaments/${id}/`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch tournament details failed');
  return data;
}

export async function getTournamentMatches(id) {
  const res = await fetch(`${API_BASE}/tournaments/${id}/matches/`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch tournament matches failed');
  return data;
}

export async function createTeam(teamData) {
  const token = getToken();
  let body;
  let headers = { 'Authorization': `Bearer ${token}` };

  if (teamData instanceof FormData) {
    body = teamData;
    // Don't set Content-Type for FormData, browser will do it
  } else {
    body = JSON.stringify(teamData);
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}/tournaments/teams/create/`, {
    method: 'POST',
    headers: headers,
    body: body
  });
  const data = await res.json();
  if (!res.ok) {
    if (data.detail) throw new Error(data.detail);
    if (typeof data === 'object') {
      const errorMsg = Object.entries(data).map(([key, val]) => `${key}: ${val}`).join('\n');
      throw new Error(errorMsg || 'Create team failed');
    }
    throw new Error('Create team failed');
  }
  return data;
}

export async function teamEnroll(formData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/team-enroll/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  const data = await res.json();
  if (!res.ok) {
    if (data.detail) throw new Error(data.detail);
    if (typeof data === 'object') {
      const errorMsg = Object.entries(data).map(([key, val]) => `${key}: ${val}`).join('\n');
      throw new Error(errorMsg || 'Enrollment failed');
    }
    throw new Error('Enrollment failed');
  }
  return data;
}

export async function generateBracket(id) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/${id}/generate-bracket/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Bracket generation failed');
  return data;
}

export async function getHostEnrollments() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/host/enrollments/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch enrollments failed');
  return data;
}

export async function enrollmentAction(enrollmentId, action) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/enrollments/${enrollmentId}/action/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ action })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Enrollment action failed');
  return data;
}

export async function getHostTournaments() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/host/my-tournaments/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch tournaments failed');
  return data;
}

export async function updateMatchResult(matchId, resultData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/${matchId}/match-result/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(resultData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Update match result failed');
  return data;
}

export async function updateTournamentStatus(tournamentId, status) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/tournaments/${tournamentId}/status/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Update status failed');
  return data;
}

export async function initEsewaPayment(type, id) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/payments/esewa/init/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ type, id })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Payment initialization failed');
  return data;
}

export async function verifyEsewaPayment(encodedData) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/payments/esewa/verify/?data=${encodedData}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Payment verification failed');
  return data;
}

export async function initKhaltiPayment(type, id) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/payments/khalti/init/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ type, id })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Khalti initialization failed');
  return data;
}

export async function verifyKhaltiPayment(pidx) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/payments/khalti/verify/`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify({ pidx })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Khalti verification failed');
  return data;
}

export async function getNotifications() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/notifications/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch notifications failed');
  return data;
}

export async function getUnreadNotificationCount() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/notifications/unread-count/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch unread count failed');
  return data;
}

export async function markNotificationRead(id) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/notifications/${id}/read/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Mark notification read failed');
  return true;
}

export async function markAllNotificationsRead() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/notifications/mark-all-read/`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Mark all notifications read failed');
  return true;
}

export async function getRevenueReport() {
  const token = getToken();
  const res = await fetch(`${API_BASE}/reports/revenue/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Fetch revenue report failed');
  return data;
}