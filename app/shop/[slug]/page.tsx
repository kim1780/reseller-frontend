'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'

interface ShopProduct {
  id: number
  productId: number
  shopId: number
  sellingPrice: number
  stock?: number
  product?: {
    productName: string
    productImage: string
    stock: number
  }
}

interface ShopData {
  shopId: number
  shopName: string
  products: ShopProduct[]
}

const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 40%, #e0f2fe 100%)',
    fontFamily: "'Nunito', sans-serif",
    position: 'relative',
    overflowX: 'hidden',
  },
  blob1: { position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(196,181,253,0.35)', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(186,230,253,0.4)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  blob3: { position: 'fixed', top: '40%', left: '30%', width: 200, height: 200, borderRadius: '50%', background: 'rgba(251,207,232,0.3)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  header: { position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(139,92,246,0.1)', boxShadow: '0 2px 20px rgba(139,92,246,0.08)' },
  headerInner: { maxWidth: 960, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16 },
  shopAvatar: { width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, #c4b5fd, #a5f3fc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0, boxShadow: '0 4px 14px rgba(139,92,246,0.25)' },
  shopLabel: { fontSize: 11, color: '#a78bfa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 3 },
  shopName: { fontSize: 22, fontWeight: 900, color: '#3730a3', lineHeight: 1.2 },
  countBadge: { marginLeft: 'auto', background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', border: '1.5px solid #c4b5fd', borderRadius: 14, padding: '8px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 60 },
  content: { maxWidth: 960, margin: '0 auto', padding: '32px 24px 80px', position: 'relative', zIndex: 1 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  card: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 20, overflow: 'hidden', border: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 4px 20px rgba(139,92,246,0.08)', transition: 'transform 0.2s ease, box-shadow 0.2s ease', cursor: 'pointer' },
  imgWrap: { height: 180, background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  outBadge: { position: 'absolute', top: 12, right: 12, background: 'rgba(239,68,68,0.9)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999 },
  cardBody: { padding: '16px 20px 20px' },
  productName: { fontSize: 15, fontWeight: 700, color: '#3730a3', marginBottom: 6, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  price: { fontSize: 22, fontWeight: 900, color: '#7c3aed', marginBottom: 4 },
  // ✅ เพิ่ม style แสดง stock คงเหลือ
  stockText: { fontSize: 12, fontWeight: 600, color: '#a78bfa', marginBottom: 12 },
  orderBtn: { width: '100%', padding: '11px 0', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)', fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s ease' },
  // ✅ ปุ่มสินค้าหมด — กดไม่ได้
  outBtn: { width: '100%', padding: '11px 0', background: '#f3f4f6', color: '#9ca3af', border: '1.5px solid #e5e7eb', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'not-allowed', fontFamily: "'Nunito', sans-serif" },
  footer: { textAlign: 'center', marginTop: 48, color: '#c4b5fd', fontSize: 12, fontWeight: 600 },
  loadWrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #faf5ff, #ede9fe)', fontFamily: "'Nunito', sans-serif" },
}

export default function ShopPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [shop, setShop] = useState<ShopData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getShop(slug)
      .then(setShop)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  const handleOrder = (product: ShopProduct) => {
    sessionStorage.setItem('selectedProduct', JSON.stringify(product))
    router.push(`/shop/${slug}/checkout?productId=${product.id}`)
  }

  if (loading) return (
    <div style={S.loadWrap}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        @keyframes spin { to { transform: rotate(360deg) } }
      `}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', border: '4px solid #e9d5ff', borderTopColor: '#7c3aed', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600 }}>กำลังโหลดร้านค้า...</p>
      </div>
    </div>
  )

  if (error) return (
    <div style={S.loadWrap}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');`}</style>
      <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.8)', borderRadius: 24, padding: 40, border: '1.5px solid rgba(196,181,253,0.4)' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🏪</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#3730a3', marginBottom: 8 }}>ไม่พบร้านค้านี้</h2>
        <p style={{ color: '#9090b0', fontSize: 14 }}>URL ของร้านค้าอาจไม่ถูกต้อง</p>
      </div>
    </div>
  )

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg) } }
        .s-card:hover { transform: translateY(-4px) !important; box-shadow: 0 16px 40px rgba(139,92,246,0.18) !important; }
        .o-btn:hover { transform: scale(1.03); box-shadow: 0 6px 20px rgba(99,102,241,0.45) !important; }
      `}</style>

      <div style={S.blob1} />
      <div style={S.blob2} />
      <div style={S.blob3} />

      {/* Header */}
      <div style={S.header}>
        <div style={S.headerInner}>
          <div style={S.shopAvatar}>🏪</div>
          <div>
            <p style={S.shopLabel}>ร้านค้าของ</p>
            <h1 style={S.shopName}>{shop?.shopName}</h1>
          </div>
          <div style={S.countBadge}>
            <span style={{ fontWeight: 900, fontSize: 20, color: '#7c3aed', lineHeight: 1 }}>{shop?.products.length}</span>
            <span style={{ fontSize: 11, color: '#a78bfa', marginTop: 2, fontWeight: 600 }}>สินค้า</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={S.content}>
        <div style={S.grid}>
          {shop?.products.map((product, idx) => {
            // ✅ แก้แล้ว: ครอบคลุม null, undefined, และ 0
            const stock = product.product?.stock ?? product.stock ?? 0
            const isOut = stock <= 0

            return (
              <div
                key={product.id}
                className="s-card"
                style={{ ...S.card, opacity: isOut ? 0.65 : 1, animation: `fadeUp 0.4s ease ${idx * 0.07}s both` }}
              >
                <div style={S.imgWrap}>
                  {product.product?.productImage
                    ? <img src={product.product.productImage} alt="" style={S.img} />
                    : <span style={{ fontSize: 48 }}>📦</span>}
                  {isOut && <div style={S.outBadge}>สินค้าหมด</div>}
                </div>
                <div style={S.cardBody}>
                  <p style={S.productName}>{product.product?.productName || `สินค้า #${product.productId}`}</p>
                  <p style={S.price}>฿{Number(product.sellingPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</p>

                  {/* ✅ แสดง stock คงเหลือ */}
                  {!isOut && (
                    <p style={S.stockText}>คงเหลือ {stock} ชิ้น</p>
                  )}

                  {/* ✅ ปุ่มเปลี่ยนตาม stock */}
                  {isOut
                    ? <button disabled style={S.outBtn}>สินค้าหมดแล้ว</button>
                    : <button className="o-btn" onClick={() => handleOrder(product)} style={S.orderBtn}>สั่งซื้อ →</button>
                  }
                </div>
              </div>
            )
          })}
        </div>
        <p style={S.footer}>Powered by ResellerHub ✨</p>
      </div>
    </div>
  )
}