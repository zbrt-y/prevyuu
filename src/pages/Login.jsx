import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { loginWithEmail, loginWithGoogle } from '../firebase/auth'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await loginWithEmail(email, password)
      navigate('/')
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setLoading(true)
    try {
      await loginWithGoogle()
      navigate('/')
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col justify-center px-6"
      style={{ background: '#0d0d0d' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-center mb-10">
        <span
          className="font-black text-3xl px-3 py-1 rounded-md"
          style={{ background: '#fff', color: '#0d0d0d', letterSpacing: '-1px' }}
        >
          Elite
        </span>
        <span className="font-black text-3xl ml-1.5" style={{ color: '#e91e8c' }}>
          Fans
        </span>
      </div>

      <h2 className="text-white font-bold text-2xl mb-1">Welcome back</h2>
      <p className="text-sm mb-8" style={{ color: '#555' }}>Sign in to your account</p>

      {error && (
        <div
          className="mb-4 px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.3)', color: '#e91e8c' }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div
          className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
          style={{ background: '#111', border: '1px solid #1e1e1e' }}
        >
          <Mail size={18} color="#444" className="flex-shrink-0" />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="flex-1 bg-transparent border-0 outline-none text-white text-sm placeholder-gray-600"
          />
        </div>

        {/* Password */}
        <div
          className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
          style={{ background: '#111', border: '1px solid #1e1e1e' }}
        >
          <Lock size={18} color="#444" className="flex-shrink-0" />
          <input
            type={showPw ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="flex-1 bg-transparent border-0 outline-none text-white text-sm placeholder-gray-600"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="bg-transparent border-0 cursor-pointer flex-shrink-0"
          >
            {showPw ? <EyeOff size={16} color="#444" /> : <Eye size={16} color="#444" />}
          </button>
        </div>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs" style={{ color: '#e91e8c', textDecoration: 'none' }}>
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-2xl font-bold text-white text-base border-0 cursor-pointer transition-opacity"
          style={{ background: 'linear-gradient(135deg, #e91e8c, #c2185b)', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px" style={{ background: '#1e1e1e' }} />
        <span className="text-xs" style={{ color: '#444' }}>or continue with</span>
        <div className="flex-1 h-px" style={{ background: '#1e1e1e' }} />
      </div>

      {/* Google */}
      <button
        onClick={handleGoogle}
        disabled={loading}
        className="w-full py-3.5 rounded-2xl font-semibold text-sm border-0 cursor-pointer flex items-center justify-center gap-3 transition-opacity"
        style={{ background: '#111', border: '1px solid #2a2a2a', color: '#ccc', opacity: loading ? 0.7 : 1 }}
      >
        <svg width="18" height="18" viewBox="0 0 48 48">
          <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 32.8 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.1-2.7-.4-4z"/>
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 16 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.5 29.3 4 24 4c-7.8 0-14.5 4.4-17.7 10.7z"/>
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.5 35.5 27 36.5 24 36.5c-5.4 0-9.9-3.5-11.5-8.2L6 33.7C9.3 39.7 16.1 44 24 44z"/>
          <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.1-2.2 3.9-4.1 5.2l6.2 5.2C41.2 35.2 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
        </svg>
        Continue with Google
      </button>

      <p className="text-center text-sm mt-8" style={{ color: '#555' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: '#e91e8c', textDecoration: 'none', fontWeight: 600 }}>
          Sign up
        </Link>
      </p>
    </div>
  )
}

function friendlyError(code) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential': return 'Invalid email or password'
    case 'auth/too-many-requests': return 'Too many attempts. Try again later'
    case 'auth/network-request-failed': return 'Network error. Check your connection'
    default: return 'Something went wrong. Please try again'
  }
}
