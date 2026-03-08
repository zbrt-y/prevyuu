import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, Users, DollarSign, CreditCard, ChevronRight, Star, Bell, BarChart2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../hooks/useNotifications'
import BottomNav from '../components/BottomNav'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { notifications } = useNotifications()

  const balance = profile?.balance ?? 0
  const totalEarnings = profile?.totalEarnings ?? 0
  const followers = profile?.followers ?? 0
  const following = profile?.following ?? 0
  const displayName = profile?.displayName || user?.displayName || 'Creator'
  const avatar = profile?.avatar || user?.photoURL || null

  const recentSubs = notifications
    .filter(n => n.type === 'subscribe')
    .slice(0, 4)

  const stats = [
    { label: 'Balance', value: `₹${balance.toFixed(2)}`, icon: DollarSign, color: '#f97316', bg: '#1a0e00' },
    { label: 'Total Earned', value: `₹${totalEarnings.toFixed(2)}`, icon: TrendingUp, color: '#22c55e', bg: '#0a1a0a' },
    { label: 'Fans', value: String(followers), icon: Users, color: '#3b82f6', bg: '#0a0f1a' },
    { label: 'Following', value: String(following), icon: BarChart2, color: '#a855f7', bg: '#120a1a' },
  ]

  const quickActions = [
    { label: 'Withdraw Earnings', sub: 'Transfer to bank account', icon: CreditCard, color: '#f97316', path: '/withdraw' },
    { label: 'Change Plan', sub: 'Manage your subscription price', icon: Star, color: '#e91e8c', path: '/change-plan' },
    { label: 'Notifications', sub: 'Manage alerts & preferences', icon: Bell, color: '#22c55e', path: '/notifications' },
    { label: 'Analytics', sub: 'View detailed stats', icon: TrendingUp, color: '#3b82f6', path: null },
  ]

  const COLORS = ['#374151', '#1d4ed8', '#7c3aed', '#0f766e', '#b91c1c', '#c2410c']
  function getColor(str) {
    let h = 0; for (let c of (str||'')) h = c.charCodeAt(0) + ((h << 5) - h)
    return COLORS[Math.abs(h) % COLORS.length]
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3.5"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer p-1 -ml-1"><ArrowLeft size={22} color="#aaa" /></button>
        <h1 className="text-white font-bold text-xl flex-1">Dashboard</h1>
        {avatar
          ? <img src={avatar} alt="me" className="w-8 h-8 rounded-full object-cover" />
          : <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white" style={{ background: '#1a1a1a' }}>{displayName[0]}</div>
        }
      </div>

      <div className="pt-16 pb-24 max-w-md mx-auto px-4">
        <div className="mt-5 mb-5">
          <p className="text-white font-bold text-2xl">Hello, {displayName.split(' ')[0]} 👋</p>
          <p className="text-sm mt-1" style={{ color: '#555' }}>Here's your creator overview</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="rounded-2xl p-4" style={{ background: bg, border: `1px solid ${color}22` }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}22` }}>
                <Icon size={18} color={color} />
              </div>
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-xs mt-0.5" style={{ color: '#555' }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <p className="text-white font-bold text-base mb-3">Quick Actions</p>
        <div className="rounded-2xl overflow-hidden mb-5" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          {quickActions.map(({ label, sub, icon: Icon, color, path }, i) => (
            <button
              key={label}
              onClick={() => path && navigate(path)}
              className="w-full flex items-center gap-3 px-4 py-4 bg-transparent border-0 cursor-pointer text-left transition-colors"
              style={{ borderBottom: i < quickActions.length - 1 ? '1px solid #1a1a1a' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = '#161616'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
                <Icon size={18} color={color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold">{label}</p>
                <p className="text-xs mt-0.5" style={{ color: '#555' }}>{sub}</p>
              </div>
              <ChevronRight size={16} color="#333" />
            </button>
          ))}
        </div>

        {/* Recent subscribers */}
        {recentSubs.length > 0 && (
          <>
            <p className="text-white font-bold text-base mb-3">Recent Subscribers</p>
            <div className="rounded-2xl overflow-hidden" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
              {recentSubs.map((item, i) => (
                <div key={item.id} className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: i < recentSubs.length - 1 ? '1px solid #1a1a1a' : 'none' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white flex-shrink-0" style={{ background: getColor(item.fromUserId) }}>
                    {(item.fromUserName || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm"><span className="font-semibold">{item.fromUserName || 'Someone'}</span> <span style={{ color: '#666' }}>subscribed</span></p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
