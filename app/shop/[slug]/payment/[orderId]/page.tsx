'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'

interface OrderItem {
  productName: string
  productImage: string
  quantity: number
  sellingPrice: number
}

interface OrderData {
  orderNumber: string
  customerName: string
  status: string
  totalAmount: number
  quantity: number
  items: OrderItem[]
}

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 40%, #e0f2fe 100%)', fontFamily: "'Nunito', sans-serif", position: 'relative', overflowX: 'hidden' },
  blob1: { position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(196,181,253,0.35)', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(186,230,253,0.4)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  wrap: { maxWidth: 480, margin: '0 auto', padding: '48px 20px 100px', position: 'relative', zIndex: 1 },
  card: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 20, padding: '20px', marginBottom: 16, border: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 4px 20px rgba(139,92,246,0.08)' },
  notice: { background: 'rgba(254,249,195,0.8)', border: '1.5px solid #fde68a', borderRadius: 14, padding: '14px 16px', marginBottom: 20, display: 'flex', gap: 10 },
  divider: { height: 1, background: 'linear-gradient(90deg, transparent, #c4b5fd, transparent)', margin: '14px 0' },
  payBtn: { width: '100%', padding: '18px', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 16, fontSize: 17, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(99,102,241,0.4)', fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s' },
  skipBtn: { background: 'none', border: 'none', color: '#a78bfa', fontSize: 13, fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', fontFamily: "'Nunito', sans-serif" },
  successIcon: { width: 88, height: 88, borderRadius: '50%', background: 'linear-gradient(135deg, #bbf7d0, #d1fae5)', border: '3px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, margin: '0 auto 24px', boxShadow: '0 8px 24px rgba(52,211,153,0.3)' },
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const orderNumber = params.orderId as string

  const [order, setOrder] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [paid, setPaid] = useState(false)
  const [countdown, setCountdown] = useState(3)
  const [error, setError] = useState('')

  useEffect(() => {
    api.trackOrder(orderNumber).then(setOrder).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!paid) return
    if (countdown <= 0) { router.push(`/track-order?order=${orderNumber}`); return }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [paid, countdown])

  const handlePay = async () => {
    setPaying(true); setError('')
    try { await api.payOrder(orderNumber); setPaid(true) }
    catch (e: any) { setError(e.message) }
    finally { setPaying(false) }
  }

  if (loading) return (
    <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'); @keyframes spin { to { transform: rotate(360deg) } }`}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', border: '4px solid #e9d5ff', borderTopColor: '#7c3aed', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600 }}>กำลังโหลด...</p>
      </div>
    </div>
  )

  if (paid) return (
    <div style={S.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'); @keyframes pop { 0%{transform:scale(0.5);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }`}</style>
      <div style={S.blob1} /><div style={S.blob2} />
      <div style={{ ...S.wrap, textAlign: 'center' }}>
        <div style={{ ...S.successIcon, animation: 'pop 0.5s ease both' }}>✓</div>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: '#3730a3', marginBottom: 8 }}>ชำระเงินสำเร็จ! 🎉</h1>
        <p style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600, marginBottom: 32 }}>ระบบกำลังดำเนินการจัดส่งสินค้าของคุณ</p>
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ color: '#9090b0', fontWeight: 600 }}>เลขที่ออเดอร์</span>
            <span style={{ fontWeight: 800, color: '#7c3aed' }}>{orderNumber}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9090b0', fontWeight: 600 }}>สถานะ</span>
            <span style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 999, padding: '3px 12px', fontSize: 12, fontWeight: 700 }}>● รอดำเนินการ</span>
          </div>
        </div>
        <div style={{ ...S.card, background: 'rgba(245,243,255,0.9)', marginBottom: 24 }}>
          <p style={{ color: '#9090b0', fontSize: 13, fontWeight: 600 }}>
            Redirect ใน <span style={{ color: '#7c3aed', fontWeight: 900, fontSize: 20 }}>{countdown}</span> วินาที...
          </p>
        </div>
        <button onClick={() => router.push(`/track-order?order=${orderNumber}`)} style={S.payBtn}>ติดตามออเดอร์ →</button>
      </div>
    </div>
  )

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        @keyframes spin { to { transform: rotate(360deg) } }
        .pay-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(99,102,241,0.5) !important; }
      `}</style>
      <div style={S.blob1} /><div style={S.blob2} />
      <div style={S.wrap}>

        {/* Step pill + title */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(196,181,253,0.3)', border: '1.5px solid #c4b5fd', borderRadius: 999, padding: '5px 14px', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#7c3aed' }}>ขั้นตอนที่ 2 / 2</span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#3730a3' }}>ชำระเงิน</h1>
        </div>

        <div style={S.notice}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>⚡</span>
          <p style={{ color: '#92400e', fontSize: 13, fontWeight: 700, lineHeight: 1.5 }}>ระบบจำลองการชำระเงิน — กดปุ่ม "จ่ายเงิน" เพื่อดำเนินการต่อ</p>
        </div>

        {order && (
          <div style={S.card}>
            <p style={{ fontSize: 12, fontWeight: 800, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>สรุปรายการสั่งซื้อ</p>

            {/* ✅ รายการสินค้า */}
            {order.items && order.items.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', background: 'rgba(245,243,255,0.7)', borderRadius: 14, border: '1px solid rgba(196,181,253,0.3)' }}>
                    {/* รูปสินค้า */}
                    <div style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg,#f5f3ff,#ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', border: '1.5px solid rgba(196,181,253,0.3)' }}>
                      {item.productImage
                        ? <img src={item.productImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ fontSize: 24 }}>📦</span>}
                    </div>
                    {/* ชื่อ + จำนวน */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: '#3730a3', marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.productName || 'สินค้า'}
                      </p>
                      <p style={{ fontSize: 12, color: '#a78bfa', fontWeight: 600 }}>
                        {item.quantity} ชิ้น × ฿{Number(item.sellingPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    {/* ราคารวม */}
                    <p style={{ fontSize: 14, fontWeight: 900, color: '#7c3aed', flexShrink: 0 }}>
                      ฿{(Number(item.sellingPrice) * item.quantity).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div style={S.divider} />

            {/* ข้อมูล order */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 4 }}>
              {[['เลขที่ออเดอร์', order.orderNumber], ['ชื่อผู้สั่ง', order.customerName]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#9090b0', fontWeight: 600, fontSize: 14 }}>{k}</span>
                  <span style={{ fontWeight: 700, color: '#3730a3', fontSize: 14 }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={S.divider} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 800, color: '#3730a3' }}>ยอดที่ต้องชำระ</span>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#7c3aed' }}>
                ฿{Number(order.totalAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        )}

        {/* Mock QR */}
        <div style={{ ...S.card, textAlign: 'center', padding: 32, marginBottom: 20 }}>
          <div style={{ width: 100, height: 100, margin: '0 auto 12px', background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, border: '2px dashed #c4b5fd' }}>
            💳
          </div>
          <p style={{ color: '#c4b5fd', fontSize: 12, fontWeight: 700 }}>ระบบจำลอง — ไม่ต้องสแกน</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(254,226,226,0.8)', border: '1.5px solid #fca5a5', borderRadius: 12, padding: '12px 16px', marginBottom: 16, color: '#ef4444', fontSize: 13, fontWeight: 700 }}>
            ⚠ {error}
          </div>
        )}

        <button className="pay-btn" onClick={handlePay} disabled={paying}
          style={{ ...S.payBtn, opacity: paying ? 0.7 : 1, marginBottom: 16 }}>
          {paying ? 'กำลังดำเนินการ...' : '💳 จ่ายเงิน (จำลอง)'}
        </button>
        <div style={{ textAlign: 'center' }}>
          <button onClick={() => router.push(`/track-order?order=${orderNumber}`)} style={S.skipBtn}>
            ข้ามไปติดตามออเดอร์
          </button>
        </div>
      </div>
    </div>
  )
}