import { useState, useEffect } from 'react'
import { Lock, Heart, MessageCircle, Share2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFeed } from '../hooks/usePosts'
import { toggleLike, isPostLiked } from '../firebase/firestore'
import { collection, getDocs, query, limit } from 'firebase/firestore'
import { db } from '../firebase/config'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PaymentInvoice from '../components/PaymentInvoice'

const AVATAR_COLORS = ['#1d4ed8', '#7c3aed', '#0e7490', '#be185d', '#065f46', '#b91c1c', '#c2410c']
function avatarColor(str) {
  let h = 0; for (let c of (str || '')) h = c.charCodeAt(0) + ((h << 5) - h)
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}

function useSuggestedCreators() {
  const { user } = useAuth()
  const [creators, setCreators] = useState([])

  useEffect(() => {
    async function fetchCreators() {
      const snap = await getDocs(query(collection(db, 'users'), limit(30)))
      const all = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(u => u.id !== user?.uid && u.username)
        .map(u => ({
          name: u.displayName || u.username,
          handle: '@' + u.username,
          username: u.username,
          img: u.avatar || null,
          color: avatarColor(u.username),
          online: !!u.isOnline,
        }))
      setCreators(all)
    }
    fetchCreators()
  }, [user?.uid])

  return creators
}

function timeAgo(ts) {
  if (!ts) return ''
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  const diff = (Date.now() - date.getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function CreatorCard({ creator, followed, onFollow, onNavigate }) {
  return (
    <div
      className="flex items-center gap-3 py-3 px-1 cursor-pointer"
      style={{ borderBottom: '1px solid #1e1e1e' }}
      onClick={onNavigate}
    >
      <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center" style={{ background: creator.color }}>
        {creator.img
          ? <img src={creator.img} alt={creator.name} className="w-full h-full object-cover" />
          : <span className="text-white font-bold text-lg">{(creator.name || '?')[0].toUpperCase()}</span>
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm truncate">{creator.name}</p>
        <p className="text-sm truncate" style={{ color: '#666' }}>{creator.handle}</p>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onFollow(e) }}
        className="text-sm font-semibold px-4 py-1.5 rounded-full border-0 cursor-pointer transition-all"
        style={{ background: followed ? '#1e1e1e' : '#fff', color: followed ? '#888' : '#0d0d0d' }}
      >
        {followed ? 'Following' : 'Follow'}
      </button>
    </div>
  )
}

function PostCard({ post }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likes || 0)
  const [showInvoice, setShowInvoice] = useState(false)
  const navigate = useNavigate()

  async function handleLike() {
    if (!user) return
    const nowLiked = await toggleLike(post.id, user.uid)
    setLiked(nowLiked)
    setLikeCount(c => nowLiked ? c + 1 : c - 1)
  }

  const hasMedia = post.mediaUrls?.length > 0
  const isVideo = post.mediaTypes?.[0] === 'video'

  return (
    <div className="mb-3 overflow-hidden" style={{ background: '#111', borderRadius: 16, border: '1px solid #1e1e1e' }}>
      <div className="flex items-center gap-3 p-4">
        <div
          className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 cursor-pointer"
          onClick={() => post.authorHandle && navigate(`/${post.authorHandle.replace('@', '')}`)}
        >
          {post.authorAvatar
            ? <img src={post.authorAvatar} alt={post.authorName} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center font-bold text-white text-sm" style={{ background: '#2a2a2a' }}>{post.authorName?.[0] || '?'}</div>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white">{post.authorName || 'Unknown'}</p>
          <p className="text-xs" style={{ color: '#555' }}>{post.authorHandle || ''}</p>
        </div>
        <span className="text-xs" style={{ color: '#444' }}>{timeAgo(post.createdAt)}</span>
      </div>

      {post.text && (
        <div className="px-4 pb-3">
          <p className="text-sm whitespace-pre-line" style={{ color: '#ccc', lineHeight: 1.6 }}>{post.text}</p>
        </div>
      )}

      {post.isExclusive ? (
        <div className="relative h-56 flex flex-col items-center justify-center gap-3" style={{ background: 'linear-gradient(to bottom, #1a1a1a, #0a0a0a)' }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: '#1e1e1e', border: '1px solid #2a2a2a' }}>
            <Lock size={26} color="#555" strokeWidth={1.5} />
          </div>
          {hasMedia && (
            <div className="absolute inset-0 overflow-hidden">
              {isVideo
                ? <video src={post.mediaUrls[0]} className="w-full h-full object-cover" style={{ filter: 'blur(20px) brightness(0.3)' }} />
                : <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(20px) brightness(0.3)' }} />
              }
            </div>
          )}
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
              <Lock size={26} color="#888" strokeWidth={1.5} />
            </div>
            <button
              onClick={() => setShowInvoice(true)}
              className="px-8 py-2.5 rounded-full text-white text-sm font-semibold cursor-pointer border-0"
              style={{ background: '#e91e8c' }}
            >
              {post.exclusivePrice ? `Unlock for ₹${post.exclusivePrice}` : 'Subscribe to unlock'}
            </button>
          </div>
        </div>
      ) : hasMedia ? (
        isVideo
          ? <video src={post.mediaUrls[0]} className="w-full" controls style={{ maxHeight: 360 }} />
          : <img src={post.mediaUrls[0]} alt="post" className="w-full object-cover" style={{ maxHeight: 360 }} />
      ) : null}

      <div className="flex items-center gap-1 px-4 py-3" style={{ borderTop: '1px solid #1a1a1a' }}>
        <button
          onClick={handleLike}
          className="flex items-center gap-1.5 text-sm bg-transparent border-0 cursor-pointer px-3 py-1.5 rounded-full transition-all"
          style={{ color: liked ? '#e91e8c' : '#555', background: liked ? 'rgba(233,30,140,0.1)' : 'transparent' }}
        >
          <Heart size={16} fill={liked ? '#e91e8c' : 'none'} />
          <span>{likeCount}</span>
        </button>
        <button className="flex items-center gap-1.5 text-sm bg-transparent border-0 cursor-pointer px-3 py-1.5 rounded-full" style={{ color: '#555' }}>
          <MessageCircle size={16} />
          <span>{post.comments || 0}</span>
        </button>
        <button className="flex items-center gap-1.5 text-sm ml-auto bg-transparent border-0 cursor-pointer px-3 py-1.5 rounded-full" style={{ color: '#555' }}>
          <Share2 size={16} />
        </button>
      </div>

      {showInvoice && (
        <PaymentInvoice
          basePrice={post.exclusivePrice || 0}
          title={post.text ? post.text.slice(0, 40) + (post.text.length > 40 ? '…' : '') : 'Exclusive Content'}
          subtitle={`By ${post.authorName || 'Creator'}`}
          thumb={post.mediaUrls?.[0] || null}
          paying={false}
          onPay={() => setShowInvoice(false)}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </div>
  )
}

export default function Timeline() {
  const navigate = useNavigate()
  const { posts, loading } = useFeed()
  const suggested = useSuggestedCreators()
  const [followed, setFollowed] = useState({})
  const [page, setPage] = useState(0)
  const [showSuggested, setShowSuggested] = useState(true)
  const totalPages = Math.ceil(suggested.length / 3)

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <Header
        showLogo
        rightContent={
          <button className="text-xs font-bold px-4 py-1.5 rounded-full border-0 cursor-pointer" style={{ background: '#22c55e', color: '#0d0d0d' }}>
            Refer &amp; Earn
          </button>
        }
      />

      <div className="pt-16 pb-20 max-w-md mx-auto">
        {/* Suggested Creators */}
        {showSuggested && (
        <div className="px-4 pt-5 pb-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-lg">Suggested Creators</p>
            <button
              onClick={() => setShowSuggested(false)}
              className="w-7 h-7 rounded-full flex items-center justify-center border-0 cursor-pointer"
              style={{ background: '#1a1a1a' }}
            >
              <X size={14} color="#666" />
            </button>
          </div>
          {suggested.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{ color: '#444' }}>No creators found</p>
          ) : (
            suggested.slice(page * 3, page * 3 + 3).map(c => (
              <CreatorCard
                key={c.handle}
                creator={c}
                followed={!!followed[c.handle]}
                onFollow={e => { e.stopPropagation(); setFollowed(p => ({ ...p, [c.handle]: !p[c.handle] })) }}
                onNavigate={() => navigate(`/${c.username}`)}
              />
            ))
          )}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-3 px-2">
              <button className="bg-transparent border-0 cursor-pointer" style={{ color: '#444' }} onClick={() => setPage(Math.max(0, page - 1))}>
                <ChevronLeft size={20} />
              </button>
              <div className="flex gap-1.5">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <div key={i} className="rounded-full transition-all" style={{ width: i === page ? 20 : 8, height: 8, background: i === page ? '#fff' : '#333' }} />
                ))}
              </div>
              <button className="bg-transparent border-0 cursor-pointer" style={{ color: '#aaa' }} onClick={() => setPage(Math.min(totalPages - 1, page + 1))}>
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
        )}

        {showSuggested && <div className="h-2 mt-3" style={{ background: '#080808' }} />}

        {/* Posts */}
        <div className="px-4 pt-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center py-16">
              <p className="text-white font-bold text-lg">No posts yet</p>
              <p className="text-sm mt-2" style={{ color: '#444' }}>Follow creators to see their posts here</p>
            </div>
          ) : (
            posts.map(p => <PostCard key={p.id} post={p} />)
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
