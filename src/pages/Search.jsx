import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, X, TrendingUp } from 'lucide-react'
import { collection, getDocs, query, limit } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import BottomNav from '../components/BottomNav'

const AVATAR_COLORS = ['#1d4ed8', '#7c3aed', '#0e7490', '#be185d', '#065f46', '#b91c1c', '#c2410c']
function avatarColor(str) {
  let h = 0; for (let c of (str || '')) h = c.charCodeAt(0) + ((h << 5) - h)
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}

function Avatar({ src, name, size = 44 }) {
  if (src) return <img src={src} alt={name} className="rounded-full object-cover" style={{ width: size, height: size }} />
  return (
    <div className="rounded-full flex items-center justify-center font-bold text-white flex-shrink-0"
      style={{ width: size, height: size, background: avatarColor(name), fontSize: size * 0.35 }}>
      {(name || '?')[0].toUpperCase()}
    </div>
  )
}

function CreatorRow({ creator, onRemove, onClick }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
      style={{ borderBottom: '1px solid #111' }}
      onClick={onClick}
      onMouseEnter={e => e.currentTarget.style.background = '#111'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div className="relative flex-shrink-0">
        <Avatar src={creator.avatar} name={creator.name} size={44} />
        {creator.online && (
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full" style={{ background: '#22c55e', border: '2px solid #0d0d0d' }} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm">{creator.name}</p>
        <p className="text-xs" style={{ color: '#555' }}>{creator.handle}</p>
      </div>
      {onRemove && (
        <button
          onClick={e => { e.stopPropagation(); onRemove() }}
          className="w-7 h-7 flex items-center justify-center bg-transparent border-0 cursor-pointer rounded-full flex-shrink-0"
          style={{ color: '#555' }}
          onMouseEnter={e => e.currentTarget.style.color = '#aaa'}
          onMouseLeave={e => e.currentTarget.style.color = '#555'}
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}

function SearchResultCard({ creator, onClick }) {
  return (
    <div
      className="rounded-2xl overflow-hidden cursor-pointer mb-3"
      style={{ background: '#111', border: '1px solid #1e1e1e' }}
      onClick={onClick}
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="relative flex-shrink-0">
          <Avatar src={creator.avatar} name={creator.name} size={44} />
          {creator.online && (
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full" style={{ background: '#22c55e', border: '2px solid #111' }} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-white font-bold text-sm">{creator.name}</p>
            {creator.online && <span className="text-xs font-bold" style={{ color: '#22c55e' }}>● ONLINE</span>}
          </div>
          <p className="text-xs" style={{ color: '#555' }}>
            {creator.handle}
            {creator.subscribers ? ` · ${creator.subscribers} fans` : ''}
          </p>
        </div>
        {creator.price && (
          <span className="text-xs font-bold px-3 py-1 rounded-full flex-shrink-0" style={{ background: '#1a1a1a', color: '#22c55e', border: '1px solid #22c55e33' }}>
            ₹{creator.price}/mo
          </span>
        )}
      </div>
    </div>
  )
}

function DiscoverTab({ creators, navigate }) {
  return (
    <div className="px-4 pt-4">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={16} color="#e91e8c" />
        <p className="text-white font-bold text-base">All Creators</p>
      </div>
      {creators.length === 0 ? (
        <div className="flex flex-col items-center py-16">
          <TrendingUp size={40} color="#222" strokeWidth={1.5} />
          <p className="text-white font-bold text-lg mt-4">No creators yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {creators.map(creator => (
            <div
              key={creator.username}
              className="rounded-2xl overflow-hidden cursor-pointer"
              style={{ background: '#111', border: '1px solid #1e1e1e' }}
              onClick={() => navigate(`/${creator.username}`)}
            >
              <div className="relative h-28 overflow-hidden flex items-center justify-center" style={{ background: avatarColor(creator.username) }}>
                {creator.avatar
                  ? <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover" />
                  : <span className="text-white font-bold text-5xl opacity-30">{(creator.name || '?')[0].toUpperCase()}</span>
                }
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, #111)' }} />
                {creator.online && (
                  <span className="absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#22c55e', color: '#0d0d0d' }}>
                    ONLINE
                  </span>
                )}
              </div>
              <div className="px-3 py-2.5">
                <p className="text-white font-bold text-sm truncate">{creator.name}</p>
                <p className="text-xs truncate" style={{ color: '#555' }}>{creator.handle}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs" style={{ color: '#444' }}>{creator.subscribers ? `${creator.subscribers} fans` : 'New'}</span>
                  {creator.price && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#1a1a1a', color: '#22c55e', border: '1px solid #22c55e33' }}>
                      ₹{creator.price}/mo
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('Search')
  const [searchQuery, setSearchQuery] = useState('')
  const [allUsers, setAllUsers] = useState([])
  const [recent, setRecent] = useState([])
  const [showAll, setShowAll] = useState(false)
  const inputRef = useRef()

  // Load all users from Firestore once
  useEffect(() => {
    async function loadUsers() {
      const snap = await getDocs(query(collection(db, 'users'), limit(100)))
      const users = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(u => u.username && u.id !== user?.uid)
        .map(u => ({
          username: u.username,
          name: u.displayName || u.username,
          handle: '@' + u.username,
          avatar: u.avatar || null,
          online: !!u.isOnline,
          subscribers: u.followers || 0,
          price: u.subscriptionPrice || null,
        }))
      setAllUsers(users)
    }
    loadUsers()
  }, [user?.uid])

  const q = searchQuery.trim().toLowerCase()
  const results = q
    ? allUsers.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q)
      )
    : []

  const recentCreators = recent
    .map(u => allUsers.find(c => c.username === u))
    .filter(Boolean)
  const visibleRecent = showAll ? recentCreators : recentCreators.slice(0, 3)

  function removeRecent(username) {
    setRecent(prev => prev.filter(u => u !== username))
  }

  function visitCreator(username) {
    setRecent(prev => [username, ...prev.filter(u => u !== username)].slice(0, 10))
    navigate(`/${username}`)
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      {/* Header tabs */}
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-0 px-4 py-4"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button
          onClick={() => setActiveTab('Discover')}
          className="bg-transparent border-0 cursor-pointer px-4 py-1 text-base font-semibold transition-colors"
          style={{ color: activeTab === 'Discover' ? '#fff' : '#555' }}
        >
          Discover
        </button>
        <span style={{ color: '#333', fontSize: 18, lineHeight: 1 }}>|</span>
        <button
          onClick={() => { setActiveTab('Search'); setTimeout(() => inputRef.current?.focus(), 100) }}
          className="bg-transparent border-0 cursor-pointer px-4 py-1 text-base font-bold transition-colors"
          style={{ color: activeTab === 'Search' ? '#fff' : '#555' }}
        >
          Search
        </button>
      </div>

      <div className="pt-16 pb-20 max-w-md mx-auto">
        {activeTab === 'Search' ? (
          <>
            {/* Search bar */}
            <div className="px-4 pt-4 pb-4">
              <div
                className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                style={{ background: '#161616', border: '1px solid #222' }}
              >
                <SearchIcon size={16} color="#444" className="flex-shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search by name or username..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder-gray-600"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="bg-transparent border-0 cursor-pointer flex-shrink-0">
                    <X size={16} color="#555" />
                  </button>
                )}
              </div>
            </div>

            {/* Results or recent */}
            {searchQuery.trim() ? (
              <div className="px-4">
                {results.length > 0 ? (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#444' }}>
                      {results.length} result{results.length !== 1 ? 's' : ''}
                    </p>
                    {results.map(c => (
                      <SearchResultCard key={c.username} creator={c} onClick={() => visitCreator(c.username)} />
                    ))}
                  </>
                ) : (
                  <div className="flex flex-col items-center py-16">
                    <SearchIcon size={40} color="#222" strokeWidth={1.5} />
                    <p className="text-white font-bold text-lg mt-4">No creators found</p>
                    <p className="text-sm mt-2 text-center" style={{ color: '#444' }}>Try a different name or username</p>
                  </div>
                )}
              </div>
            ) : recentCreators.length > 0 ? (
              <div>
                <p className="px-4 pb-1 text-white font-bold text-base">Recently Viewed</p>
                {visibleRecent.map(c => (
                  <CreatorRow
                    key={c.username}
                    creator={c}
                    onRemove={() => removeRecent(c.username)}
                    onClick={() => visitCreator(c.username)}
                  />
                ))}
                {recentCreators.length > 3 && (
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="w-full py-4 text-center text-sm font-semibold bg-transparent border-0 cursor-pointer"
                    style={{ color: '#888' }}
                  >
                    {showAll ? 'Show Less' : 'See More'}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center py-16">
                <SearchIcon size={40} color="#222" strokeWidth={1.5} />
                <p className="text-white font-bold text-lg mt-4">Search for creators</p>
                <p className="text-sm mt-2" style={{ color: '#444' }}>Discover exclusive content</p>
              </div>
            )}
          </>
        ) : (
          <DiscoverTab creators={allUsers} navigate={navigate} />
        )}
      </div>

      <BottomNav />
    </div>
  )
}
