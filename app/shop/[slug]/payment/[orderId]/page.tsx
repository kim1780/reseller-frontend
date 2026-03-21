'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, CreditCard, ChevronLeft, Package, Sparkles, Loader2, ArrowRight, Zap } from 'lucide-react'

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
  }, [orderNumber])

  useEffect(() => {
    if (!paid) return
    if (countdown <= 0) { router.push(`/track-order?order=${orderNumber}`); return }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [paid, countdown, orderNumber, router])

  const handlePay = async () => {
    setPaying(true); setError('')
    try { await api.payOrder(orderNumber); setPaid(true) }
    catch (e: any) { setError(e.message) }
    finally { setPaying(false) }
  }

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex flex-col items-center justify-center p-6 text-center">
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" strokeWidth={3} />
      <p className="text-muted-foreground font-bold animate-pulse">กำลังโหลดข้อมูลการชำระเงิน...</p>
    </div>
  )

  if (paid) return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 font-sans relative overflow-x-hidden flex items-center justify-center p-5">
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="fixed -bottom-16 -left-16 w-72 h-72 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-md w-full text-center relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/30 border-4 border-background scale-110">
          <CheckCircle2 className="w-14 h-14 text-white" strokeWidth={3} />
        </div>
        
        <h1 className="text-4xl font-black text-foreground mb-3 tracking-tight">ชำระเงินสำเร็จ! 🎉</h1>
        <p className="text-muted-foreground font-medium mb-10">ระบบได้รับยอดชำระและกำลังดำเนินการจัดส่งสินค้า</p>

        <Card className="border-border/50 bg-background/80 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-emerald-500/5 mb-8 overflow-hidden border-2">
          <CardContent className="p-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-border/10 pb-4">
                <span className="text-muted-foreground font-bold">เลขที่ออเดอร์</span>
                <span className="font-black text-primary text-lg">{orderNumber}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground font-bold">สถานะการจัดส่ง</span>
                <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest">
                  ● รอดำเนินการ
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/5 border-dashed rounded-2xl p-6 mb-10">
          <p className="text-muted-foreground font-bold text-sm">
            ระบบกำลังพาไปหน้าติดตามพัสดุใน <span className="text-primary text-2xl font-black mx-1">{countdown}</span> วินาที...
          </p>
        </Card>

        <Button 
          onClick={() => router.push(`/track-order?order=${orderNumber}`)} 
          className="w-full h-16 bg-gradient-to-r from-primary to-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-lg"
        >
          ติดตามออเดอร์เดี๋ยวนี้ →
        </Button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 font-sans relative overflow-x-hidden">
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="fixed -bottom-16 -left-16 w-72 h-72 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-lg mx-auto px-5 py-12 relative z-10">
        <Button variant="ghost" onClick={() => router.back()} className="mb-8 text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> ย้อนกลับ
        </Button>

        <div className="flex items-center gap-3 mb-2">
          <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
            <span className="text-[10px] font-black text-primary uppercase tracking-widest">ขั้นตอนที่ 2 / 2</span>
          </div>
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
        </div>
        <h1 className="text-3xl font-black text-foreground mb-10">ชำระเงิน</h1>

        <div className="bg-amber-500/10 border-2 border-dashed border-amber-500/30 rounded-3xl p-6 mb-8 flex gap-4 items-start">
          <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
            <Zap className="w-6 h-6 text-white" fill="white" />
          </div>
          <div>
            <p className="text-amber-700 dark:text-amber-500 font-black text-sm uppercase tracking-wider mb-1">ระบบจำลองการชำระเงิน</p>
            <p className="text-amber-600/80 dark:text-amber-500/80 text-xs font-bold leading-relaxed">กดปุ่ม "จ่ายเงิน" ด้านล่างเพื่อดำเนินการต่อ ไม่ต้องใช้บัตรเครดิตจริง</p>
          </div>
        </div>

        {order && (
          <div className="space-y-6">
            <Card className="border-border/50 bg-background/80 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Package className="w-4 h-4 text-primary" />
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">สรุปรายการสั่งซื้อ</h3>
                </div>

                <div className="space-y-3 mb-8">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex gap-4 p-3 bg-muted/30 rounded-2xl border border-border/10 items-center">
                      <div className="w-12 h-12 bg-background rounded-xl overflow-hidden shadow-sm shrink-0 border border-border/50 flex items-center justify-center">
                        {item.productImage ? (
                          <img src={item.productImage} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <Package className="w-6 h-6 text-muted-foreground/20" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-foreground text-xs truncate mb-0.5">{item.productName || 'สินค้า'}</p>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">
                          {item.quantity} ชิ้น × ฿{Number(item.sellingPrice).toLocaleString()}
                        </p>
                      </div>
                      <p className="font-black text-primary text-sm whitespace-nowrap">
                        ฿{(Number(item.sellingPrice) * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-primary/10 mb-6" />

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground font-black uppercase tracking-[0.15em]">เลขที่ออเดอร์</span>
                    <span className="font-black text-foreground">{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground font-black uppercase tracking-[0.15em]">ชื่อผู้สั่ง</span>
                    <span className="font-black text-foreground">{order.customerName}</span>
                  </div>
                </div>

                <div className="h-px bg-primary/10 my-6" />

                <div className="flex justify-between items-center px-1">
                  <span className="font-black text-foreground uppercase tracking-[0.1em]">ยอดที่ต้องชำระ</span>
                  <span className="text-3xl font-black text-primary tracking-tight">
                    ฿{Number(order.totalAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-background/40 backdrop-blur-md rounded-3xl p-10 text-center border-2 border-dashed group hover:border-primary/30 transition-colors">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-indigo-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-4 border-2 border-primary/20 group-hover:scale-110 transition-transform duration-500">
                <CreditCard className="w-10 h-10 text-primary" strokeWidth={2.5} />
              </div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">ระบบจำลอง — ไม่ต้องสแกน</p>
            </Card>

            {error && (
              <div className="bg-destructive/10 text-destructive text-xs p-4 rounded-2xl border border-destructive/20 font-bold animate-shake text-center">
                ⚠ {error}
              </div>
            )}

            <div className="space-y-4 pt-4">
              <Button 
                onClick={handlePay} 
                disabled={paying}
                className="w-full h-20 bg-gradient-to-r from-primary via-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-[0.98] transition-all text-white font-black text-xl rounded-[2.5rem] shadow-2xl shadow-primary/30 group"
              >
                {paying ? (
                  <span className="flex items-center gap-3"><Loader2 className="w-6 h-6 animate-spin" strokeWidth={3} /> กำลังดำเนินการ...</span>
                ) : (
                  <span className="flex items-center gap-3">💳 จ่ายเงิน (จำลอง) <ArrowRight className="w-7 h-7 group-hover:translate-x-3 transition-transform" strokeWidth={3} /></span>
                )}
              </Button>
              
              <Button 
                variant="ghost" 
                onClick={() => router.push(`/track-order?order=${orderNumber}`)} 
                className="w-full h-12 text-muted-foreground hover:text-primary font-bold rounded-2xl underline decoration-primary/20 underline-offset-8"
              >
                ข้ามไปติดตามออเดอร์
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}