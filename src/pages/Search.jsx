import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, X, Lock, TrendingUp } from 'lucide-react'
import BottomNav from '../components/BottomNav'

const ALL_CREATORS = [
  {
    username: 'oliviaknight',
    name: 'Olivia Knight',
    handle: '@oliviaknight',
    avatar: 'https://i.pravatar.cc/56?img=1',
    online: true,
    price: '$12.99',
    subscribers: '2.4k',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=1', locked: false },
      { img: 'https://i.pravatar.cc/200?img=2', locked: true },
      { img: 'https://i.pravatar.cc/200?img=3', locked: true },
    ],
  },
  {
    username: 'apekshajoshi',
    name: 'ApekshaJoshi',
    handle: '@apekshajoshi',
    avatar: 'https://i.pravatar.cc/56?img=47',
    online: true,
    price: '$9.99',
    subscribers: '1.1k',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=47', locked: false },
      { img: 'https://i.pravatar.cc/200?img=48', locked: true },
      { img: 'https://i.pravatar.cc/200?img=49', locked: true },
    ],
  },
  {
    username: 'alibexley',
    name: 'alison',
    handle: '@alibexley',
    avatar: 'https://i.pravatar.cc/56?img=9',
    online: false,
    price: '₹199',
    subscribers: '870',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=9', locked: false },
      { img: 'https://i.pravatar.cc/200?img=10', locked: true },
      { img: 'https://i.pravatar.cc/200?img=11', locked: true },
    ],
  },
  {
    username: 'jasmine',
    name: 'Jasmine',
    handle: '@Spicy_jessyy',
    avatar: 'https://i.pravatar.cc/56?img=5',
    online: true,
    price: '₹299',
    subscribers: '3.2k',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=5', locked: false },
      { img: 'https://i.pravatar.cc/200?img=6', locked: true },
      { img: 'https://i.pravatar.cc/200?img=7', locked: true },
    ],
  },
  {
    username: 'priyav',
    name: 'Priya V',
    handle: '@priya_v',
    avatar: 'https://i.pravatar.cc/56?img=20',
    online: false,
    price: '₹149',
    subscribers: '540',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=20', locked: false },
      { img: 'https://i.pravatar.cc/200?img=21', locked: true },
      { img: 'https://i.pravatar.cc/200?img=22', locked: true },
    ],
  },
  {
    username: 'sara_k',
    name: 'Sara K',
    handle: '@sara_k',
    avatar: 'https://i.pravatar.cc/56?img=25',
    online: true,
    price: '$7.99',
    subscribers: '980',
    preview: [
      { img: 'https://i.pravatar.cc/200?img=25', locked: false },
      { img: 'https://i.pravatar.cc/200?img=26', locked: true },
      { img: 'https://i.pravatar.cc/200?img=27', locked: true },
    ],
  },
]

