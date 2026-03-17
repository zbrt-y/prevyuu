import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, needsUsernameSetup } = useAuth()

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#0d0d0d' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }}
          />
          <div className="flex items-center gap-1">
            <span
              className="font-black text-xl px-2 py-0.5 rounded-sm"
              style={{ background: '#fff', color: '#0d0d0d' }}
            >
              Elite
            </span>
            <span className="font-black text-xl" style={{ color: '#e91e8c' }}>Fans</span>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (needsUsernameSetup) {
    return <Navigate to="/setup-username" replace />
  }

  return children
}
