import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AtSign, Check, X, Loader } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { createGoogleUserProfile } from '../firebase/auth'
import { collection, query, where, getDocs, limit } from 'firebase/firestore'
import { db } from '../firebase/config'

async function checkUsernameAvailable(username) {
  const clean = username.toLowerCase().trim()
  if (!/^[a-z0-9_]{3,30}$/.test(clean)) return null // invalid format — don't show available/taken
  const q = query(collection(db, 'users'), where('username', '==', clean), limit(1))
  const snap = await getDocs(q)
  return snap.empty // true = available
}

export default function UsernameSetup() {
  const navigate = useNavigate()
  const { user, refreshProfile } = useAuth()

  const [username, setUsername] = useState('')
  const [status, setStatus] = useState(null) // null | 'checking' | 'available' | 'taken' | 'invalid'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const debounceRef = useRef(null)

  // Redirect if no user at all
  useEffect(() => {
    if (!user) navigate('/login', { replace: true })
  }, [user, navigate])

  function handleChange(e) {
    const val = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
    setUsername(val)
    setError('')

    if (!val) { setStatus(null); return }

    if (!/^[a-z0-9_]{3,30}$/.test(val)) {
      setStatus('invalid')
      return
    }

    setStatus('checking')
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      const available = await checkUsernameAvailable(val)
      setStatus(available ? 'available' : 'taken')
    }, 500)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (status !== 'available' || !user) return
    setError('')
    setLoading(true)
    try {
      await createGoogleUserProfile(user, username)
      await refreshProfile()
      navigate('/', { replace: true })
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  const canSubmit = status === 'available' && !loading

  const statusIcon = {
    checking: <Loader size={16} color="#555" className="animate-spin" />,
    available: <Check size={16} color="#22c55e" />,
    taken: <X size={16} color="#e91e8c" />,
    invalid: <X size={16} color="#e91e8c" />,
  }[status] ?? null

  const statusText = {
    available: 'Username is available',
    taken: 'Username is already taken',
    invalid: 'Use 3–30 characters: letters, numbers, underscores only',
  }[status] ?? null

  const statusColor = {
    available: '#22c55e',
    taken: '#e91e8c',
    invalid: '#e91e8c',
  }[status] ?? '#555'

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 py-10" style={{ background: '#0d0d0d' }}>
      {/* Logo */}
      <div className="flex items-center justify-center mb-8">
        <span className="font-black text-3xl px-3 py-1 rounded-md" style={{ background: '#fff', color: '#0d0d0d' }}>
          Elite
        </span>
        <span className="font-black text-3xl ml-1.5" style={{ color: '#e91e8c' }}>Fans</span>
      </div>

      {/* Google avatar + name */}
      {user && (
        <div className="flex flex-col items-center mb-8 gap-3">
          {user.photoURL
            ? <img src={user.photoURL} alt={user.displayName} className="w-16 h-16 rounded-full object-cover" style={{ border: '2px solid #1e1e1e' }} />
            : <div className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl text-white" style={{ background: '#1a1a1a' }}>{user.displayName?.[0]}</div>
          }
          <div className="text-center">
            <p className="text-white font-bold text-lg">{user.displayName}</p>
            <p className="text-sm" style={{ color: '#555' }}>{user.email}</p>
          </div>
        </div>
      )}

      <h2 className="text-white font-bold text-2xl mb-1">Choose your username</h2>
      <p className="text-sm mb-6" style={{ color: '#555' }}>This is your unique handle on EliteFans. You can't change it later.</p>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.3)', color: '#e91e8c' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div
          className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
          style={{ background: '#111', border: `1px solid ${status === 'available' ? '#22c55e44' : status === 'taken' || status === 'invalid' ? '#e91e8c44' : '#1e1e1e'}` }}
        >
          <AtSign size={18} color="#444" className="flex-shrink-0" />
          <input
            type="text"
            placeholder="yourhandle"
            value={username}
            onChange={handleChange}
            maxLength={30}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            className="flex-1 bg-transparent border-0 outline-none text-white text-sm placeholder-gray-600"
          />
          {statusIcon && <div className="flex-shrink-0">{statusIcon}</div>}
        </div>

        {statusText && (
          <p className="text-xs px-1" style={{ color: statusColor }}>{statusText}</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full py-4 rounded-2xl font-bold text-white text-base border-0 cursor-pointer mt-2 transition-opacity"
          style={{ background: 'linear-gradient(135deg, #e91e8c, #c2185b)', opacity: canSubmit ? 1 : 0.5, cursor: canSubmit ? 'pointer' : 'not-allowed' }}
        >
          {loading ? 'Setting up…' : 'Continue'}
        </button>
      </form>
    </div>
  )
}

function friendlyError(code) {
  switch (code) {
    case 'auth/username-taken': return 'That username is already taken. Try another one'
    case 'auth/invalid-username': return 'Username must be 3–30 characters: letters, numbers, underscores only'
    default: return 'Something went wrong. Please try again'
  }
}
