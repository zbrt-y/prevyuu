import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send, Image, Lock, MoreVertical } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useMessages } from '../hooks/useMessages'
import { getUserProfile } from '../firebase/firestore'

function timeStr(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatConversation() {
  const navigate = useNavigate()
  const { chatId } = useParams()
  const { user } = useAuth()
  const { messages, loading, send } = useMessages(chatId)
  const [otherUser, setOtherUser] = useState(null)
  const [input, setInput] = useState('')
  const bottomRef = useRef()

  // Derive other user's uid from chatId (format: uid1_uid2, sorted)
  useEffect(() => {
    if (!chatId || !user) return
    const parts = chatId.split('_')
    const otherId = parts.find(p => p !== user.uid)
    if (otherId) {
      getUserProfile(otherId).then(setOtherUser)
    }
  }, [chatId, user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    if (!input.trim()) return
    const text = input.trim()
    setInput('')
    await send(text)
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const name = otherUser?.displayName || 'Chat'
  const avatar = otherUser?.avatar || null
  const online = otherUser?.isOnline || false
  const initial = name[0]?.toUpperCase()

  return (
    <div className="flex flex-col h-screen" style={{ background: '#0d0d0d', maxWidth: 448, margin: '0 auto' }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3.5 flex-shrink-0" style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e' }}>
        <button onClick={() => navigate('/messages')} className="bg-transparent border-0 cursor-pointer p-1 -ml-1">
          <ArrowLeft size={22} color="#aaa" />
        </button>
        <div className="relative">
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white overflow-hidden" style={{ background: '#2a2a2a' }}>
            {avatar ? <img src={avatar} alt={name} className="w-full h-full object-cover" /> : initial}
          </div>
          {online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full" style={{ background: '#22c55e', border: '2px solid #0d0d0d' }} />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-tight">{name}</p>
          <p className="text-xs" style={{ color: online ? '#22c55e' : '#444' }}>{online ? 'Online' : 'Offline'}</p>
        </div>
        <button className="bg-transparent border-0 cursor-pointer"><MoreVertical size={20} color="#555" /></button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#e91e8c', borderTopColor: 'transparent' }} />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center py-12">
            <p className="text-sm" style={{ color: '#444' }}>No messages yet. Say hello! 👋</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId === user?.uid
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                {msg.isLocked ? (
                  <div className="rounded-2xl p-4 flex items-center gap-3 max-w-[80%]" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#111' }}>
                      <Lock size={18} color="#555" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">Locked content</p>
                      <p className="text-xs mt-0.5" style={{ color: '#555' }}>Unlock for ₹{msg.unlockPrice}</p>
                    </div>
                    <button className="ml-2 px-4 py-2 rounded-xl text-xs font-bold border-0 cursor-pointer flex-shrink-0" style={{ background: '#22c55e', color: '#0d0d0d' }}>Unlock</button>
                  </div>
                ) : (
                  <div
                    className="max-w-[75%] px-4 py-2.5 rounded-2xl"
                    style={isMe
                      ? { background: '#e91e8c', borderBottomRightRadius: 6 }
                      : { background: '#1a1a1a', borderBottomLeftRadius: 6, border: '1px solid #222' }
                    }
                  >
                    {msg.mediaUrl && (
                      <img src={msg.mediaUrl} alt="media" className="w-full rounded-xl mb-2 object-cover" style={{ maxHeight: 200 }} />
                    )}
                    {msg.text && <p className="text-white text-sm leading-relaxed">{msg.text}</p>}
                    <p className="text-right text-xs mt-1" style={{ color: isMe ? 'rgba(255,255,255,0.6)' : '#444' }}>{timeStr(msg.createdAt)}</p>
                  </div>
                )}
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 flex-shrink-0" style={{ background: '#0d0d0d', borderTop: '1px solid #1e1e1e' }}>
        <div className="flex items-end gap-2 px-3 py-2 rounded-2xl" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          <button className="bg-transparent border-0 cursor-pointer p-1 mb-0.5 flex-shrink-0">
            <Image size={20} color="#444" />
          </button>
          <textarea
            className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder-gray-600 resize-none"
            placeholder="Send a message..."
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            style={{ maxHeight: 100, lineHeight: 1.5 }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-8 h-8 rounded-full flex items-center justify-center border-0 cursor-pointer flex-shrink-0 transition-all"
            style={{ background: input.trim() ? '#e91e8c' : '#1a1a1a' }}
          >
            <Send size={15} color={input.trim() ? '#fff' : '#333'} />
          </button>
        </div>
      </div>
    </div>
  )
}
