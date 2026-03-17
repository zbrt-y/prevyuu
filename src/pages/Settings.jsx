import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronRight, User, Star, CreditCard, BanknoteIcon,
  LogOut, Lock, Info, Bell, Shield, ChevronLeft, Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { logout } from '../firebase/auth'
import { updateUserProfile } from '../firebase/firestore'
import BottomNav from '../components/BottomNav'

function Section({ title, children }) {
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase tracking-widest px-4 mb-2" style={{ color: '#444' }}>{title}</p>
      <div className="rounded-2xl overflow-hidden mx-4" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
        {children}
      </div>
    </div>
  )
}

function Row({ icon: Icon, label, sublabel, onPress, color = '#ccc', danger = false, last = false }) {
  return (
    <button
      onClick={onPress}
      className="w-full flex items-center gap-3 px-4 py-3.5 border-0 cursor-pointer text-left"
      style={{
        background: 'transparent',
        borderBottom: last ? 'none' : '1px solid #1a1a1a',
      }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: danger ? 'rgba(233,30,140,0.12)' : 'rgba(255,255,255,0.06)' }}
      >
        <Icon size={16} color={danger ? '#e91e8c' : color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: danger ? '#e91e8c' : '#ddd' }}>{label}</p>
        {sublabel && <p className="text-xs mt-0.5" style={{ color: '#555' }}>{sublabel}</p>}
      </div>
      <ChevronRight size={15} color="#333" className="flex-shrink-0" />
    </button>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const { user, profile, refreshProfile } = useAuth()
  const [logoutModal, setLogoutModal] = useState(false)
  const [creatorSheet, setCreatorSheet] = useState(false)
  const [subPrice, setSubPrice] = useState('')
  const [currency, setCurrency] = useState(profile?.currency || 'INR')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  const displayName = profile?.displayName || user?.displayName || 'User'
  const handle = '@' + (profile?.username || '')
  const avatar = profile?.avatar || user?.photoURL || null
  const currentPrice = profile?.subscriptionPrice
  const currentCurrency = profile?.currency || 'INR'

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  async function handleBecomeCreator() {
    if (!user) return
    if (!subPrice || isNaN(subPrice) || Number(subPrice) <= 0) {
      showToast('Enter a valid subscription price', 'error')
      return
    }
    setSaving(true)
    try {
      await updateUserProfile(user.uid, {
        isCreator: true,
        subscriptionPrice: parseFloat(subPrice),
        currency,
      })
      await refreshProfile()
      setSubPrice('')
      setCreatorSheet(false)
      showToast('You are now a creator!')
    } catch (err) {
      showToast('Failed: ' + err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdatePrice() {
    if (!user || !subPrice) return
    setSaving(true)
    try {
      await updateUserProfile(user.uid, {
        subscriptionPrice: parseFloat(subPrice),
        currency,
      })
      await refreshProfile()
      setSubPrice('')
      showToast('Subscription price updated')
    } catch (err) {
      showToast('Failed: ' + err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen pb-28" style={{ background: '#0d0d0d' }}>
      {/* Toast */}
      {toast && (
        <div
          className="fixed top-16 left-1/2 z-[200] px-4 py-2.5 rounded-2xl text-sm font-semibold shadow-lg"
          style={{
            transform: 'translateX(-50%)',
            background: toast.type === 'error' ? 'rgba(239,68,68,0.95)' : 'rgba(34,197,94,0.95)',
            color: '#fff',
            whiteSpace: 'nowrap',
          }}
        >
          {toast.msg}
        </div>
      )}
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-12 pb-5">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full flex items-center justify-center border-0 cursor-pointer flex-shrink-0"
          style={{ background: '#111', border: '1px solid #1e1e1e' }}
        >
          <ChevronLeft size={18} color="#ccc" />
        </button>
        <h1 className="text-white font-bold text-xl">Settings</h1>
      </div>

      {/* Profile card */}
      <button
        onClick={() => navigate('/profile')}
        className="mx-4 mb-5 w-[calc(100%-2rem)] flex items-center gap-3 px-4 py-4 rounded-2xl border-0 cursor-pointer text-left"
        style={{ background: '#111', border: '1px solid #1e1e1e' }}
      >
        {avatar ? (
          <img src={avatar} alt="avatar" className="w-12 h-12 rounded-full object-cover flex-shrink-0" style={{ border: '2px solid #1e1e1e' }} />
        ) : (
          <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg text-white flex-shrink-0" style={{ background: '#1a1a1a', border: '2px solid #1e1e1e' }}>
            {displayName[0]?.toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-base leading-tight truncate">{displayName}</p>
          <p className="text-xs mt-0.5 truncate" style={{ color: '#555' }}>{handle}</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
          <span className="text-xs font-semibold" style={{ color: '#aaa' }}>Edit</span>
        </div>
      </button>

      {/* Account */}
      <Section title="Account">
        <Row
          icon={User}
          label="Edit Profile"
          sublabel="Name, bio, location"
          onPress={() => navigate('/profile')}
        />
        <Row
          icon={Lock}
          label="Change Password"
          sublabel="Reset via email"
          onPress={() => navigate('/forgot-password')}
        />
        <Row
          icon={Sparkles}
          label="Creator Settings"
          sublabel={profile?.isCreator ? `Active · ${currentCurrency === 'INR' ? '₹' : '$'}${currentPrice}/mo` : 'Become a creator & earn'}
          onPress={() => { setCurrency(profile?.currency || 'INR'); setSubPrice(''); setCreatorSheet(true) }}
          color="#e91e8c"
          last
        />
      </Section>

      {/* Creator */}
      {profile?.isCreator && (
        <Section title="Creator">
          <Row
            icon={Star}
            label="Dashboard"
            sublabel="Stats, earnings, subscribers"
            onPress={() => navigate('/dashboard')}
            color="#e91e8c"
          />
          <Row
            icon={CreditCard}
            label="Change Subscription Plan"
            sublabel="Update your monthly price"
            onPress={() => navigate('/change-plan')}
          />
          <Row
            icon={BanknoteIcon}
            label="Withdraw Earnings"
            sublabel="Transfer to your bank"
            onPress={() => navigate('/withdraw')}
            last
          />
        </Section>
      )}

      {/* Notifications */}
      <Section title="Preferences">
        <Row
          icon={Bell}
          label="Notifications"
          sublabel="Manage alerts"
          onPress={() => navigate('/notifications')}
        />
        <Row
          icon={Shield}
          label="Privacy"
          sublabel="Control who sees your content"
          onPress={() => {}}
          last
        />
      </Section>

      {/* About */}
      <Section title="About">
        <Row
          icon={Info}
          label="About EliteFans"
          sublabel="Version 1.0.0"
          onPress={() => {}}
          last
        />
      </Section>

      {/* Danger */}
      <Section title="Account Actions">
        <Row
          icon={LogOut}
          label="Log Out"
          onPress={() => setLogoutModal(true)}
          danger
          last
        />
      </Section>

      {/* Creator Settings bottom sheet */}
      {creatorSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
          onClick={() => setCreatorSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl flex flex-col"
            style={{ background: '#111', border: '1px solid #1e1e1e', maxHeight: '85vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Drag handle — fixed, not scrollable */}
            <div className="flex-shrink-0 pt-5 pb-1">
              <div className="w-10 h-1 rounded-full mx-auto" style={{ background: '#333' }} />
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto px-6 pb-10 pt-4" style={{ WebkitOverflowScrolling: 'touch' }}>

            {/* Header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(233,30,140,0.12)' }}>
                <Sparkles size={18} color="#e91e8c" />
              </div>
              <div>
                <p className="text-white font-bold text-base">Creator Settings</p>
                <p className="text-xs" style={{ color: '#555' }}>
                  {profile?.isCreator ? 'Manage your creator account' : 'Start earning from your content'}
                </p>
              </div>
              {profile?.isCreator && (
                <span className="ml-auto text-xs px-2.5 py-1 rounded-full font-bold" style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.25)' }}>
                  Active
                </span>
              )}
            </div>

            {profile?.isCreator ? (
              <>
                {/* Current price display */}
                <div className="rounded-2xl px-4 py-3.5 mb-4 flex items-center justify-between" style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}>
                  <div>
                    <p className="text-xs" style={{ color: '#555' }}>Current subscription price</p>
                    <p className="text-white font-black text-xl mt-0.5">
                      {currentCurrency === 'INR' ? '₹' : '$'}{currentPrice}<span className="text-sm font-normal" style={{ color: '#555' }}>/mo</span>
                    </p>
                  </div>
                  <div className="px-3 py-1.5 rounded-full" style={{ background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.2)' }}>
                    <span className="text-xs font-bold" style={{ color: '#e91e8c' }}>{currentCurrency}</span>
                  </div>
                </div>

                {/* Update price */}
                <p className="text-xs font-semibold mb-2" style={{ color: '#555' }}>UPDATE PRICE</p>
                <div className="flex gap-2 mb-3">
                  <div className="flex rounded-xl overflow-hidden flex-shrink-0" style={{ border: '1px solid #2a2a2a' }}>
                    {['INR', 'USD'].map(c => (
                      <button key={c} onClick={() => setCurrency(c)}
                        className="px-3 py-2.5 text-xs font-bold border-0 cursor-pointer"
                        style={{ background: currency === c ? '#e91e8c' : '#1a1a1a', color: currency === c ? '#fff' : '#666' }}
                      >{c === 'INR' ? '₹ INR' : '$ USD'}</button>
                    ))}
                  </div>
                  <input
                    type="number"
                    placeholder={`Current: ${currentCurrency === 'INR' ? '₹' : '$'}${currentPrice}`}
                    value={subPrice}
                    onChange={e => setSubPrice(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                    style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                  />
                </div>
                <button
                  onClick={handleUpdatePrice}
                  disabled={saving || !subPrice}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm border-0 cursor-pointer mb-2"
                  style={{ background: subPrice && !saving ? '#e91e8c' : '#1a1a1a', color: subPrice && !saving ? '#fff' : '#444' }}
                >
                  {saving ? 'Saving…' : 'Update Price'}
                </button>

                {/* Quick links */}
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button onClick={() => { setCreatorSheet(false); navigate('/dashboard') }}
                    className="py-3 rounded-2xl text-sm font-semibold border-0 cursor-pointer"
                    style={{ background: '#1a1a1a', color: '#ccc', border: '1px solid #2a2a2a' }}>
                    Dashboard
                  </button>
                  <button onClick={() => { setCreatorSheet(false); navigate('/withdraw') }}
                    className="py-3 rounded-2xl text-sm font-semibold border-0 cursor-pointer"
                    style={{ background: '#1a1a1a', color: '#ccc', border: '1px solid #2a2a2a' }}>
                    Withdraw
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Become a creator */}
                <div className="space-y-2 mb-5">
                  {['✅ Accept paid subscriptions from fans', '✅ Upload exclusive & subscriber-only content', '✅ Withdraw earnings to your bank'].map(item => (
                    <p key={item} className="text-sm" style={{ color: '#aaa' }}>{item}</p>
                  ))}
                </div>

                <p className="text-xs font-semibold mb-2" style={{ color: '#555' }}>SET SUBSCRIPTION PRICE</p>
                <div className="flex gap-2 mb-4">
                  <div className="flex rounded-xl overflow-hidden flex-shrink-0" style={{ border: '1px solid #2a2a2a' }}>
                    {['INR', 'USD'].map(c => (
                      <button key={c} onClick={() => setCurrency(c)}
                        className="px-3 py-2.5 text-xs font-bold border-0 cursor-pointer"
                        style={{ background: currency === c ? '#22c55e' : '#1a1a1a', color: currency === c ? '#0d0d0d' : '#666' }}
                      >{c === 'INR' ? '₹ INR' : '$ USD'}</button>
                    ))}
                  </div>
                  <input
                    type="number"
                    placeholder={currency === 'INR' ? 'e.g. 299' : 'e.g. 9.99'}
                    value={subPrice}
                    onChange={e => setSubPrice(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                    style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                  />
                </div>
                <button
                  onClick={handleBecomeCreator}
                  disabled={saving || !subPrice}
                  className="w-full py-4 rounded-2xl font-black text-base border-0 cursor-pointer"
                  style={{ background: subPrice && !saving ? '#22c55e' : '#1a1a1a', color: subPrice && !saving ? '#0d0d0d' : '#444' }}
                >
                  {saving ? 'Setting up…' : '₹  Start Creating'}
                </button>
                <button onClick={() => setCreatorSheet(false)} className="w-full py-3 mt-2 rounded-2xl font-semibold text-sm border-0 cursor-pointer" style={{ background: 'transparent', color: '#555' }}>
                  Maybe later
                </button>
              </>
            )}
            </div>{/* end scrollable body */}
          </div>
        </div>
      )}

      {/* Logout modal */}
      {logoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-6"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
          onClick={() => setLogoutModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl px-6 pt-6 pb-8"
            style={{ background: '#111', border: '1px solid #1e1e1e' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 mx-auto" style={{ background: 'rgba(233,30,140,0.1)' }}>
              <LogOut size={24} color="#e91e8c" />
            </div>
            <h2 className="text-white font-black text-xl text-center mb-2">Log out?</h2>
            <p className="text-sm text-center mb-6" style={{ color: '#666' }}>You'll need to sign in again to access your account.</p>
            <button
              onClick={handleLogout}
              className="w-full py-4 rounded-2xl font-bold text-base border-0 cursor-pointer mb-2"
              style={{ background: '#e91e8c', color: '#fff' }}
            >
              Log Out
            </button>
            <button
              onClick={() => setLogoutModal(false)}
              className="w-full py-3.5 rounded-2xl font-semibold text-sm border-0 cursor-pointer"
              style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
