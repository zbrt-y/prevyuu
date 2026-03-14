import { Receipt, X } from 'lucide-react'

const GST_RATE = 0.18

export function calcInvoice(basePrice) {
  const base = parseFloat(basePrice) || 0
  const gst = base * GST_RATE
  const total = base + gst
  return { base, gst, total }
}

/**
 * PaymentInvoice — bottom sheet modal with price breakdown
 * Props:
 *   basePrice  number        — base amount in ₹
 *   title      string        — e.g. "Exclusive Content" or "Monthly Subscription"
 *   subtitle   string        — optional
 *   thumb      string|null   — optional preview image URL (shown blurred)
 *   paying     boolean       — loading state
 *   onPay      () => void
 *   onClose    () => void
 */
export default function PaymentInvoice({ basePrice, title, subtitle, thumb, paying, onPay, onClose }) {
  const { base, gst, total } = calcInvoice(basePrice)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl overflow-hidden"
        style={{ background: '#111', border: '1px solid #1e1e1e' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Blurred thumbnail banner */}
        {thumb && (
          <div className="relative h-24 overflow-hidden">
            <img src={thumb} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(12px) brightness(0.4)', transform: 'scale(1.1)' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Receipt size={28} color="#fff" strokeWidth={1.5} />
            </div>
          </div>
        )}

        <div className="px-6 pt-5 pb-8">
          {/* Drag handle */}
          <div className="w-10 h-1 rounded-full mx-auto mb-5" style={{ background: '#2a2a2a' }} />

          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Receipt size={18} color="#e91e8c" />
                <span className="text-white font-bold text-lg">Payment Invoice</span>
              </div>
              <p className="text-sm font-semibold text-white">{title}</p>
              {subtitle && <p className="text-xs mt-0.5" style={{ color: '#555' }}>{subtitle}</p>}
            </div>
            <button onClick={onClose} className="bg-transparent border-0 cursor-pointer p-1" style={{ color: '#555' }}>
              <X size={20} />
            </button>
          </div>

          {/* Invoice breakdown */}
          <div className="rounded-2xl overflow-hidden mb-5" style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}>
            <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: '1px solid #1a1a1a' }}>
              <span className="text-sm" style={{ color: '#888' }}>Base Price</span>
              <span className="text-sm text-white font-semibold">₹{base.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: '1px solid #1a1a1a' }}>
              <span className="text-sm" style={{ color: '#888' }}>GST (18%)</span>
              <span className="text-sm text-white">₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4" style={{ background: '#111' }}>
              <span className="text-white font-bold text-base">Total Payable</span>
              <span className="font-black text-lg" style={{ color: '#22c55e' }}>₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Pay button */}
          <button
            onClick={onPay}
            disabled={paying}
            className="w-full py-4 rounded-2xl font-black text-base border-0 cursor-pointer transition-opacity"
            style={{ background: paying ? '#1a1a1a' : 'linear-gradient(135deg, #22c55e, #16a34a)', color: paying ? '#555' : '#0d0d0d', opacity: paying ? 0.7 : 1 }}
          >
            {paying ? 'Processing…' : `Pay ₹${total.toFixed(2)}`}
          </button>

          <p className="text-center text-xs mt-3" style={{ color: '#333' }}>
            All prices include 18% GST as per Indian tax law
          </p>
        </div>
      </div>
    </div>
  )
}
