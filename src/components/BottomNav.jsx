import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Bell, Search, MessageCircle } from 'lucide-react'

const navItems = [
  { icon: Home, path: '/' },
  { icon: Bell, path: '/notifications' },
  { icon: Search, path: '/search' },
  { icon: MessageCircle, path: '/messages' },
  { icon: null, path: '/profile', isAvatar: true },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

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
      {navItems.map(({ icon: Icon, path, isAvatar }) => {
        const active = isActive(path)
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex-1 flex items-center justify-center bg-transparent border-0 cursor-pointer py-1"
          >
            {isAvatar ? (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden"
                style={{
                  border: active ? '2px solid #e91e8c' : '2px solid #2a2a2a',
                  background: '#1a1a1a',
                  color: '#fff',
                }}
              >
                <img
                  src="https://i.pravatar.cc/28?img=47"
                  alt="me"
                  className="w-full h-full object-cover"
                />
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
