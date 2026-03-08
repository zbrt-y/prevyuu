import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { useChats } from '../hooks/useMessages'
import BottomNav from '../components/BottomNav'

const FILTERS = ['Unread', 'Online', 'Subscribed', 'Archived']

function timeAgo(ts) {
  if (!ts) return ''
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  const diff = (Date.now() - date.getTime()) / 1000
  if (diff < 60) return 'now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

function EmptyState({ onDiscover }) {
  return (
    <div className="flex flex-col items-start px-6 pt-10">
      <div className="relative w-36 h-32 mb-8">
        <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(120,60,200,0.3) 0%, transparent 70%)', width: 120, height: 120 }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pt-2">
          {[28, 22, 16].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="rounded-sm" style={{ width: 16 + i * 4, height: 14, background: '#1a1a2a', border: '1px solid #2a2a4a' }} />
              <div className="flex flex-col gap-1">
                <div className="rounded-full" style={{ width: w, height: 3, background: '#2a2a3a' }} />
                <div className="rounded-full" style={{ width: w * 0.7, height: 3, background: '#1e1e2e' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <h2 className="text-white font-black text-4xl leading-none mb-4">TOO QUIET<br />HERE...</h2>
      <p className="text-base leading-relaxed mb-8" style={{ color: '#666' }}>
        Explore creators, say hey, and get the chat flowing. It all starts with a message.
      </p>
      <button onClick={onDiscover} className="px-8 py-3.5 rounded-full font-bold text-base border-0 cursor-pointer" style={{ background: '#22c55e', color: '#0d0d0d' }}>
        Discover creators
      </button>
    </div>
  )
}

function ChatRow({ chat, onClick }) {
  const other = chat.otherUser
  const online = other?.isOnline || false
  const name = other?.displayName || 'Unknown'
  const avatar = other?.avatar || null
  const initial = name[0]?.toUpperCase()

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 border-0 bg-transparent cursor-pointer text-left transition-colors"
      style={{ borderBottom: '1px solid #111' }}
      onMouseEnter={e => e.currentTarget.style.background = '#111'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div className="relative flex-shrink-0">
        <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden font-bold text-white text-base" style={{ background: '#2a2a2a' }}>
          {avatar ? <img src={avatar} alt={name} className="w-full h-full object-cover" /> : initial}
        </div>
        {online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full" style={{ background: '#22c55e', border: '2px solid #0d0d0d' }} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-white font-semibold text-sm">{name}</span>
          <span className="text-xs flex-shrink-0 ml-2" style={{ color: '#444' }}>{timeAgo(chat.lastMessageTime)}</span>
        </div>
        <p className="text-sm mt-0.5 truncate" style={{ color: '#555' }}>{chat.lastMessage || 'No messages yet'}</p>
      </div>
    </button>
  )
}

export default function Messages() {
  const navigate = useNavigate()
  const { chats, loading } = useChats()
  const [activeFilter, setActiveFilter] = useState('Subscribed')
  const [query, setQuery] = useState('')

  const filtered = chats.filter(c => {
    const other = c.otherUser
    if (query) {
      const name = other?.displayName?.toLowerCase() || ''
      return name.includes(query.toLowerCase())
    }
    if (activeFilter === 'Online') return other?.isOnline
    if (activeFilter === 'Archived') return false
    return true
  })

  const showEmpty = !loading && filtered.length === 0

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3.5"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer p-1 -ml-1">
          <ArrowLeft size={22} color="#aaa" />
        </button>
        <h1 className="text-white font-bold text-xl">Chats</h1>
      </div>

      <div className="pt-16 pb-20 max-w-md mx-auto">
        {/* Search */}
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
            <Search size={16} color="#444" />
            <input
              type="text"
              placeholder="Search chats..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder-gray-600"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 px-4 pb-4 overflow-x-auto scrollbar-hide">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border-0 cursor-pointer transition-all"
              style={activeFilter === f
                ? { background: '#22c55e', color: '#0d0d0d' }
                : { background: '#1a1a1a', color: '#666', border: '1px solid #222' }
              }
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#22c55e', borderTopColor: 'transparent' }} />
          </div>
        ) : showEmpty ? (
          <EmptyState onDiscover={() => navigate('/')} />
        ) : (
          filtered.map(chat => (
            <ChatRow key={chat.id} chat={chat} onClick={() => navigate(`/chat/${chat.id}`)} />
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
