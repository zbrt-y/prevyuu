import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Bell, Plus, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { icon: Home, path: '/' },
  { icon: Bell, path: '/notifications' },
  { icon: null, path: '/upload', isUpload: true },
  { icon: MessageCircle, path: '/messages' },
  { icon: null, path: '/profile', isAvatar: true },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { profile, user } = useAuth()
  const avatar = profile?.avatar || user?.photoURL || null
  const displayName = profile?.displayName || user?.displayName || ''

  function isActive(path) {
    if (path === '/') return pathname === '/'
    return pathname.startsWith(path)
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-2 pt-3 pb-4"
      style={{
        background: '#0d0d0d',
        borderTop: '1px solid #1e1e1e',
        maxWidth: 448,
        margin: '0 auto',
      }}
    >
      {navItems.map(({ icon: Icon, path, isAvatar, isUpload }) => {
        const active = isActive(path)
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex-1 flex items-center justify-center bg-transparent border-0 cursor-pointer py-1"
          >
            {isUpload ? (
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #e91e8c, #c2185b)',
                  boxShadow: '0 4px 15px rgba(233,30,140,0.4)',
                }}
              >
                <Plus size={22} color="#fff" strokeWidth={2.5} />
              </div>
            ) : isAvatar ? (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden"
                style={{
                  border: active ? '2px solid #e91e8c' : '2px solid #2a2a2a',
                  background: '#1a1a1a',
                  color: '#fff',
                }}
              >
                {avatar ? (
                  <img src={avatar} alt="me" className="w-full h-full object-cover" />
                ) : (
                  <span>{displayName[0]?.toUpperCase() || '?'}</span>
                )}
              </div>
            ) : (
              <Icon
                size={23}
                color={active ? '#fff' : '#444'}
                strokeWidth={active ? 2.2 : 1.8}
              />
            )}
          </button>
        )
      })}
    </nav>
  )
}
