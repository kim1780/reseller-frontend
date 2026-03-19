'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'

interface ProductInfo {
  id: number
  productId: number
  sellingPrice: number
  product?: { productName: string; productImage: string; stock: number }
}
interface FormData { customerName: string; customerPhone: string; customerAddress: string; quantity: number }
interface FormErrors { customerName?: string; customerPhone?: string; customerAddress?: string; quantity?: string }

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 40%, #e0f2fe 100%)', fontFamily: "'Nunito', sans-serif", position: 'relative', overflowX: 'hidden' },
  blob1: { position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(196,181,253,0.35)', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(186,230,253,0.4)', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none' },
  wrap: { maxWidth: 560, margin: '0 auto', padding: '32px 20px 100px', position: 'relative', zIndex: 1 },
  backBtn: { display: 'flex', alignItems: 'center', gap: 6, color: '#a78bfa', fontSize: 13, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 28, padding: 0, fontFamily: "'Nunito', sans-serif" },
  stepPill: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(196,181,253,0.3)', border: '1.5px solid #c4b5fd', borderRadius: 999, padding: '5px 14px', marginBottom: 10 },
  title: { fontSize: 28, fontWeight: 900, color: '#3730a3', marginBottom: 28 },
  productCard: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 18, padding: 16, marginBottom: 24, border: '1.5px solid rgba(196,181,253,0.4)', display: 'flex', gap: 16, alignItems: 'center', boxShadow: '0 4px 20px rgba(139,92,246,0.08)' },
  productImg: { width: 64, height: 64, borderRadius: 14, background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', border: '1.5px solid rgba(196,181,253,0.3)' },
  section: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderRadius: 20, padding: '24px 20px', marginBottom: 16, border: '1.5px solid rgba(196,181,253,0.4)', boxShadow: '0 4px 20px rgba(139,92,246,0.06)' },
  label: { fontSize: 12, fontWeight: 800, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 8 },
  input: { width: '100%', padding: '12px 16px', borderRadius: 12, border: '2px solid #e9d5ff', background: '#faf5ff', color: '#3730a3', fontSize: 15, fontWeight: 600, fontFamily: "'Nunito', sans-serif", outline: 'none', transition: 'border 0.2s, box-shadow 0.2s' },
  inputError: { borderColor: '#fca5a5' },
  errMsg: { color: '#ef4444', fontSize: 12, fontWeight: 700, marginTop: 5 },
  hint: { color: '#c4b5fd', fontSize: 11, fontWeight: 600, marginTop: 5 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 12 },
  qtyBtn: { width: 44, height: 44, borderRadius: 12, border: '2px solid #e9d5ff', background: '#faf5ff', color: '#7c3aed', fontSize: 20, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s' },
  summaryCard: { background: 'linear-gradient(135deg, rgba(245,243,255,0.9), rgba(237,233,254,0.9))', backdropFilter: 'blur(12px)', borderRadius: 20, padding: '20px', marginBottom: 20, border: '2px solid rgba(196,181,253,0.5)', boxShadow: '0 4px 20px rgba(139,92,246,0.1)' },
  divider: { height: 1, background: 'linear-gradient(90deg, transparent, #c4b5fd, transparent)', margin: '14px 0' },
  submitBtn: { width: '100%', padding: '16px', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 16, fontSize: 16, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(99,102,241,0.4)', fontFamily: "'Nunito', sans-serif", transition: 'all 0.2s' },
  errBox: { background: 'rgba(254,226,226,0.8)', border: '1.5px solid #fca5a5', borderRadius: 12, padding: '12px 16px', marginBottom: 16, color: '#ef4444', fontSize: 13, fontWeight: 700 },
}

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = params.slug as string
  const productId = searchParams.get('productId')
  const [product, setProduct] = useState<ProductInfo | null>(null)
  const [form, setForm] = useState<FormData>({ customerName: '', customerPhone: '', customerAddress: '', quantity: 1 })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedProduct')
    if (stored) setProduct(JSON.parse(stored))
    else if (productId) router.push(`/shop/${slug}`)
  }, [])

  const total = product ? Number(product.sellingPrice) * form.quantity : 0

  const validate = () => {
    const e: FormErrors = {}
    if (!form.customerName.trim()) e.customerName = 'กรุณากรอกชื่อ-นามสกุล'
    if (!form.customerPhone.trim()) e.customerPhone = 'กรุณากรอกเบอร์โทรศัพท์'
    else if (!/^\d{10}$/.test(form.customerPhone.trim())) e.customerPhone = 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'
    if (!form.customerAddress.trim()) e.customerAddress = 'กรุณากรอกที่อยู่จัดส่ง'
    if (form.quantity < 1) e.quantity = 'จำนวนขั้นต่ำ 1 ชิ้น'
    else if (product?.product?.stock && form.quantity > product.product.stock) e.quantity = `สินค้าคงเหลือ ${product.product.stock} ชิ้น`
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || !product) return
    setSubmitting(true); setApiError('')
    try {
      const result = await api.checkout(slug, { shopProductId: product.id, customerName: form.customerName, customerPhone: form.customerPhone, customerAddress: form.customerAddress, quantity: form.quantity })
      router.push(`/shop/${slug}/payment/${result.orderNumber}`)
    } catch (e: any) { setApiError(e.message) }
    finally { setSubmitting(false) }
  }

  const inp = (extra?: React.CSSProperties) => ({ ...S.input, ...extra })

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        input:focus, textarea:focus { border-color: #8b5cf6 !important; box-shadow: 0 0 0 4px rgba(139,92,246,0.12) !important; }
        .sub-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(99,102,241,0.5) !important; }
        .qty-btn:hover { background: #f5f3ff !important; border-color: #a78bfa !important; }
      `}</style>
      <div style={S.blob1} /><div style={S.blob2} />
      <div style={S.wrap}>
        <button onClick={() => router.push(`/shop/${slug}`)} style={S.backBtn}>← กลับไปร้านค้า</button>

        <div style={S.stepPill}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#7c3aed' }}>ขั้นตอนที่ 1 / 2</span>
        </div>
        <h1 style={S.title}>ข้อมูลการสั่งซื้อ</h1>

        {product && (
          <div style={S.productCard}>
            <div style={S.productImg}>
              {product.product?.productImage ? <img src={product.product.productImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 28 }}>📦</span>}
            </div>
            <div>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#3730a3', marginBottom: 4 }}>{product.product?.productName || `สินค้า #${product.productId}`}</p>
              <p style={{ fontSize: 20, fontWeight: 900, color: '#7c3aed' }}>฿{Number(product.sellingPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })} / ชิ้น</p>
            </div>
          </div>
        )}

        <div style={S.section}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={S.label}>ชื่อ-นามสกุล *</label>
              <input type="text" placeholder="เช่น สมชาย ใจดี" style={inp(errors.customerName ? S.inputError : {})} value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} />
              {errors.customerName && <p style={S.errMsg}>{errors.customerName}</p>}
            </div>
            <div>
              <label style={S.label}>เบอร์โทรศัพท์ *</label>
              <input type="tel" placeholder="0812345678" style={inp(errors.customerPhone ? S.inputError : {})} value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
              {errors.customerPhone ? <p style={S.errMsg}>{errors.customerPhone}</p> : <p style={S.hint}>ตัวเลข 10 หลัก</p>}
            </div>
            <div>
              <label style={S.label}>ที่อยู่จัดส่ง *</label>
              <textarea rows={3} placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์" style={{ ...inp(errors.customerAddress ? S.inputError : {}), resize: 'none' } as React.CSSProperties} value={form.customerAddress} onChange={e => setForm({ ...form, customerAddress: e.target.value })} />
              {errors.customerAddress && <p style={S.errMsg}>{errors.customerAddress}</p>}
            </div>
            <div>
              <label style={S.label}>จำนวนสินค้า *</label>
              <div style={S.qtyRow}>
                <button className="qty-btn" onClick={() => setForm({ ...form, quantity: Math.max(1, form.quantity - 1) })} style={S.qtyBtn}>−</button>
                <input type="number" min={1} style={{ ...inp(), textAlign: 'center', width: 80 }} value={form.quantity} onChange={e => setForm({ ...form, quantity: Math.max(1, parseInt(e.target.value) || 1) })} />
                <button className="qty-btn" onClick={() => setForm({ ...form, quantity: form.quantity + 1 })} style={S.qtyBtn}>+</button>
              </div>
              {errors.quantity && <p style={S.errMsg}>{errors.quantity}</p>}
            </div>
          </div>
        </div>

        <div style={S.summaryCard}>
          <p style={{ fontSize: 12, fontWeight: 800, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>สรุปคำสั่งซื้อ</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: '#9090b0', fontSize: 14, fontWeight: 600 }}>ราคาต่อชิ้น</span>
            <span style={{ fontWeight: 700, color: '#3730a3' }}>฿{Number(product?.sellingPrice || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#9090b0', fontSize: 14, fontWeight: 600 }}>จำนวน</span>
            <span style={{ fontWeight: 700, color: '#3730a3' }}>{form.quantity} ชิ้น</span>
          </div>
          <div style={S.divider} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#3730a3', fontSize: 15 }}>ยอดรวมทั้งสิ้น</span>
            <span style={{ fontSize: 26, fontWeight: 900, color: '#7c3aed' }}>฿{total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {apiError && <div style={S.errBox}>⚠ {apiError}</div>}

        <button className="sub-btn" onClick={handleSubmit} disabled={submitting} style={{ ...S.submitBtn, opacity: submitting ? 0.7 : 1 }}>
          {submitting ? 'กำลังดำเนินการ...' : 'ยืนยันคำสั่งซื้อ →'}
        </button>
      </div>
    </div>
  )
}
