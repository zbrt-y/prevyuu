import { useState } from 'react'
import { Settings, CheckCheck } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'
import BottomNav from '../components/BottomNav'

const TABS = ['All', 'Promotions']

function timeAgo(ts) {
  if (!ts) return ''
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  const diff = (Date.now() - date.getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  const d = new Date(date)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function groupByDate(notifications) {
  const groups = {}
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  notifications.forEach(n => {
    const date = n.createdAt?.toDate ? n.createdAt.toDate() : new Date()
    let label = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

    if (date.toDateString() === today.toDateString()) label = 'Today'
    else if (date.toDateString() === yesterday.toDateString()) label = 'Yesterday'

    if (!groups[label]) groups[label] = []
    groups[label].push(n)
  })
  return groups
}

function EmptyState() {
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
      <h2 className="text-white font-black text-4xl leading-none mb-4">Notifications will<br />show up here</h2>
      <p className="text-base leading-relaxed" style={{ color: '#666' }}>
        Stay in the loop! This is where you'll find updates from your Fans, activity on your posts, and all the love coming your way.
      </p>
    </div>
  )
}

const COLORS = ['#374151', '#1d4ed8', '#7c3aed', '#0f766e', '#b91c1c', '#c2410c', '#be185d']

export default function Notifications() {
  const [activeTab, setActiveTab] = useState('All')
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications()

  const groups = groupByDate(notifications)
  const showEmpty = activeTab === 'Promotions' || (!loading && notifications.length === 0)

  function getColor(str) {
    let hash = 0
    for (let c of (str || '')) hash = c.charCodeAt(0) + ((hash << 5) - hash)
    return COLORS[Math.abs(hash) % COLORS.length]
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3.5"
        style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e', maxWidth: 448, margin: '0 auto' }}
      >
        <h1 className="text-white font-bold text-xl">Notifications</h1>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="bg-transparent border-0 cursor-pointer flex items-center gap-1" style={{ color: '#e91e8c' }}>
              <CheckCheck size={18} />
              <span className="text-xs font-semibold">Mark all read</span>
            </button>
          )}
          <Settings size={22} color="#aaa" className="cursor-pointer" />
        </div>
      </div>

      <div className="pt-16 pb-20 max-w-md mx-auto">
        {/* Tabs */}
        <div className="flex gap-2 px-4 pt-4 pb-2">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-1.5 rounded-full text-sm font-semibold border-0 cursor-pointer transition-all"
              style={activeTab === tab
                ? { background: '#1a1a1a', color: '#fff', border: '1px solid #333' }
                : { background: 'transparent', color: '#555', border: '1px solid #222' }
              }
            >
              {tab}
              {tab === 'All' && unreadCount > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold" style={{ background: '#e91e8c', color: '#fff' }}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
          </div>
        ) : showEmpty ? (
          <EmptyState />
        ) : (
          Object.entries(groups).map(([group, items]) => (
            <div key={group}>
              <p className="px-4 pt-4 pb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: '#444' }}>{group}</p>
              {items.map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                  style={{ borderBottom: '1px solid #111', background: item.read ? 'transparent' : 'rgba(233,30,140,0.04)' }}
                  onClick={() => markRead(item.id)}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm text-white"
                    style={{ background: getColor(item.fromUserId) }}
                  >
                    {(item.fromUserName || item.fromUserId || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">
                      <span className="font-semibold">{item.fromUserName || 'Someone'}</span>{' '}
                      <span style={{ color: '#888' }}>{item.message || item.type}</span>
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#444' }}>{timeAgo(item.createdAt)}</p>
                  </div>
                  {!item.read && <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#e91e8c' }} />}
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
