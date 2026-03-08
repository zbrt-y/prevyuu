import { useState } from 'react'
import { ArrowLeft, Wallet, CreditCard, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { requestWithdrawal } from '../firebase/firestore'
import BottomNav from '../components/BottomNav'

export default function Withdraw() {
  const navigate = useNavigate()
  const { user, profile, refreshProfile } = useAuth()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const balance = profile?.balance ?? 0

  async function handleWithdraw() {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) { setError('Please enter a valid amount'); return }
    if (amt > balance) { setError('Amount exceeds your available balance'); return }

    setError('')
    setLoading(true)
    try {
      await requestWithdrawal(user.uid, amt)
      await refreshProfile()
      setSuccess(true)
      setAmount('')
    } catch (err) {
      setError(err.message || 'Failed to process withdrawal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3.5"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer p-1 -ml-1">
          <ArrowLeft size={22} color="#aaa" />
        </button>
        <div className="flex items-center gap-2 flex-1 justify-center">
          <CreditCard size={20} color="#aaa" />
          <h1 className="text-white font-bold text-lg">Withdraw</h1>
        </div>
        <div className="w-8" />
      </div>

      <div className="pt-16 pb-24 max-w-md mx-auto px-4 mt-4 space-y-4">
        {success && (
          <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }}>
            <CheckCircle size={20} color="#22c55e" />
            <p className="text-sm font-semibold" style={{ color: '#22c55e' }}>Withdrawal request submitted! Processing in 2 business days.</p>
          </div>
        )}

        {/* Balance card */}
        <div className="rounded-2xl p-5" style={{ background: '#1a0e00', border: '1px solid #3a2000' }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold" style={{ color: '#f97316' }}>Account Balance</p>
              <p className="text-3xl font-bold mt-2" style={{ color: '#f97316' }}>₹{balance.toFixed(2)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(249,115,22,0.15)' }}>
              <Wallet size={20} color="#f97316" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="rounded-2xl p-5 space-y-2.5" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          {[
            'If withdrawal amount is less than ₹5000, flat ₹20 will be charged',
            '1% TDS will be deducted from the withdrawal amount',
            'It might take upto 2 days excluding bank holidays for balance to appear in your account.',
          ].map((text, i) => (
            <div key={i} className="flex gap-2.5">
              <span className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#555' }} />
              <p className="text-sm leading-relaxed" style={{ color: '#888' }}>{text}</p>
            </div>
          ))}
        </div>

        {/* Amount */}
        <div className="rounded-2xl p-5" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          <label className="block text-sm font-semibold text-white mb-3">Enter Amount:</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: '#555' }}>₹</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => { setAmount(e.target.value); setError(''); setSuccess(false) }}
              className="w-full pl-8 pr-4 py-3.5 rounded-xl text-sm outline-none text-white"
              style={{ background: '#1a1a1a', border: `1px solid ${error ? '#e91e8c' : '#2a2a2a'}` }}
            />
          </div>
          {error && <p className="text-xs mt-2" style={{ color: '#e91e8c' }}>{error}</p>}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleWithdraw}
            disabled={loading || !amount}
            className="px-10 py-3.5 rounded-xl text-white font-bold text-sm border-0 cursor-pointer transition-opacity"
            style={{ background: '#1a1a2e', border: '1px solid #2a2a4a', opacity: (loading || !amount) ? 0.6 : 1 }}
          >
            {loading ? 'Processing…' : 'Withdraw'}
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
