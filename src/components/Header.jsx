import { Search, Menu } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Header({ title, showLogo = false, rightContent }) {
  const navigate = useNavigate()

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3.5"
      style={{
        background: '#0d0d0d',
        borderBottom: '1px solid #1e1e1e',
        maxWidth: 448,
        margin: '0 auto',
      }}
    >
      {showLogo ? (
        <div className="flex items-center">
          <span
            className="font-bold text-xl px-2 py-0.5 rounded-sm"
            style={{ background: '#fff', color: '#0d0d0d', letterSpacing: '-0.5px' }}
          >
            Elite
          </span>
          <span className="font-bold text-xl ml-1" style={{ color: '#e91e8c' }}>
            Fans
          </span>
        </div>
      ) : (
        <h1 className="text-white font-bold text-xl">{title}</h1>
      )}

      <div className="flex items-center gap-3">
        {rightContent}
        <Search size={20} className="cursor-pointer" color="#aaa" onClick={() => navigate('/search')} />
        {showLogo && <Menu size={20} className="cursor-pointer" color="#aaa" />}
      </div>
    </header>
  )
}
