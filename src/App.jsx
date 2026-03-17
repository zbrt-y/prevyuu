import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import UsernameSetup from './pages/UsernameSetup'
import Timeline from './pages/Timeline'
import Upload from './pages/Upload'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import Withdraw from './pages/Withdraw'
import ChangePlan from './pages/ChangePlan'
import CreatorProfile from './pages/CreatorProfile'
import Messages from './pages/Messages'
import ChatConversation from './pages/ChatConversation'
import SearchPage from './pages/Search'
import Settings from './pages/Settings'

const SHELL = { maxWidth: 448, margin: '0 auto', minHeight: '100vh', background: '#0d0d0d' }

// All reserved paths that must NOT be treated as usernames
const RESERVED = [
  'login', 'register', 'forgot-password', 'setup-username', 'upload', 'notifications',
  'profile', 'dashboard', 'withdraw', 'change-plan', 'messages', 'search', 'settings',
]

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={SHELL}>
          <Routes>
            {/* ── Public auth ─────────────────────────────────────────────── */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/setup-username" element={<UsernameSetup />} />

            {/* ── Protected app pages ─────────────────────────────────────── */}
            <Route path="/" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/withdraw" element={<ProtectedRoute><Withdraw /></ProtectedRoute>} />
            <Route path="/change-plan" element={<ProtectedRoute><ChangePlan /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="/chat/:chatId" element={<ProtectedRoute><ChatConversation /></ProtectedRoute>} />
            <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

            {/* ── Username profile URLs  e.g. /aditimehta ─────────────────── */}
            {/* Keep /creator/:username for backward compat */}
            <Route path="/creator/:username" element={<ProtectedRoute><CreatorProfile /></ProtectedRoute>} />
            {/* Dynamic /:username — must come LAST to avoid catching reserved paths */}
            <Route path="/:username" element={<ProtectedRoute><CreatorProfile /></ProtectedRoute>} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
