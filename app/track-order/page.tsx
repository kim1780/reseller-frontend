'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'

interface OrderData { orderNumber: string; customerName: string; status: string; totalAmount: number; quantity: number }

// ✅ ใหม่ — ครอบคลุมทุก status จาก DB ทั้งไทยและอังกฤษ
const STATUS_MAP: Record<string, { label: string; color: string; bg: string; border: string; icon: string; step: number }> = {
  // ภาษาไทย (จาก CustomerController)
  'รอชำระเงิน':  { label: 'รอชำระเงิน',  color: '#d97706', bg: 'rgba(254,243,199,0.9)', border: '#fde68a', icon: '⏳', step: 1 },
  'รอดำเนินการ': { label: 'รอดำเนินการ', color: '#2563eb', bg: 'rgba(219,234,254,0.9)', border: '#bfdbfe', icon: '📦', step: 2 },
  'กำลังจัดส่ง': { label: 'กำลังจัดส่ง', color: '#7c3aed', bg: 'rgba(237,233,254,0.9)', border: '#c4b5fd', icon: '🚚', step: 3 },
  'จัดส่งแล้ว':  { label: 'จัดส่งแล้ว',  color: '#059669', bg: 'rgba(209,250,229,0.9)', border: '#6ee7b7', icon: '✅', step: 4 },
  // ภาษาอังกฤษ (จาก ResellerProductController และ AdminService)
  'pending':   { label: 'รอดำเนินการ', color: '#d97706', bg: 'rgba(254,243,199,0.9)', border: '#fde68a', icon: '⏳', step: 1 },
  'confirmed': { label: 'ยืนยันแล้ว',  color: '#2563eb', bg: 'rgba(219,234,254,0.9)', border: '#bfdbfe', icon: '📦', step: 2 },
  'shipped':   { label: 'กำลังจัดส่ง', color: '#7c3aed', bg: 'rgba(237,233,254,0.9)', border: '#c4b5fd', icon: '🚚', step: 3 },
  'completed': { label: 'สำเร็จ',       color: '#059669', bg: 'rgba(209,250,229,0.9)', border: '#6ee7b7', icon: '✅', step: 4 },
}

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 40%, #e0f2fe 100%)', fontFamily: "'Nunito', sans-serif", position: 'relative', overflowX: 'hidden' },
  blob1: { position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(196,181,253,0.35)', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(186,230,253,0.4)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  wrap: { maxWidth: 520, margin: '0 auto', padding: '48px 20px 100px', position: 'relative', zIndex: 1 },
  card: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 20, padding: '20px', marginBottom: 16, border: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 4px 20px rgba(139,92,246,0.08)' },
  searchRow: { display: 'flex', gap: 10, marginBottom: 32 },
  input: { flex: 1, padding: '13px 18px', borderRadius: 14, border: '2px solid #e9d5ff', background: 'rgba(255,255,255,0.9)', color: '#3730a3', fontSize: 14, fontWeight: 600, fontFamily: "'Nunito', sans-serif", outline: 'none' },
  searchBtn: { padding: '0 22px', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito', sans-serif", boxShadow: '0 4px 14px rgba(99,102,241,0.35)', whiteSpace: 'nowrap', transition: 'all 0.2s' },
  divider: { height: 1, background: 'linear-gradient(90deg, transparent, #c4b5fd, transparent)', margin: '14px 0' },
  payBtn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' },
}

function TrackOrderContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefilled = searchParams.get('order') || ''
  const [input, setInput] = useState(prefilled)
  const [order, setOrder] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  useEffect(() => { if (prefilled) handleSearch(prefilled) }, [])

  const handleSearch = async (num?: string) => {
    const target = (num || input).trim()
    if (!target) return
    setLoading(true); setError(''); setOrder(null); setSearched(true)
    try { setOrder(await api.trackOrder(target)) }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const si = order ? (STATUS_MAP[order.status] || { label: order.status, color: '#7c3aed', bg: 'rgba(237,233,254,0.9)', border: '#c4b5fd', icon: '❓', step: 0 }) : null

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:translateY(0) } }
        input:focus { border-color: #8b5cf6 !important; box-shadow: 0 0 0 4px rgba(139,92,246,0.12) !important; }
        .s-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(99,102,241,0.45) !important; }
        .pay-btn2:hover { transform: translateY(-1px); }
      `}</style>
      <div style={S.blob1} /><div style={S.blob2} />
      <div style={S.wrap}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>📬</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#3730a3', marginBottom: 6 }}>ติดตามออเดอร์</h1>
          <p style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600 }}>กรอกเลขออเดอร์เพื่อตรวจสอบสถานะ</p>
        </div>

        {/* Search */}
        <div style={S.searchRow}>
          <input
            style={S.input} placeholder="เช่น ORD-1749123456789"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button className="s-btn" onClick={() => handleSearch()} disabled={loading || !input.trim()} style={{ ...S.searchBtn, opacity: loading || !input.trim() ? 0.6 : 1 }}>
            {loading ? '...' : '🔍 ค้นหา'}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', border: '4px solid #e9d5ff', borderTopColor: '#7c3aed', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
            <p style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600 }}>กำลังค้นหา...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div style={{ ...S.card, textAlign: 'center', animation: 'fadeUp 0.3s ease', border: '1.5px solid #fca5a5', background: 'rgba(254,242,242,0.9)' }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🔍</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#ef4444', marginBottom: 6 }}>ไม่พบออเดอร์นี้</h3>
            <p style={{ color: '#9090b0', fontSize: 14, fontWeight: 600 }}>{error}</p>
          </div>
        )}

        {/* Result */}
        {order && !loading && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            {/* Status card */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 800, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>เลขที่ออเดอร์</p>
                  <p style={{ fontSize: 16, fontWeight: 900, color: '#7c3aed' }}>{order.orderNumber}</p>
                </div>
                {si && (
                  <div style={{ background: si.bg, border: `1.5px solid ${si.border}`, borderRadius: 999, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{si.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: si.color }}>{si.label}</span>
                  </div>
                )}
              </div>

              {/* Progress */}
              <div style={{ height: 8, background: '#f5f3ff', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
                <div style={{ height: '100%', width: `${Math.max(5, ((si?.step || 0) / 4) * 100)}%`, background: 'linear-gradient(90deg, #c4b5fd, #818cf8)', borderRadius: 999, transition: 'width 0.8s ease' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {['รอชำระ', 'รอดำเนิน', 'กำลังส่ง', 'สำเร็จ'].map((s, i) => (
                  <span key={s} style={{ fontSize: 10, fontWeight: 700, color: (si?.step || 0) > i ? '#7c3aed' : '#d1d5db' }}>{s}</span>
                ))}
              </div>
            </div>

            {/* Details */}
            <div style={S.card}>
              <p style={{ fontSize: 11, fontWeight: 800, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>รายละเอียดออเดอร์</p>
              {[['ชื่อผู้สั่ง', order.customerName], ['จำนวนสินค้า', `${order.quantity} ชิ้น`]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ color: '#9090b0', fontWeight: 600, fontSize: 14 }}>{k}</span>
                  <span style={{ fontWeight: 700, color: '#3730a3', fontSize: 14 }}>{v}</span>
                </div>
              ))}
              <div style={S.divider} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, color: '#3730a3' }}>ยอดรวม</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: '#7c3aed' }}>฿{Number(order.totalAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {order.status === 'รอชำระเงิน' && (
              <div style={{ ...S.card, background: 'rgba(254,249,195,0.8)', border: '1.5px solid #fde68a', textAlign: 'center' }}>
                <p style={{ color: '#92400e', fontSize: 13, fontWeight: 700, marginBottom: 14 }}>⏳ ออเดอร์นี้ยังไม่ได้ชำระเงิน</p>
                <button className="pay-btn2" onClick={() => router.push(`/shop/unknown/payment/${order.orderNumber}`)} style={{ ...S.payBtn, width: 'auto', padding: '10px 28px' }}>
                  ไปหน้าชำระเงิน →
                </button>
              </div>
            )}
          </div>
        )}

        {!searched && !loading && (
          <div style={{ textAlign: 'center', color: '#c4b5fd', paddingTop: 32 }}>
            <p style={{ fontSize: 36, marginBottom: 12 }}>📋</p>
            <p style={{ fontSize: 14, fontWeight: 600 }}>พิมพ์เลขออเดอร์แล้วกดค้นหา</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #faf5ff, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Nunito, sans-serif', color: '#a78bfa', fontWeight: 600 }}>กำลังโหลด...</div>}>
      <TrackOrderContent />
    </Suspense>
  )
}
