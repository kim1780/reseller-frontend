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

interface CartItem {
  product: ShopProduct
  quantity: number
}

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 40%, #e0f2fe 100%)', fontFamily: "'Nunito', sans-serif", position: 'relative', overflowX: 'hidden' },
  blob1: { position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(196,181,253,0.35)', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(186,230,253,0.4)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  blob3: { position: 'fixed', top: '40%', left: '30%', width: 200, height: 200, borderRadius: '50%', background: 'rgba(251,207,232,0.3)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  header: { position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(139,92,246,0.1)', boxShadow: '0 2px 20px rgba(139,92,246,0.08)' },
  headerInner: { maxWidth: 960, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16 },
  shopAvatar: { width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, #c4b5fd, #a5f3fc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0, boxShadow: '0 4px 14px rgba(139,92,246,0.25)' },
  shopLabel: { fontSize: 11, color: '#a78bfa', fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: 2, marginBottom: 3 },
  shopName: { fontSize: 22, fontWeight: 900, color: '#3730a3', lineHeight: 1.2 },
  content: { maxWidth: 960, margin: '0 auto', padding: '32px 24px 160px', position: 'relative', zIndex: 1 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  card: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 20, overflow: 'hidden', border: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 4px 20px rgba(139,92,246,0.08)', transition: 'transform 0.2s ease, box-shadow 0.2s ease' },
  imgWrap: { height: 180, background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' as const, overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover' as const },
  outBadge: { position: 'absolute' as const, top: 12, right: 12, background: 'rgba(239,68,68,0.9)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999 },
  cardBody: { padding: '16px 20px 20px' },
  productName: { fontSize: 15, fontWeight: 700, color: '#3730a3', marginBottom: 6, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const },
  price: { fontSize: 22, fontWeight: 900, color: '#7c3aed', marginBottom: 4 },
  stockText: { fontSize: 12, fontWeight: 600, color: '#a78bfa', marginBottom: 12 },
  outBtn: { width: '100%', padding: '11px 0', background: '#f3f4f6', color: '#9ca3af', border: '1.5px solid #e5e7eb', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'not-allowed' as const, fontFamily: "'Nunito', sans-serif" },
  loadWrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #faf5ff, #ede9fe)', fontFamily: "'Nunito', sans-serif" },
  footer: { textAlign: 'center' as const, marginTop: 48, color: '#c4b5fd', fontSize: 12, fontWeight: 600 },
}

export default function ShopPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [shop, setShop] = useState<ShopData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [addedId, setAddedId] = useState<number | null>(null)

  useEffect(() => {
    api.getShop(slug)
      .then(setShop)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  const getCartQty = (productId: number) =>
    cart.find(c => c.product.id === productId)?.quantity ?? 0

  const totalCartItems = cart.reduce((s, c) => s + c.quantity, 0)
  const totalCartPrice = cart.reduce((s, c) => s + Number(c.product.sellingPrice) * c.quantity, 0)

  const addToCart = (product: ShopProduct) => {
    const stock = product.product?.stock ?? product.stock ?? 0
    setCart(prev => {
      const existing = prev.find(c => c.product.id === product.id)
      if (existing) {
        if (existing.quantity >= stock) return prev
        return prev.map(c => c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c)
      }
      return [...prev, { product, quantity: 1 }]
    })
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 800)
  }

  const removeFromCart = (productId: number) =>
    setCart(prev => prev.filter(c => c.product.id !== productId))

  const updateQty = (productId: number, qty: number) => {
    if (qty <= 0) return removeFromCart(productId)
    setCart(prev => prev.map(c => c.product.id === productId ? { ...c, quantity: qty } : c))
  }

  const goCheckout = () => {
    if (cart.length === 0) return
    sessionStorage.setItem('cart', JSON.stringify(cart))
    router.push(`/shop/${slug}/checkout`)
  }

  if (loading) return (
    <div style={S.loadWrap}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'); @keyframes spin { to { transform: rotate(360deg) } }`}</style>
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
        @keyframes pop { 0%,100%{transform:scale(1)} 50%{transform:scale(1.25)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .s-card:hover { transform: translateY(-4px) !important; box-shadow: 0 16px 40px rgba(139,92,246,0.18) !important; }
        .add-btn:hover { transform: scale(1.03); box-shadow: 0 6px 20px rgba(99,102,241,0.45) !important; }
        .cart-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(99,102,241,0.5) !important; }
        .qty-mini:hover { background: #f5f3ff !important; border-color: #a78bfa !important; }
        ::-webkit-scrollbar{width:6px} ::-webkit-scrollbar-track{background:#f5f3ff} ::-webkit-scrollbar-thumb{background:#c4b5fd;border-radius:3px}
      `}</style>

      <div style={S.blob1} /><div style={S.blob2} /><div style={S.blob3} />

      {/* Header */}
      <div style={S.header}>
        <div style={S.headerInner}>
          <div style={S.shopAvatar}>🏪</div>
          <div>
            <p style={S.shopLabel}>ร้านค้าของ</p>
            <h1 style={S.shopName}>{shop?.shopName}</h1>
          </div>
          {/* Cart icon badge */}
          <button
            onClick={() => setCartOpen(true)}
            style={{ marginLeft: 'auto', position: 'relative', background: totalCartItems > 0 ? 'linear-gradient(135deg,#8b5cf6,#6366f1)' : 'rgba(245,243,255,0.9)', border: totalCartItems > 0 ? 'none' : '1.5px solid #c4b5fd', borderRadius: 16, padding: '10px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s', boxShadow: totalCartItems > 0 ? '0 4px 16px rgba(99,102,241,0.35)' : 'none' }}
          >
            <span style={{ fontSize: 20 }}>🛒</span>
            {totalCartItems > 0 && (
              <>
                <span style={{ color: '#fff', fontWeight: 800, fontSize: 14 }}>{totalCartItems} ชิ้น</span>
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 700 }}>฿{totalCartPrice.toLocaleString('th-TH', { minimumFractionDigits: 0 })}</span>
              </>
            )}
            {totalCartItems === 0 && <span style={{ color: '#7c3aed', fontWeight: 700, fontSize: 13 }}>ตะกร้า</span>}
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div style={S.content}>
        <div style={S.grid}>
          {shop?.products.map((product, idx) => {
            const stock = product.product?.stock ?? product.stock ?? 0
            const isOut = stock <= 0
            const inCart = getCartQty(product.id)
            const isAdded = addedId === product.id

            return (
              <div key={product.id} className="s-card" style={{ ...S.card, opacity: isOut ? 0.65 : 1, animation: `fadeUp 0.4s ease ${idx * 0.07}s both` }}>
                <div style={S.imgWrap}>
                  {product.product?.productImage
                    ? <img src={product.product.productImage} alt="" style={S.img} />
                    : <span style={{ fontSize: 48 }}>📦</span>}
                  {isOut && <div style={S.outBadge}>สินค้าหมด</div>}
                  {inCart > 0 && (
                    <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(99,102,241,0.9)', color: '#fff', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, backdropFilter: 'blur(4px)' }}>
                      ในตะกร้า {inCart} ชิ้น
                    </div>
                  )}
                </div>
                <div style={S.cardBody}>
                  <p style={S.productName}>{product.product?.productName || `สินค้า #${product.productId}`}</p>
                  <p style={S.price}>฿{Number(product.sellingPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</p>
                  {!isOut && <p style={S.stockText}>คงเหลือ {stock} ชิ้น</p>}

                  {isOut ? (
                    <button disabled style={S.outBtn}>สินค้าหมดแล้ว</button>
                  ) : inCart > 0 ? (
                    /* ปุ่ม +/- เมื่อมีในตะกร้าแล้ว */
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button className="qty-mini" onClick={() => updateQty(product.id, inCart - 1)}
                        style={{ flex: 1, padding: '10px 0', borderRadius: 12, border: '2px solid #e9d5ff', background: '#faf5ff', color: '#7c3aed', fontSize: 20, fontWeight: 700, cursor: 'pointer', fontFamily: "'Nunito',sans-serif" }}>
                        −
                      </button>
                      <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 900, fontSize: 16, color: '#3730a3' }}>{inCart}</span>
                      <button className="qty-mini" onClick={() => updateQty(product.id, Math.min(inCart + 1, stock))}
                        style={{ flex: 1, padding: '10px 0', borderRadius: 12, border: '2px solid #e9d5ff', background: '#faf5ff', color: '#7c3aed', fontSize: 20, fontWeight: 700, cursor: 'pointer', fontFamily: "'Nunito',sans-serif" }}>
                        +
                      </button>
                    </div>
                  ) : (
                    <button className="add-btn" onClick={() => addToCart(product)}
                      style={{ width: '100%', padding: '11px 0', background: isAdded ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)', fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s', animation: isAdded ? 'pop 0.3s ease' : 'none' }}>
                      {isAdded ? '✓ เพิ่มแล้ว!' : '🛒 เพิ่มลงตะกร้า'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <p style={S.footer}>Powered by ResellerHub ✨</p>
      </div>

      {/* Floating checkout bar */}
      {totalCartItems > 0 && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200, padding: '16px 20px', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', borderTop: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 -8px 32px rgba(139,92,246,0.15)', animation: 'slideUp 0.3s ease' }}>
          <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13, color: '#a78bfa', fontWeight: 700, marginBottom: 2 }}>{totalCartItems} รายการในตะกร้า</p>
              <p style={{ fontSize: 22, fontWeight: 900, color: '#7c3aed', lineHeight: 1 }}>
                ฿{totalCartPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <button className="cart-btn" onClick={goCheckout}
              style={{ padding: '14px 28px', background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', color: '#fff', border: 'none', borderRadius: 16, fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(99,102,241,0.4)', fontFamily: "'Nunito',sans-serif", whiteSpace: 'nowrap' }}>
              สั่งซื้อ →
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300 }}>
          <div onClick={() => setCartOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(55,48,163,0.3)', backdropFilter: 'blur(4px)' }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '100%', maxWidth: 400, background: 'rgba(255,255,255,0.97)', boxShadow: '-8px 0 40px rgba(139,92,246,0.2)', display: 'flex', flexDirection: 'column', animation: 'slideUp 0.25s ease' }}>
            <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid rgba(196,181,253,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: 20, fontWeight: 900, color: '#3730a3' }}>🛒 ตะกร้าสินค้า</h2>
              <button onClick={() => setCartOpen(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#a78bfa' }}>✕</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#c4b5fd' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                  <p style={{ fontWeight: 700 }}>ตะกร้าว่างอยู่</p>
                </div>
              ) : cart.map(item => {
                const stock = item.product.product?.stock ?? item.product.stock ?? 0
                return (
                  <div key={item.product.id} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid rgba(196,181,253,0.2)' }}>
                    <div style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg,#f5f3ff,#ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', border: '1.5px solid rgba(196,181,253,0.3)' }}>
                      {item.product.product?.productImage
                        ? <img src={item.product.product.productImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ fontSize: 22 }}>📦</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: '#3730a3', marginBottom: 4, lineHeight: 1.3 }}>
                        {item.product.product?.productName || `สินค้า #${item.product.productId}`}
                      </p>
                      <p style={{ fontSize: 13, color: '#7c3aed', fontWeight: 800 }}>
                        ฿{(Number(item.product.sellingPrice) * item.quantity).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <button onClick={() => updateQty(item.product.id, item.quantity - 1)}
                          style={{ width: 30, height: 30, borderRadius: 8, border: '1.5px solid #e9d5ff', background: '#faf5ff', color: '#7c3aed', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>−</button>
                        <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 900, color: '#3730a3' }}>{item.quantity}</span>
                        <button onClick={() => updateQty(item.product.id, Math.min(item.quantity + 1, stock))}
                          style={{ width: 30, height: 30, borderRadius: 8, border: '1.5px solid #e9d5ff', background: '#faf5ff', color: '#7c3aed', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>+</button>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.product.id)}
                      style={{ background: 'none', border: 'none', color: '#fca5a5', fontSize: 18, cursor: 'pointer', alignSelf: 'flex-start', padding: 4 }}>🗑</button>
                  </div>
                )
              })}
            </div>

            {cart.length > 0 && (
              <div style={{ padding: '16px 20px 24px', borderTop: '1px solid rgba(196,181,253,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ color: '#9090b0', fontWeight: 700 }}>รวมทั้งหมด</span>
                  <span style={{ fontSize: 22, fontWeight: 900, color: '#7c3aed' }}>฿{totalCartPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
                <button onClick={() => { setCartOpen(false); goCheckout() }}
                  style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(99,102,241,0.4)', fontFamily: "'Nunito',sans-serif" }}>
                  สั่งซื้อ ({totalCartItems} รายการ) →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}