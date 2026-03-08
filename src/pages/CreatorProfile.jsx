import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, MoreVertical, MessageCircle, Share2,
  Camera, Video, Heart, MapPin, Lock, ChevronDown,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getUserByUsername, isSubscribed, subscribe, unsubscribe, listenToUserPosts, getOrCreateChat } from '../firebase/firestore'
import BottomNav from '../components/BottomNav'

const TABS = ['Posts', 'Media', 'Store']

export default function CreatorProfile() {
  const navigate = useNavigate()
  const { username } = useParams()
  const { user } = useAuth()

  const [creator, setCreator] = useState(null)
  const [posts, setPosts] = useState([])
  const [subscribed, setSubscribed] = useState(false)
  const [subLoading, setSubLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('Posts')
  const [subFilter, setSubFilter] = useState('All')
  const [bioExpanded, setBioExpanded] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Fetch creator from Firestore by username
  useEffect(() => {
    if (!username) return
    setPageLoading(true)
    getUserByUsername(username).then(data => {
      if (!data) { setNotFound(true); setPageLoading(false); return }
      setCreator(data)
      setPageLoading(false)
    })
  }, [username])

  // Check subscription status
  useEffect(() => {
    if (!user || !creator) return
    isSubscribed(user.uid, creator.uid || creator.id).then(setSubscribed)
  }, [user, creator])

  // Listen to this creator's posts
  useEffect(() => {
    if (!creator) return
    const uid = creator.uid || creator.id
    const unsub = listenToUserPosts(uid, setPosts)
    return unsub
  }, [creator])

  async function handleSubscribeToggle() {
    if (!user || !creator) return
    const creatorId = creator.uid || creator.id
    setSubLoading(true)
    try {
      if (subscribed) {
        await unsubscribe(user.uid, creatorId)
        setSubscribed(false)
      } else {
        await subscribe(user.uid, creatorId, creator.subscriptionPrice || 9.99, creator.currency || 'USD')
        setSubscribed(true)
      }
    } finally {
      setSubLoading(false)
    }
  }

  async function handleMessage() {
    if (!user || !creator) return
    const creatorId = creator.uid || creator.id
    const chatId = await getOrCreateChat(user.uid, creatorId)
    navigate(`/chat/${chatId}`)
  }

  async function handleShare() {
    const url = `${window.location.origin}/${username}`
    if (navigator.share) {
      await navigator.share({ title: creator?.displayName, url })
    } else {
      await navigator.clipboard.writeText(url)
      alert('Profile link copied!')
    }
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0d0d0d' }}>
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: '#0d0d0d' }}>
        <p className="text-white font-bold text-2xl mb-2">User not found</p>
        <p className="text-sm mb-6" style={{ color: '#555' }}>@{username} doesn't exist on EliteFans</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 rounded-2xl font-bold text-sm border-0 cursor-pointer" style={{ background: '#e91e8c', color: '#fff' }}>
          Go Home
        </button>
      </div>
    )
  }

  const mediaPosts = posts.filter(p => p.mediaUrls?.length > 0)
  const exclusivePosts = posts.filter(p => p.isExclusive)
  const payToViewCount = posts.filter(p => p.isExclusive).length

  const tabPostMap = {
    Posts: subFilter === 'Pay to view' ? exclusivePosts : posts,
    Media: mediaPosts,
    Store: [],
  }
  const tabCounts = { Posts: posts.length, Media: mediaPosts.length, Store: 0 }
  const displayPosts = tabPostMap[activeTab] || []

  const cover = creator.coverPhoto || null
  const avatar = creator.avatar || null
  const displayName = creator.displayName || 'Creator'
  const handle = '@' + creator.username
  const bio = creator.bio || ''
  const location = creator.location || ''
  const price = creator.subscriptionPrice
    ? (creator.currency === 'INR' ? `₹${creator.subscriptionPrice}` : `$${creator.subscriptionPrice}`)
    : '$9.99'
  const isOnline = creator.isOnline || false

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      {/* Cover */}
      <div className="relative" style={{ height: 260 }}>
        {cover
          ? <img src={cover} alt="cover" className="w-full h-full object-cover object-top" />
          : <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, #1a0020, #0a0a1a)' }} />
        }
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, #0d0d0d 100%)' }} />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-4">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: 'rgba(0,0,0,0.5)' }}>
            <ArrowLeft size={20} color="#fff" />
          </button>
          <button className="w-9 h-9 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: 'rgba(0,0,0,0.5)' }}>
            <MoreVertical size={20} color="#fff" />
          </button>
        </div>

        {/* Avatar */}
        <div
          className="absolute rounded-full flex items-center justify-center overflow-hidden font-bold text-white text-2xl"
          style={{ width: 76, height: 76, bottom: -12, left: 16, background: '#1a1a1a', border: '3px solid #0d0d0d' }}
        >
          {avatar
            ? <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
            : displayName[0]?.toUpperCase()
          }
        </div>
      </div>

      {/* Action row */}
      <div className="flex items-center justify-end gap-2 px-4 pt-2 pb-2">
        <button onClick={handleMessage} className="w-9 h-9 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: '#1a1a1a' }}>
          <MessageCircle size={18} color="#ccc" />
        </button>
        <button
          onClick={handleSubscribeToggle}
          disabled={subLoading}
          className="px-5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer transition-all"
          style={subscribed
            ? { background: 'transparent', color: '#888', borderColor: '#333' }
            : { background: 'transparent', color: '#fff', borderColor: '#fff' }
          }
        >
          {subLoading ? '…' : subscribed ? 'Subscribed' : 'Follow'}
        </button>
        <button onClick={handleShare} className="w-9 h-9 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: '#1a1a1a' }}>
          <Share2 size={18} color="#ccc" />
        </button>
      </div>

      <div className="px-4 max-w-md mx-auto">
        {/* Name + online */}
        <div className="flex items-center gap-2 mt-1">
          <h1 className="text-white font-bold text-xl leading-tight">{displayName}</h1>
          {isOnline && (
            <>
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#22c55e' }} />
              <span className="text-xs font-bold" style={{ color: '#22c55e' }}>ONLINE</span>
            </>
          )}
        </div>

        {/* Handle + profile URL */}
        <div className="flex items-center gap-3 mt-1 flex-wrap">
          <span className="text-sm" style={{ color: '#666' }}>{handle}</span>
          {location && (
            <div className="flex items-center gap-1">
              <MapPin size={12} color="#555" />
              <span className="text-sm" style={{ color: '#555' }}>{location}</span>
            </div>
          )}
        </div>

        {/* Profile URL chip */}
        <div className="mt-1">
          <span
            className="text-xs px-2 py-0.5 rounded-md font-mono"
            style={{ background: '#1a1a1a', color: '#555', border: '1px solid #2a2a2a' }}
          >
            elitefans.com/{creator.username}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-5 mt-3">
          <div className="flex items-center gap-1.5">
            <Camera size={14} color="#888" />
            <span className="text-sm font-semibold text-white">{mediaPosts.length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Video size={14} color="#888" />
            <span className="text-sm font-semibold text-white">{posts.filter(p => p.mediaTypes?.[0] === 'video').length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Heart size={14} color="#888" />
            <span className="text-sm font-semibold text-white">{creator.followers || 0}</span>
          </div>
        </div>

        {/* Bio */}
        {bio && (
          <div className="mt-3">
            <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: '#ccc' }}>
              {bioExpanded ? bio : bio.split('\n').slice(0, 2).join('\n')}
            </p>
            {bio.split('\n').length > 2 && (
              <button onClick={() => setBioExpanded(!bioExpanded)} className="text-sm font-semibold mt-1 bg-transparent border-0 cursor-pointer p-0" style={{ color: '#888' }}>
                {bioExpanded ? 'show less' : 'show more'}
              </button>
            )}
          </div>
        )}

        {/* Subscribe CTA */}
        <button
          onClick={handleSubscribeToggle}
          disabled={subLoading}
          className="w-full mt-4 py-4 rounded-2xl flex items-center justify-between px-6 font-bold text-base border-0 cursor-pointer transition-opacity"
          style={{ background: subscribed ? '#1a1a1a' : '#22c55e', color: subscribed ? '#888' : '#0d0d0d', opacity: subLoading ? 0.7 : 1 }}
        >
          <span>{subscribed ? '✓ Subscribed' : 'Join now'}</span>
          {!subscribed && <span>{price}/month</span>}
        </button>

        {/* Tabs */}
        <div className="flex mt-5" style={{ borderBottom: '1px solid #1e1e1e' }}>
          {TABS.map(tab => {
            const active = activeTab === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-1 py-3 text-sm font-semibold border-0 cursor-pointer bg-transparent transition-colors"
                style={{ color: active ? '#fff' : '#555', borderBottom: active ? '2px solid #22c55e' : '2px solid transparent' }}
              >
                {tab} {tabCounts[tab] > 0 ? `(${tabCounts[tab]})` : ''}
              </button>
            )
          })}
        </div>

        {/* Sub-filter pills */}
        {activeTab === 'Posts' && (
          <div className="flex gap-2 mt-3 mb-3">
            {['All', 'Pay to view'].map(f => (
              <button
                key={f}
                onClick={() => setSubFilter(f)}
                className="px-4 py-1.5 rounded-full text-sm font-semibold border-0 cursor-pointer"
                style={subFilter === f
                  ? { background: '#22c55e', color: '#0d0d0d' }
                  : { background: '#1a1a1a', color: '#666', border: '1px solid #2a2a2a' }
                }
              >
                {f} {f === 'All' ? posts.length : payToViewCount}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Posts grid */}
      <div className="grid grid-cols-3 gap-0.5 mt-1 pb-24">
        {displayPosts.length === 0 ? (
          <div className="col-span-3 flex justify-center py-12">
            <p className="text-sm" style={{ color: '#444' }}>No {activeTab.toLowerCase()} yet</p>
          </div>
        ) : displayPosts.map(post => (
          <div key={post.id} className="relative aspect-square overflow-hidden bg-gray-900">
            {post.mediaUrls?.[0] ? (
              <img src={post.mediaUrls[0]} alt="post" className="w-full h-full object-cover"
                style={post.isExclusive ? { filter: 'blur(8px) brightness(0.5)', transform: 'scale(1.1)' } : {}}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-2">
                <p className="text-xs text-center" style={{ color: '#555' }}>{post.text?.slice(0, 40)}</p>
              </div>
            )}
            {post.isExclusive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1" style={{ background: 'rgba(0,0,0,0.4)' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
                  <Lock size={15} color="#fff" strokeWidth={2} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <BottomNav />
    </div>
  )
}
