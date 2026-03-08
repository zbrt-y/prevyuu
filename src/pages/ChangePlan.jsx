import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Star, Zap, Crown } from 'lucide-react'
import BottomNav from '../components/BottomNav'

const plans = [
  {
    key: 'free',
    name: 'Free',
    price: '₹0',
    period: '/month',
    icon: Star,
    color: '#555',
    bg: '#111',
    border: '#2a2a2a',
    features: [
      'Basic profile page',
      'Up to 5 posts/month',
      'Standard analytics',
      'Community support',
    ],
    cta: 'Current Plan',
    isCurrent: true,
  },
  {
    key: 'pro',
    name: 'Pro',
    price: '₹299',
    period: '/month',
    icon: Zap,
    color: '#e91e8c',
    bg: '#1a0010',
    border: '#e91e8c44',
    features: [
      'Unlimited posts',
      'Exclusive content gating',
      'Advanced analytics',
      'Priority support',
      'Custom subscription price',
    ],
    cta: 'Upgrade to Pro',
    badge: 'Most Popular',
    isCurrent: false,
  },
  {
    key: 'elite',
    name: 'Elite',
    price: '₹799',
    period: '/month',
    icon: Crown,
    color: '#f59e0b',
    bg: '#1a1200',
    border: '#f59e0b44',
    features: [
      'Everything in Pro',
      'Featured in discovery',
      'Dedicated account manager',
      'Custom branding',
      'Early access to features',
      '0% platform fee',
    ],
    cta: 'Upgrade to Elite',
    isCurrent: false,
  },
]

export default function ChangePlan() {
  const [selected, setSelected] = useState('free')
  const navigate = useNavigate()

  function handleConfirm() {
    const plan = plans.find(p => p.key === selected)
    if (plan?.isCurrent || selected === 'free') return
    alert(`Upgrading to ${plan?.name} plan for ${plan?.price}/month`)
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      {/* Header */}
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3.5"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer p-1 -ml-1">
          <ArrowLeft size={22} color="#aaa" />
        </button>
        <h1 className="text-white font-bold text-xl flex-1">Change Plan</h1>
      </div>

      <div className="pt-16 pb-28 max-w-md mx-auto px-4">
        {/* Subtitle */}
        <div className="mt-5 mb-6">
          <p className="text-white font-bold text-2xl">Choose your plan</p>
          <p className="text-sm mt-1" style={{ color: '#555' }}>Unlock more features for your creator journey</p>
        </div>

        {/* Plan cards */}
        <div className="space-y-3">
          {plans.map(({ key, name, price, period, icon: Icon, color, bg, border, features, badge, isCurrent }) => {
            const isSelected = selected === key
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className="w-full rounded-2xl p-5 text-left border-0 cursor-pointer transition-all"
                style={{
                  background: bg,
                  border: `2px solid ${isSelected ? color : border}`,
                  boxShadow: isSelected ? `0 0 20px ${color}22` : 'none',
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: `${color}15` }}
                    >
                      <Icon size={18} color={color} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-base">{name}</span>
                        {badge && (
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{ background: `${color}22`, color }}
                          >
                            {badge}
                          </span>
                        )}
                        {isCurrent && (
                          <span
                            className="text-xs font-medium px-2 py-0.5 rounded-full"
                            style={{ background: '#1e1e1e', color: '#555' }}
                          >
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: '#555' }}>per month</p>
                    </div>
                  </div>
                  <div className="flex items-end gap-0.5">
                    <span className="text-xl font-bold text-white">{price}</span>
                    <span className="text-xs mb-0.5" style={{ color: '#555' }}>{period}</span>
                  </div>
                </div>

                <div className="space-y-1.5 mt-4">
                  {features.map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}22` }}
                      >
                        <Check size={10} color={color} strokeWidth={3} />
                      </div>
                      <span className="text-xs" style={{ color: '#888' }}>{f}</span>
                    </div>
                  ))}
                </div>

                {/* Selection indicator */}
                <div className="flex justify-end mt-4">
                  <div
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                    style={{
                      borderColor: isSelected ? color : '#2a2a2a',
                      background: isSelected ? color : 'transparent',
                    }}
                  >
                    {isSelected && <Check size={11} color="#fff" strokeWidth={3} />}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sticky confirm button */}
      <div
        className="fixed bottom-16 left-0 right-0 px-4 py-3 z-40"
        style={{ background: '#0d0d0d', borderTop: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button
          onClick={handleConfirm}
          disabled={selected === 'free'}
          className="w-full py-4 rounded-2xl text-white font-bold text-base border-0 cursor-pointer transition-all"
          style={{
            background: selected === 'free'
              ? '#1a1a1a'
              : selected === 'pro'
              ? 'linear-gradient(135deg, #e91e8c, #c2185b)'
              : 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: selected === 'free' ? '#444' : '#fff',
            cursor: selected === 'free' ? 'not-allowed' : 'pointer',
          }}
        >
          {plans.find(p => p.key === selected)?.cta}
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
