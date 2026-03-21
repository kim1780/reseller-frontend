'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Search, Package, CheckCircle, Clock, Truck, ChevronLeft, MapPin } from 'lucide-react'

interface OrderData { orderNumber: string; customerName: string; status: string; totalAmount: number; quantity: number }

const STATUS_MAP: Record<string, { label: string; color: string; icon: any; step: number }> = {
  'รอชำระเงิน':  { label: 'รอชำระเงิน',  color: 'text-amber-500', icon: <Clock className="w-4 h-4" />, step: 1 },
  'รอดำเนินการ': { label: 'รอดำเนินการ', color: 'text-primary', icon: <Package className="w-4 h-4" />, step: 2 },
  'กำลังจัดส่ง': { label: 'กำลังจัดส่ง', color: 'text-purple-500', icon: <Truck className="w-4 h-4" />, step: 3 },
  'จัดส่งแล้ว':  { label: 'จัดส่งแล้ว',  color: 'text-emerald-500', icon: <CheckCircle className="w-4 h-4" />, step: 4 },
  'pending':   { label: 'รอดำเนินการ', color: 'text-amber-500', icon: <Clock className="w-4 h-4" />, step: 1 },
  'confirmed': { label: 'ยืนยันแล้ว',  color: 'text-primary', icon: <Package className="w-4 h-4" />, step: 2 },
  'shipped':   { label: 'กำลังจัดส่ง', color: 'text-purple-500', icon: <Truck className="w-4 h-4" />, step: 3 },
  'completed': { label: 'จัดส่งสำเร็จแล้ว',  color: 'text-emerald-500', icon: <CheckCircle className="w-4 h-4" />, step: 4 },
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

  const si = order ? (STATUS_MAP[order.status] || { label: order.status, color: 'text-purple-500', icon: <Search className="w-4 h-4" />, step: 0 }) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 font-sans relative overflow-x-hidden">
      {/* Background Blobs */}
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="fixed -bottom-16 -left-16 w-72 h-72 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-lg mx-auto px-5 py-12 relative z-10">
        <Button variant="ghost" onClick={() => router.back()} className="mb-8 text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> ย้อนกลับ
        </Button>

        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/10 border border-primary/20 scale-110">
            <MapPin className="w-10 h-10 text-primary animate-bounce font-bold tracking-widest text-center mx-auto" strokeWidth={3} />
          </div>
          <h1 className="text-3xl font-black text-foreground mb-2">ติดตามออเดอร์</h1>
          <p className="text-muted-foreground font-medium">กรอกเลขออเดอร์เพื่อตรวจสอบสถานะ</p>
        </div>

        {/* Search */}
        <div className="flex gap-3 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="เช่น ORD-1749123456789" 
              className="pl-12 h-14 bg-background/80 backdrop-blur-sm border-2 border-primary/10 rounded-2xl focus:border-primary transition-all font-bold text-foreground"
              value={input} 
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button 
            onClick={() => handleSearch()} 
            disabled={loading || !input.trim()}
            className="h-14 px-8 bg-gradient-to-r from-primary to-indigo-600 text-white font-black rounded-2xl shadow-lg shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            {loading ? '...' : 'ค้นหา'}
          </Button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 bg-background/40 backdrop-blur-sm rounded-3xl border border-border/50">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" strokeWidth={3} />
            <p className="text-muted-foreground font-bold">กำลังค้นหา...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <Card className="border-destructive/30 bg-destructive/5 text-center p-10 rounded-3xl animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-xl font-bold text-destructive mb-2">ไม่พบออเดอร์นี้</h3>
            <p className="text-muted-foreground font-medium">{error}</p>
          </Card>
        )}

        {/* Result */}
        {order && !loading && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Status card */}
            <Card className="border-border/50 bg-background/80 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/5 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">เลขที่ออเดอร์</p>
                    <p className="text-xl font-black text-primary">{order.orderNumber}</p>
                  </div>
                  {si && (
                    <Badge variant="outline" className={`py-1.5 px-3.5 rounded-full border-primary/20 bg-primary/10 ${si.color} flex items-center gap-1.5 font-bold`}>
                      {si.icon}
                      {si.label}
                    </Badge>
                  )}
                </div>

                {/* Progress */}
                <div className="relative h-2.5 bg-muted rounded-full overflow-hidden mb-3">
                  <div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-indigo-500 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${Math.max(5, ((si?.step || 0) / 4) * 100)}%` }} 
                  />
                </div>
                <div className="flex justify-between">
                  {['รอชำระ', 'รอดำเนิน', 'กำลังส่ง', 'สำเร็จ'].map((s, i) => (
                    <span key={s} className={`text-[10px] font-black uppercase tracking-wider ${(si?.step || 0) > i ? 'text-primary' : 'text-muted-foreground/40'}`}>{s}</span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Details */}
            <Card className="border-border/50 bg-background/80 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/5">
              <CardContent className="p-6">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-6">รายละเอียดออเดอร์</p>
                <div className="space-y-4">
                  {[
                    ['ชื่อผู้สั่ง', order.customerName],
                    ['จำนวนสินค้า', `${order.quantity} ชิ้น`]
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center bg-muted/30 p-3 rounded-xl border border-border/10">
                      <span className="text-muted-foreground font-bold text-sm">{k}</span>
                      <span className="font-black text-foreground text-sm">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent my-6" />
                <div className="flex justify-between items-center px-2">
                  <span className="font-bold text-foreground">ยอดรวมทั้งหมด</span>
                  <span className="text-3xl font-black text-primary">฿{Number(order.totalAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </CardContent>
            </Card>

            {order.status === 'รอชำระเงิน' && (
              <Card className="border-amber-500/30 bg-amber-500/5 text-center p-6 rounded-3xl border-2 border-dashed">
                <p className="text-amber-600 dark:text-amber-500 font-bold mb-4 flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5 mr-1" /> ออเดอร์นี้ยังไม่ได้ชำระเงิน
                </p>
                <Button 
                  onClick={() => router.push(`/shop/unknown/payment/${order.orderNumber}`)} 
                  className="bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl px-8 shadow-lg shadow-amber-500/20"
                >
                  ไปหน้าชำระเงิน →
                </Button>
              </Card>
            )}
          </div>
        )}

        {!searched && !loading && (
          <div className="text-center text-muted-foreground/30 py-20 animate-pulse">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12" />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.3em]">กรอกเลขออเดอร์เพื่อเริ่มต้น</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-primary font-bold animate-pulse">กำลังโหลด...</div>}>
      <TrackOrderContent />
    </Suspense>
  )
}
