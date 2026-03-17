import { useState } from 'react'
import { Grid, Star, FileText, Camera, LogOut, Copy, Check, AlertCircle, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUserPosts } from '../hooks/usePosts'
import { updateUserProfile } from '../firebase/firestore'
import { logout } from '../firebase/auth'
import BottomNav from '../components/BottomNav'
import { Lock } from 'lucide-react'

function resizeImage(file, maxW, maxH, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxW || height > maxH) {
        const ratio = Math.min(maxW / width, maxH / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = reject
    img.src = url
  })
}

const tabs = [
  { key: 'Media', icon: Grid },
  { key: 'Exclusive', icon: Star },
  { key: 'Posts', icon: FileText },
]

function Toast({ msg, type = 'success' }) {
  return (
    <div
      className="fixed top-20 left-1/2 z-[100] px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 shadow-lg"
      style={{
        transform: 'translateX(-50%)',
        background: type === 'error' ? 'rgba(239,68,68,0.95)' : 'rgba(34,197,94,0.95)',
        color: '#fff',
        maxWidth: 320,
      }}
    >
      {type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
      {msg}
    </div>
  )
}

export default function Profile() {
  const navigate = useNavigate()
  const { user, profile, refreshProfile } = useAuth()
  const { posts, loading: postsLoading } = useUserPosts(user?.uid)

  const [activeTab, setActiveTab] = useState('Posts')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ displayName: '', bio: '', location: '' })
  const [saving, setSaving] = useState(false)

  const [avatarLoading, setAvatarLoading] = useState(false)
  const [coverLoading, setCoverLoading] = useState(false)

  const [creatorModal, setCreatorModal] = useState(false)
  const [logoutModal, setLogoutModal] = useState(false)
  const [becomingCreator, setBecomingCreator] = useState(false)
  const [subPrice, setSubPrice] = useState('')
  const [currency, setCurrency] = useState('INR')

  const [toast, setToast] = useState(null)

  const displayName = profile?.displayName || user?.displayName || 'Creator'
  const handle = '@' + (profile?.username || user?.email?.split('@')[0] || 'user')
  const username = profile?.username || user?.email?.split('@')[0] || ''
  const avatar = profile?.avatar || user?.photoURL || null
  const cover = profile?.coverPhoto || null
  const bio = profile?.bio || ''
  const location = profile?.location || ''
  const followers = profile?.followers || 0
  const following = profile?.following || 0

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  function startEdit() {
    setEditForm({ displayName, bio, location })
    setEditing(true)
  }

  async function saveEdit() {
    if (!user) return
    setSaving(true)
    try {
      await updateUserProfile(user.uid, {
        displayName: editForm.displayName,
        bio: editForm.bio,
        location: editForm.location,
      })
      await refreshProfile()
      setEditing(false)
      showToast('Profile updated')
    } catch (err) {
      showToast('Failed to save: ' + err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatar(e) {
    const file = e.target.files[0]
    if (!file || !user) return
    setAvatarLoading(true)
    try {
      const dataUrl = await resizeImage(file, 300, 300, 0.85)
      await updateUserProfile(user.uid, { avatar: dataUrl })
      await refreshProfile()
      showToast('Profile photo updated')
    } catch (err) {
      console.error('Avatar upload error:', err)
      showToast('Failed: ' + err.message, 'error')
    } finally {
      setAvatarLoading(false)
      e.target.value = ''
    }
  }

  async function handleCover(e) {
    const file = e.target.files[0]
    if (!file || !user) return
    setCoverLoading(true)
    try {
      const dataUrl = await resizeImage(file, 900, 400, 0.85)
      await updateUserProfile(user.uid, { coverPhoto: dataUrl })
      await refreshProfile()
      showToast('Cover photo updated')
    } catch (err) {
      console.error('Cover upload error:', err)
      showToast('Failed: ' + err.message, 'error')
    } finally {
      setCoverLoading(false)
      e.target.value = ''
    }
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
    setBecomingCreator(true)
    try {
      await updateUserProfile(user.uid, {
        isCreator: true,
        subscriptionPrice: parseFloat(subPrice),
        currency,
      })
      await refreshProfile()
      setCreatorModal(false)
      showToast('You are now a creator! 🎉')
    } catch (err) {
      showToast('Failed: ' + err.message, 'error')
    } finally {
      setBecomingCreator(false)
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
    } finally {
      setSaving(false)
    }
  }

  async function handleShareProfile() {
    const url = `${window.location.origin}/${username}`
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName + ' on EliteFans', url })
      } else {
        await navigator.clipboard.writeText(url)
        showToast('Profile link copied!')
      }
    } catch {
      showToast('Profile link copied!')
    }
  }

  const mediaPosts = posts.filter(p => p.mediaUrls?.length > 0)
  const exclusivePosts = posts.filter(p => p.isExclusive)
  const tabPosts = activeTab === 'Media' ? mediaPosts : activeTab === 'Exclusive' ? exclusivePosts : posts
  const tabCounts = { Media: mediaPosts.length, Exclusive: exclusivePosts.length, Posts: posts.length }

  const currentPrice = profile?.subscriptionPrice
  const currentCurrency = profile?.currency || 'INR'
  const priceDisplay = currentPrice
    ? `${currentCurrency === 'INR' ? '₹' : '$'}${currentPrice}/mo`
    : null

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {/* Cover */}
      <div className="relative h-44">
        {coverLoading ? (
          <div className="w-full h-full flex items-center justify-center" style={{ background: '#1a1a1a' }}>
            <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
          </div>
        ) : cover ? (
          <img src={cover} alt="cover" className="w-full h-full object-cover" style={{ filter: 'brightness(0.6)' }} />
        ) : (
          <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, #1a0010, #0a0a1a)' }} />
        )}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, #0d0d0d)' }} />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-4">
          <div className="flex items-center">
            <span className="font-bold text-base px-2 py-0.5 rounded-sm" style={{ background: '#fff', color: '#0d0d0d' }}>Elite</span>
            <span className="font-bold text-base ml-1" style={{ color: '#e91e8c' }}>Fans</span>
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="cover-upload"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: 'rgba(0,0,0,0.5)' }}
            >
              <Camera size={15} color="#fff" />
            </label>
            <button onClick={() => navigate('/settings')} className="w-8 h-8 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <Settings size={15} color="#fff" />
            </button>
            <button onClick={() => setLogoutModal(true)} className="w-8 h-8 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <LogOut size={15} color="#fff" />
            </button>
          </div>
        </div>
        <input id="cover-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCover} />
      </div>

      {/* Avatar + info */}
      <div className="px-4 -mt-12 relative z-10 max-w-md mx-auto">
        <div className="flex items-end gap-3">
          <div className="relative flex-shrink-0">
            {avatarLoading ? (
              <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: '#1a1a1a', border: '3px solid #0d0d0d' }}>
                <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
              </div>
            ) : avatar ? (
              <img src={avatar} alt="avatar" className="w-20 h-20 rounded-full object-cover" style={{ border: '3px solid #0d0d0d' }} />
            ) : (
              <div className="w-20 h-20 rounded-full flex items-center justify-center font-bold text-2xl text-white" style={{ background: '#1a1a1a', border: '3px solid #0d0d0d' }}>
                {displayName[0]?.toUpperCase()}
              </div>
            )}
            <label
              htmlFor="avatar-upload"
              className="absolute bottom-0 right-0 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: '#e91e8c' }}
            >
              <Camera size={11} color="#fff" />
            </label>
            <input id="avatar-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatar} />
          </div>
          <div className="mb-2 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-white font-bold text-lg leading-tight">{displayName}</p>
              {profile?.isCreator && (
                <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: 'rgba(34,197,94,0.2)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
                  Creator
                </span>
              )}
            </div>
            <p className="text-xs mt-0.5" style={{ color: '#555' }}>{handle}</p>
            {priceDisplay && (
              <p className="text-xs mt-0.5 font-semibold" style={{ color: '#e91e8c' }}>{priceDisplay}</p>
            )}
          </div>
        </div>

        {editing ? (
          <div className="mt-3 space-y-2">
            {[
              { key: 'displayName', placeholder: 'Display name' },
              { key: 'location', placeholder: 'Location' },
            ].map(({ key, placeholder }) => (
              <input key={key} value={editForm[key]} onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }} />
            ))}
            <textarea value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} placeholder="Write your bio..." rows={3}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none resize-none"
              style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }} />
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-0 cursor-pointer" style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}>Cancel</button>
              <button onClick={saveEdit} disabled={saving} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-0 cursor-pointer" style={{ background: '#e91e8c', color: '#fff' }}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        ) : (
          <>
            {bio && <p className="text-sm mt-3 leading-relaxed" style={{ color: '#888' }}>{bio}</p>}
            {location && <p className="text-xs mt-1" style={{ color: '#555' }}>📍 {location}</p>}

            {/* Profile URL chip */}
            {username && (
              <button
                onClick={handleShareProfile}
                className="flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-lg border-0 cursor-pointer"
                style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
              >
                <span className="text-xs font-mono" style={{ color: '#555' }}>elitefans.com/{username}</span>
                <Copy size={11} color="#444" />
              </button>
            )}

            {/* Stats */}
            <div className="flex gap-6 mt-4">
              {[['Posts', posts.length], ['Fans', followers], ['Following', following]].map(([l, n]) => (
                <div key={l} className="flex flex-col items-center">
                  <span className="text-white font-bold text-base">{n}</span>
                  <span className="text-xs mt-0.5" style={{ color: '#555' }}>{l}</span>
                </div>
              ))}
            </div>

            {/* Update subscription price (for creators) */}
            {profile?.isCreator && (
              <div className="mt-4 rounded-2xl p-4" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
                <p className="text-white font-semibold text-sm mb-2">Subscription Price</p>
                <div className="flex gap-2">
                  <div className="flex rounded-xl overflow-hidden flex-shrink-0" style={{ border: '1px solid #2a2a2a' }}>
                    {['INR', 'USD'].map(c => (
                      <button key={c} onClick={() => setCurrency(c)}
                        className="px-3 py-2 text-xs font-bold border-0 cursor-pointer"
                        style={{ background: currency === c ? '#e91e8c' : '#1a1a1a', color: currency === c ? '#fff' : '#666' }}
                      >{c === 'INR' ? '₹' : '$'}</button>
                    ))}
                  </div>
                  <input
                    type="number"
                    placeholder={`Current: ${currentCurrency === 'INR' ? '₹' : '$'}${currentPrice || '—'}`}
                    value={subPrice}
                    onChange={e => setSubPrice(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                  />
                  <button
                    onClick={handleUpdatePrice}
                    disabled={saving || !subPrice}
                    className="px-4 py-2 rounded-xl text-xs font-bold border-0 cursor-pointer flex-shrink-0"
                    style={{ background: subPrice ? '#22c55e' : '#1a1a1a', color: subPrice ? '#0d0d0d' : '#444' }}
                  >
                    {saving ? '…' : 'Update'}
                  </button>
                </div>
              </div>
            )}

            {/* Become Creator banner */}
            {!profile?.isCreator && (
              <button
                onClick={() => setCreatorModal(true)}
                className="w-full mt-4 py-3 rounded-2xl font-bold text-sm border-0 cursor-pointer flex items-center justify-center gap-2"
                style={{ background: '#22c55e', color: '#0d0d0d' }}
              >
                <span>₹</span><span>Become a Creator</span>
              </button>
            )}

            {/* Share + Dashboard */}
            <div className="flex gap-3 mt-3">
              <button onClick={handleShareProfile} className="flex-1 py-2.5 rounded-full text-sm font-semibold border-0 cursor-pointer flex items-center justify-center gap-1.5" style={{ background: '#1a1a1a', color: '#ccc', border: '1px solid #2a2a2a' }}>
                <Copy size={14} /> Share Profile
              </button>
              <button onClick={startEdit} className="flex-1 py-2.5 rounded-full text-sm font-semibold border-0 cursor-pointer" style={{ background: '#1a1a1a', color: '#ccc', border: '1px solid #2a2a2a' }}>
                Edit Profile
              </button>
              <button onClick={() => navigate('/dashboard')} className="flex-1 py-2.5 rounded-full text-sm font-semibold border-0 cursor-pointer" style={{ background: '#e91e8c', color: '#fff' }}>
                Dashboard
              </button>
            </div>
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="flex mt-5 max-w-md mx-auto" style={{ borderBottom: '1px solid #1e1e1e' }}>
        {tabs.map(({ key, icon: Icon }) => {
          const active = activeTab === key
          return (
            <button key={key} onClick={() => setActiveTab(key)}
              className="flex-1 flex flex-col items-center py-3 gap-1 border-0 cursor-pointer bg-transparent"
              style={{ borderBottom: active ? '2px solid #e91e8c' : '2px solid transparent' }}
            >
              <Icon size={18} color={active ? '#e91e8c' : '#444'} />
              <span className="text-xs font-medium" style={{ color: active ? '#e91e8c' : '#444' }}>
                {key} ({tabCounts[key]})
              </span>
            </button>
          )
        })}
      </div>

      {/* Grid */}
      <div className="pb-24 max-w-md mx-auto">
        {postsLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
          </div>
        ) : tabPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-0.5 mt-0.5">
            {tabPosts.map(post => (
              <div key={post.id} className="relative aspect-square overflow-hidden bg-gray-900">
                {post.mediaUrls?.[0] ? (
                  <img src={post.mediaUrls[0]} alt="post" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-2">
                    <p className="text-xs text-center line-clamp-3" style={{ color: '#555' }}>{post.text}</p>
                  </div>
                )}
                {post.isExclusive && (
                  <div className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(233,30,140,0.85)' }}>
                    <Lock size={10} color="#fff" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-16">
            <p className="text-sm" style={{ color: '#444' }}>No {activeTab.toLowerCase()} yet</p>
            {activeTab === 'Posts' && (
              <button onClick={() => navigate('/upload')} className="mt-3 px-6 py-2 rounded-full text-sm font-semibold border-0 cursor-pointer" style={{ background: '#e91e8c', color: '#fff' }}>
                Create your first post
              </button>
            )}
          </div>
        )}
      </div>

      {/* Become a Creator modal */}
      {creatorModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }} onClick={() => setCreatorModal(false)}>
          <div className="w-full max-w-md rounded-t-3xl px-6 pt-6 pb-10" style={{ background: '#111', border: '1px solid #1e1e1e' }} onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 rounded-full mx-auto mb-6" style={{ background: '#333' }} />
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 mx-auto" style={{ background: 'rgba(34,197,94,0.15)' }}>₹</div>
            <h2 className="text-white font-black text-2xl text-center mb-2">Become a Creator</h2>
            <p className="text-sm text-center leading-relaxed mb-5" style={{ color: '#666' }}>
              Start earning by sharing exclusive content with your fans.
            </p>

            {/* Subscription price input */}
            <div className="mb-4 rounded-2xl p-4" style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}>
              <p className="text-white font-semibold text-sm mb-3">Set Your Subscription Price</p>
              <div className="flex gap-2">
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
              <p className="text-xs mt-2" style={{ color: '#444' }}>You can change this anytime from your profile</p>
            </div>

            <div className="space-y-2 mb-5">
              {['✅ Accept paid subscriptions from fans', '✅ Upload subscriber & exclusive content', '✅ Withdraw earnings to your bank'].map(item => (
                <p key={item} className="text-sm" style={{ color: '#aaa' }}>{item}</p>
              ))}
            </div>

            <button
              onClick={handleBecomeCreator}
              disabled={becomingCreator || !subPrice}
              className="w-full py-4 rounded-2xl font-black text-base border-0 cursor-pointer"
              style={{ background: becomingCreator || !subPrice ? '#1a1a1a' : '#22c55e', color: becomingCreator || !subPrice ? '#444' : '#0d0d0d' }}
            >
              {becomingCreator ? 'Setting up…' : '₹  Start Creating'}
            </button>
            <button onClick={() => setCreatorModal(false)} className="w-full py-3 mt-2 rounded-2xl font-semibold text-sm border-0 cursor-pointer" style={{ background: 'transparent', color: '#555' }}>
              Maybe later
            </button>
          </div>
        </div>
      )}

      {/* Logout confirmation modal */}
      {logoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }} onClick={() => setLogoutModal(false)}>
          <div className="w-full max-w-md rounded-3xl px-6 pt-6 pb-8" style={{ background: '#111', border: '1px solid #1e1e1e' }} onClick={e => e.stopPropagation()}>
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
