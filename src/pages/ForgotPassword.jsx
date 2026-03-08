import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { resetPassword } from '../firebase/auth'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      setError(err.code === 'auth/user-not-found' ? 'No account found with this email' : 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-6" style={{ background: '#0d0d0d' }}>
      <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer self-start mb-8 p-1 -ml-1">
        <ArrowLeft size={22} color="#aaa" />
      </button>

      {sent ? (
        <div className="flex flex-col items-center text-center pt-8">
          <CheckCircle size={56} color="#22c55e" strokeWidth={1.5} />
          <h2 className="text-white font-bold text-2xl mt-5">Check your email</h2>
          <p className="text-sm mt-3 leading-relaxed" style={{ color: '#555' }}>
            We sent a password reset link to <span className="text-white font-medium">{email}</span>
          </p>
          <Link to="/login">
            <button
              className="mt-8 px-8 py-3.5 rounded-2xl font-bold text-white border-0 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #e91e8c, #c2185b)' }}
            >
              Back to Sign In
            </button>
          </Link>
        </div>
      ) : (
        <>
          <h2 className="text-white font-bold text-2xl mb-2">Reset password</h2>
          <p className="text-sm mb-8" style={{ color: '#555' }}>
            Enter your email and we'll send you a reset link
          </p>

          {error && (
            <div
              className="mb-4 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.3)', color: '#e91e8c' }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
              style={{ background: '#111', border: '1px solid #1e1e1e' }}
            >
              <Mail size={18} color="#444" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="flex-1 bg-transparent border-0 outline-none text-white text-sm placeholder-gray-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-bold text-white text-base border-0 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #e91e8c, #c2185b)', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        </>
      )}
    </div>
  )
}
