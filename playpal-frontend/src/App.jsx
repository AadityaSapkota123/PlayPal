import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { HomePage } from './pages/HomePage'
import { PlayerDashboard } from './pages/PlayerDashboard'
import { HostDashboard } from './pages/HostDashboard'
import { TurfOwnerDashboard } from './pages/TurfOwnerDashboard'
import { ForgotPassword } from './pages/ForgotPassword'
import { ResetPassword } from './pages/ResetPassword'
import { ProfilePage } from './pages/ProfilePage'
import { TurfProfilePage } from './pages/TurfProfilePage'
import { MatchmakingPage } from './pages/MatchmakingPage'
import { TurfDetailPage } from './pages/TurfDetailPage'
import { TournamentListPage } from './pages/TournamentListPage'
import { TournamentCreatePage } from './pages/TournamentCreatePage'
import { TournamentDetailPage } from './pages/TournamentDetailPage'
import { PaymentSuccessPage } from './pages/PaymentSuccessPage'
import { EmailVerificationPage } from './pages/EmailVerificationPage'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from './components/ProtectedRoute'
import { getMe } from './lib/api'

function AppContent() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    console.log("Current Location:", location.pathname);
  }, [location]);

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const userData = await getMe()
      setUser(userData)
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleLoginSuccess = (userData) => {
    setUser(userData)
    const role = userData.profile?.role || 'player'
    if (role === 'turf_owner') navigate('/dashboard/turf')
    else if (role === 'host') navigate('/dashboard/host')
    else navigate('/')
  }

  const handleLogout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setUser(null)
    navigate('/login')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Toaster position="top-right" />
      <Routes>
        <Route 
          path="/login" 
          element={<LoginPage onLoginSuccess={handleLoginSuccess} />} 
        />
        <Route 
          path="/signup" 
          element={<SignupPage onLoginSuccess={handleLoginSuccess} />} 
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:uidb64/:token" element={<EmailVerificationPage />} />
        
        <Route 
          path="/" 
          element={
            user ? (
              user.profile?.role === 'host' ? <Navigate to="/dashboard/host" replace /> : 
              user.profile?.role === 'turf_owner' ? <Navigate to="/dashboard/turf" replace /> :
              <HomePage user={user} onLogout={handleLogout} />
            ) : <Navigate to="/login" />
          } 
        />
        <Route 
          path="/dashboard/player" 
          element={<ProtectedRoute user={user} allowedRoles={['player']}><PlayerDashboard user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/dashboard/host" 
          element={<ProtectedRoute user={user} allowedRoles={['host']}><HostDashboard user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/dashboard/turf" 
          element={<ProtectedRoute user={user} allowedRoles={['turf_owner']}><TurfOwnerDashboard user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/profile" 
          element={<ProtectedRoute user={user}><ProfilePage user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/turf-management" 
          element={<ProtectedRoute user={user} allowedRoles={['turf_owner']}><TurfProfilePage user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/matchmaking" 
          element={
            <ProtectedRoute user={user} allowedRoles={['player']}>
              <MatchmakingPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/turf/:id" 
          element={
            <ProtectedRoute user={user} allowedRoles={['player', 'turf_owner']}>
              <TurfDetailPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/tournaments" 
          element={
            <ProtectedRoute user={user} allowedRoles={['player']}>
              <TournamentListPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/tournaments/create" 
          element={<ProtectedRoute user={user} allowedRoles={['host']}><TournamentCreatePage user={user} onLogout={handleLogout} /></ProtectedRoute>} 
        />
        <Route 
          path="/tournaments/:id" 
          element={user ? <TournamentDetailPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/payment-success" 
          element={user ? <PaymentSuccessPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}
