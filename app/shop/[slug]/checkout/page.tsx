'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ChevronLeft, ShoppingCart, Package, User, Phone, MapPin, ArrowRight, Loader2, Sparkles } from 'lucide-react'

interface CartItem {
  product: {
    id: number
    productId: number
    sellingPrice: number
    product?: { productName: string; productImage: string; stock: number }
  }
  quantity: number
}

interface FormData { customerName: string; customerPhone: string; customerAddress: string }
interface FormErrors { customerName?: string; customerPhone?: string; customerAddress?: string }

const API = 'http://localhost:8080/api'

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [cart, setCart] = useState<CartItem[]>([])
  const [form, setForm] = useState<FormData>({ customerName: '', customerPhone: '', customerAddress: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    const stored = sessionStorage.getItem('cart')
    if (!stored) { router.push(`/shop/${slug}`); return }
    const parsed: CartItem[] = JSON.parse(stored)
    if (parsed.length === 0) { router.push(`/shop/${slug}`); return }
    setCart(parsed)
  }, [])

  const totalPrice = cart.reduce((s, c) => s + Number(c.product.sellingPrice) * c.quantity, 0)
  const totalItems = cart.reduce((s, c) => s + c.quantity, 0)

  const validate = () => {
    const e: FormErrors = {}
    if (!form.customerName.trim()) e.customerName = 'กรุณากรอกชื่อ-นามสกุล'
    if (!form.customerPhone.trim()) e.customerPhone = 'กรุณากรอกเบอร์โทรศัพท์'
    else if (!/^\d{10}$/.test(form.customerPhone.trim())) e.customerPhone = 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'
    if (!form.customerAddress.trim()) e.customerAddress = 'กรุณากรอกที่อยู่จัดส่ง'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || cart.length === 0) return
    setSubmitting(true)
    setApiError('')

    try {
      const res = await fetch(`${API}/customer/shops/${slug}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({
            shopProductId: item.product.id,
            quantity: item.quantity,
          })),
          customerName:    form.customerName,
          customerPhone:   form.customerPhone,
          customerAddress: form.customerAddress,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'เกิดข้อผิดพลาด' }))
        throw new Error(err.message || 'เกิดข้อผิดพลาด')
      }

      const data = await res.json()
      sessionStorage.removeItem('cart')
      router.push(`/shop/${slug}/payment/${data.orderNumber}`)

    } catch (e: any) {
      setApiError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 font-sans relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="fixed -bottom-16 -left-16 w-72 h-72 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-xl mx-auto px-5 py-12 relative z-10">
        <Button variant="ghost" onClick={() => router.push(`/shop/${slug}`)} className="mb-8 text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> กลับไปร้านค้า
        </Button>

        <div className="flex items-center gap-3 mb-2">
          <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
            <span className="text-[10px] font-black text-primary uppercase tracking-widest">ขั้นตอนที่ 1 / 2</span>
          </div>
          <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
        </div>
        <h1 className="text-3xl font-black text-foreground mb-10">ข้อมูลการสั่งซื้อ</h1>

        {/* รายการสินค้า */}
        <Card className="border-border/50 bg-background/80 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/5 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">รายการสินค้า ({totalItems} ชิ้น)</h3>
            </div>
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.product.id} className="flex gap-4 p-4 bg-muted/30 rounded-2xl border border-border/10 items-center">
                  <div className="w-16 h-16 bg-background rounded-xl overflow-hidden shadow-sm shrink-0 border border-border/50 flex items-center justify-center">
                    {item.product.product?.productImage ? (
                      <img src={item.product.product.productImage} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <Package className="w-8 h-8 text-muted-foreground/20" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground text-sm truncate mb-1">
                      {item.product.product?.productName || `สินค้า #${item.product.productId}`}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {item.quantity} ชิ้น × ฿{Number(item.product.sellingPrice).toLocaleString()}
                    </p>
                  </div>
                  <p className="font-black text-primary">
                    ฿{(Number(item.product.sellingPrice) * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ข้อมูลจัดส่ง */}
        <Card className="border-border/50 bg-background/80 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/5 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">ข้อมูลที่อยู่จัดส่ง</h3>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">ชื่อ-นามสกุลผู้รับ *</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="เช่น สมชาย ใจดี" 
                    className={`pl-12 h-14 bg-muted/20 border-border rounded-2xl focus:border-primary transition-all font-bold ${errors.customerName ? 'border-destructive/50 focus:border-destructive' : ''}`}
                    value={form.customerName} 
                    onChange={e => setForm({ ...form, customerName: e.target.value })} 
                  />
                </div>
                {errors.customerName && <p className="text-[10px] font-bold text-destructive ml-1">{errors.customerName}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">เบอร์โทรศัพท์ติดต่อ *</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="tel"
                    placeholder="0812345678" 
                    className={`pl-12 h-14 bg-muted/20 border-border rounded-2xl focus:border-primary transition-all font-bold ${errors.customerPhone ? 'border-destructive/50 focus:border-destructive' : ''}`}
                    value={form.customerPhone} 
                    onChange={e => setForm({ ...form, customerPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })} 
                  />
                </div>
                {errors.customerPhone ? <p className="text-[10px] font-bold text-destructive ml-1">{errors.customerPhone}</p> : <p className="text-[10px] font-bold text-muted-foreground/50 ml-1 italic tracking-widest">Phone number (10 digits)</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">ที่อยู่สำหรับการจัดส่ง *</label>
                <Textarea 
                  rows={3}
                  placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์" 
                  className={`bg-muted/20 border-border rounded-2xl focus:border-primary transition-all font-bold resize-none p-4 ${errors.customerAddress ? 'border-destructive/50 focus:border-destructive' : ''}`}
                  value={form.customerAddress} 
                  onChange={e => setForm({ ...form, customerAddress: e.target.value })} 
                />
                {errors.customerAddress && <p className="text-[10px] font-bold text-destructive ml-1">{errors.customerAddress}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* สรุปยอด */}
        <Card className="border-primary/20 bg-primary/5 rounded-[2rem] shadow-xl shadow-primary/5 mb-8 border-2 border-dashed">
          <CardContent className="p-8">
            <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-6 text-center">สรุปรายการสั่งซื้อ</h3>
            <div className="space-y-3 mb-8">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-bold truncate max-w-[70%]">
                    {item.product.product?.productName || `สินค้า #${item.product.productId}`} <span className="text-primary ml-1">×{item.quantity}</span>
                  </span>
                  <span className="font-black text-foreground shrink-0">
                    ฿{(Number(item.product.sellingPrice) * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-px bg-primary/10 mb-6" />
            <div className="flex justify-between items-center">
              <span className="font-black text-foreground text-lg uppercase tracking-widest">ยอดรวมทั้งสิ้น</span>
              <span className="text-4xl font-black text-primary tracking-tight">
                ฿{totalPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        {apiError && (
          <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-2xl border border-destructive/20 font-bold mb-6 animate-shake text-center">
            ⚠ {apiError}
          </div>
        )}

        <Button 
          onClick={handleSubmit} 
          disabled={submitting}
          className="w-full h-20 bg-gradient-to-r from-primary via-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-[0.98] transition-all text-white font-black text-xl rounded-[2.5rem] shadow-2xl shadow-primary/30 group disabled:opacity-50"
        >
          {submitting ? (
            <span className="flex items-center gap-3"><Loader2 className="w-6 h-6 animate-spin" strokeWidth={3} /> กำลังดำเนินการ...</span>
          ) : (
            <span className="flex items-center gap-3">ยืนยันคำสั่งซื้อ ({totalItems} รายการ) <ArrowRight className="w-7 h-7 group-hover:translate-x-3 transition-transform" strokeWidth={3} /></span>
          )}
        </Button>
      </div>
    </div>
  )
}