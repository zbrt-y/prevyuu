import { useState, useRef } from 'react'
import { Plus, X, ArrowRight, Image, Users, Lock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUpload } from '../hooks/useUpload'
import { calcInvoice } from '../components/PaymentInvoice'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'

const MAX = 500

export default function Upload() {
  const navigate = useNavigate()
  const { profile, user } = useAuth()
  const { submitPost, uploading, progress, error } = useUpload()

  const [text, setText] = useState('')
  const [contentType, setContentType] = useState('subscriber') // 'subscriber' | 'exclusive'
  const [price, setPrice] = useState('')
  const [media, setMedia] = useState(null)
  const fileRef = useRef()

  const avatar = profile?.avatar || user?.photoURL || null
  const displayName = profile?.displayName || user?.displayName || 'You'

  const isExclusive = contentType === 'exclusive'
  const { base, gst, total } = calcInvoice(price)
  const showInvoice = isExclusive && parseFloat(price) > 0

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setMedia({ url: URL.createObjectURL(file), type: file.type, file })
    e.target.value = ''
  }

  async function handlePost() {
    if (!text.trim() && !media) return
    const ok = await submitPost({
      text,
      file: media?.file || null,
      isExclusive,
      exclusivePrice: isExclusive ? price : '',
    })
    if (ok) {
      setText('')
      setMedia(null)
      setContentType('subscriber')
      setPrice('')
      navigate('/')
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <Header showLogo />

      <div className="pt-16 pb-24 max-w-md mx-auto px-4 space-y-3 mt-4">
        {/* Text area card */}
        <div className="rounded-2xl p-4" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          <div className="flex items-start gap-3">
            {avatar
              ? <img src={avatar} alt="you" className="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5" />
              : <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0 mt-0.5" style={{ background: '#1a1a1a' }}>{displayName[0]}</div>
            }
            <textarea
              className="flex-1 resize-none text-sm outline-none placeholder-gray-600 min-h-[100px] bg-transparent"
              style={{ color: '#ddd' }}
              placeholder="Say something..."
              maxLength={MAX}
              value={text}
              onChange={e => setText(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between mt-2 pt-2" style={{ borderTop: '1px solid #1e1e1e' }}>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full cursor-pointer"
              style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}
            >
              <Image size={14} /> Photo/Video
            </button>
            <span className="text-xs" style={{ color: '#444' }}>{text.length}/{MAX}</span>
          </div>
        </div>

        {/* Media */}
        <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />

        {media ? (
          <div className="relative w-full rounded-2xl overflow-hidden" style={{ maxHeight: 300 }}>
            {media.type?.startsWith('video')
              ? <video src={media.url} className="w-full rounded-2xl" controls />
              : <img src={media.url} alt="preview" className="w-full rounded-2xl object-cover" style={{ maxHeight: 300 }} />
            }
            <button
              onClick={() => setMedia(null)}
              className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center border-0 cursor-pointer"
              style={{ background: 'rgba(0,0,0,0.7)' }}
            >
              <X size={14} color="#fff" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full h-32 rounded-2xl flex flex-col items-center justify-center gap-2 border-0 cursor-pointer"
            style={{ background: '#111', border: '2px dashed #2a2a2a' }}
          >
            <Plus size={28} color="#333" strokeWidth={1.5} />
            <span className="text-xs" style={{ color: '#444' }}>Add photo or video</span>
          </button>
        )}

        {/* Content type selector */}
        <div className="rounded-2xl overflow-hidden" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
          <div className="p-4 pb-3">
            <p className="text-white font-bold text-sm mb-3">Who can see this?</p>
            <div className="grid grid-cols-2 gap-2">
              {/* Subscriber */}
              <button
                onClick={() => setContentType('subscriber')}
                className="flex flex-col items-center gap-2 py-4 px-3 rounded-xl border-0 cursor-pointer transition-all"
                style={{
                  background: contentType === 'subscriber' ? 'rgba(34,197,94,0.1)' : '#1a1a1a',
                  border: `2px solid ${contentType === 'subscriber' ? '#22c55e' : '#2a2a2a'}`,
                }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: contentType === 'subscriber' ? 'rgba(34,197,94,0.15)' : '#222' }}>
                  <Users size={18} color={contentType === 'subscriber' ? '#22c55e' : '#555'} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold" style={{ color: contentType === 'subscriber' ? '#22c55e' : '#888' }}>For Subscribers</p>
                  <p className="text-xs mt-0.5" style={{ color: '#444' }}>Subscription only</p>
                </div>
              </button>

              {/* Exclusive PPV */}
              <button
                onClick={() => setContentType('exclusive')}
                className="flex flex-col items-center gap-2 py-4 px-3 rounded-xl border-0 cursor-pointer transition-all"
                style={{
                  background: contentType === 'exclusive' ? 'rgba(233,30,140,0.1)' : '#1a1a1a',
                  border: `2px solid ${contentType === 'exclusive' ? '#e91e8c' : '#2a2a2a'}`,
                }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: contentType === 'exclusive' ? 'rgba(233,30,140,0.15)' : '#222' }}>
                  <Lock size={18} color={contentType === 'exclusive' ? '#e91e8c' : '#555'} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold" style={{ color: contentType === 'exclusive' ? '#e91e8c' : '#888' }}>Exclusive / PPV</p>
                  <p className="text-xs mt-0.5" style={{ color: '#444' }}>Custom price</p>
                </div>
              </button>
            </div>
          </div>

          {/* Price input — only for exclusive */}
          {isExclusive && (
            <div className="px-4 pb-4" style={{ borderTop: '1px solid #1e1e1e', paddingTop: 16 }}>
              <label className="text-xs font-semibold" style={{ color: '#888' }}>Price (₹)</label>
              <input
                type="number"
                placeholder="e.g. 99"
                min="1"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full mt-2 px-4 py-3 rounded-xl text-sm outline-none text-white"
                style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
              />
            </div>
          )}
        </div>

        {/* Invoice preview */}
        {showInvoice && (
          <div className="rounded-2xl overflow-hidden" style={{ background: '#0d0d0d', border: '1px solid #e91e8c44' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #1a1a1a' }}>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#e91e8c' }}>Price Breakdown</p>
            </div>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #1a1a1a' }}>
              <span className="text-sm" style={{ color: '#666' }}>Base Price</span>
              <span className="text-sm text-white font-semibold">₹{base.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #1a1a1a' }}>
              <span className="text-sm" style={{ color: '#666' }}>GST (18%)</span>
              <span className="text-sm" style={{ color: '#888' }}>₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4">
              <span className="text-white font-bold">Fans will pay</span>
              <span className="font-black text-lg" style={{ color: '#22c55e' }}>₹{total.toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Upload progress */}
        {uploading && (
          <div className="rounded-2xl p-4 space-y-2" style={{ background: '#111', border: '1px solid #1e1e1e' }}>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white">Uploading…</span>
              <span className="text-sm" style={{ color: '#e91e8c' }}>{progress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: '#e91e8c' }} />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.3)', color: '#e91e8c' }}>
            {error}
          </div>
        )}

        {/* Post button */}
        <button
          onClick={handlePost}
          disabled={uploading || (!text.trim() && !media)}
          className="w-full py-4 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer border-0 transition-opacity"
          style={{ background: 'linear-gradient(135deg, #e91e8c, #c2185b)', opacity: (uploading || (!text.trim() && !media)) ? 0.5 : 1 }}
        >
          {uploading ? 'Posting…' : <><span>Post</span> <ArrowRight size={18} /></>}
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