const INIT_RECENT = ['oliviaknight', 'apekshajoshi', 'alibexley']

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
        <img
          src={creator.avatar}
          alt={creator.name}
          className="w-11 h-11 rounded-full object-cover"
        />
        {creator.online && (
          <span
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full"
            style={{ background: '#22c55e', border: '2px solid #0d0d0d' }}
          />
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
      {/* Creator info */}
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="relative flex-shrink-0">
          <img src={creator.avatar} alt={creator.name} className="w-11 h-11 rounded-full object-cover" />
          {creator.online && (
            <span
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full"
              style={{ background: '#22c55e', border: '2px solid #111' }}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-white font-bold text-sm">{creator.name}</p>
            {creator.online && (
              <span className="text-xs font-bold" style={{ color: '#22c55e' }}>● ONLINE</span>
            )}
          </div>
          <p className="text-xs" style={{ color: '#555' }}>{creator.handle} · {creator.subscribers} fans</p>
        </div>
        <button
          onClick={e => e.stopPropagation()}
          className="px-4 py-1.5 rounded-full text-sm font-bold border-0 cursor-pointer flex-shrink-0"
          style={{ background: '#22c55e', color: '#0d0d0d' }}
        >
          {creator.price}/mo
        </button>
      </div>

      {/* Preview grid — 3 images, last two locked */}
      <div className="grid grid-cols-3 gap-0.5">
        {creator.preview.map((item, i) => (
          <div key={i} className="relative aspect-square overflow-hidden">
            <img
              src={item.img}
              alt=""
              className="w-full h-full object-cover"
              style={item.locked ? { filter: 'blur(8px) brightness(0.6)', transform: 'scale(1.1)' } : {}}
            />
            {item.locked && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.5)' }}
                >
                  <Lock size={15} color="#fff" strokeWidth={2} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function DiscoverTab({ navigate }) {
  const trending = ALL_CREATORS.slice().sort(() => Math.random() - 0.5)

  return (
    <div className="px-4 pt-4">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={16} color="#e91e8c" />
        <p className="text-white font-bold text-base">Trending Creators</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {trending.map((creator) => (
          <div
            key={creator.username}
            className="rounded-2xl overflow-hidden cursor-pointer"
            style={{ background: '#111', border: '1px solid #1e1e1e' }}
            onClick={() => navigate(`/${creator.username}`)}
          >
            {/* cover */}
            <div className="relative h-28 overflow-hidden">
              <img
                src={creator.preview[0].img}
                alt=""
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to bottom, transparent 40%, #111)' }}
              />
              {creator.online && (
                <span
                  className="absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: '#22c55e', color: '#0d0d0d' }}
                >
                  LIVE
                </span>
              )}
            </div>
            {/* info */}
            <div className="px-3 py-2.5">
              <p className="text-white font-bold text-sm truncate">{creator.name}</p>
              <p className="text-xs truncate" style={{ color: '#555' }}>{creator.handle}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs" style={{ color: '#444' }}>{creator.subscribers} fans</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: '#1a1a1a', color: '#22c55e', border: '1px solid #22c55e33' }}
                >
                  {creator.price}/mo
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SearchPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Search')
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState(INIT_RECENT)
  const [showAll, setShowAll] = useState(false)
  const inputRef = useRef()

  const recentCreators = recent
    .map(u => ALL_CREATORS.find(c => c.username === u))
    .filter(Boolean)

  const visibleRecent = showAll ? recentCreators : recentCreators.slice(0, 3)

  const results = query.trim()
    ? ALL_CREATORS.filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.handle.toLowerCase().includes(query.toLowerCase())
      )
    : []

  function removeRecent(username) {
    setRecent(prev => prev.filter(u => u !== username))
  }

  function visitCreator(username) {
    if (!recent.includes(username)) {
      setRecent(prev => [username, ...prev].slice(0, 10))
    }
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
                  placeholder="Search for creators..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder-gray-600"
                  autoComplete="off"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="bg-transparent border-0 cursor-pointer flex-shrink-0"
                  >
                    <X size={16} color="#555" />
                  </button>
                )}
              </div>
            </div>

            {/* Search results */}
            {query.trim() ? (
              <div className="px-4">
                {results.length > 0 ? (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#444' }}>
                      {results.length} result{results.length !== 1 ? 's' : ''}
                    </p>
                    {results.map(c => (
                      <SearchResultCard
                        key={c.username}
                        creator={c}
                        onClick={() => visitCreator(c.username)}
                      />
                    ))}
                  </>
                ) : (
                  <div className="flex flex-col items-center py-16">
                    <SearchIcon size={40} color="#222" strokeWidth={1.5} />
                    <p className="text-white font-bold text-lg mt-4">No creators found</p>
                    <p className="text-sm mt-2 text-center" style={{ color: '#444' }}>
                      Try a different name or handle
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Recently viewed */
              recentCreators.length > 0 ? (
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
              )
            )}
          </>
        ) : (
          <DiscoverTab navigate={navigate} />
        )}
      </div>

      <BottomNav />
    </div>
  )
}
