'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Store, Mail, Lock, ArrowRight, Shield, Users,
  Sparkles, Wallet, ShoppingBag, Zap,
} from 'lucide-react'

const API = 'http://localhost:8080/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showNotification, setShowNotification] = useState(false)

  const [stats, setStats] = useState({
    totalResellers: 0,
    totalOrders: 0,
    totalSales: 0,
  })
  const [latestOrder, setLatestOrder] = useState<any>(null)

  const router = useRouter()

  useEffect(() => {
    // ดึงสถิติจริงจาก Backend
    fetch(`${API}/public/stats`)
      .then(res => res.json())
      .then(data => {
        setStats({
          totalResellers: data.totalResellers || 0,
          totalOrders: data.totalOrders || 0,
          totalSales: data.totalSales || 0,
        })
        if (data.latestOrder) {
          setLatestOrder(data.latestOrder)
        }
      })
      .catch(err => console.error('Error fetching stats:', err))

    const timer = setTimeout(() => setShowNotification(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  const fmt = (n: number) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 }).format(n)

  const fmtCompact = (n: number) => {
    if (n >= 1000000) return `฿${(n / 1000000).toFixed(1)}M+`
    if (n >= 1000) return `฿${(n / 1000).toFixed(0)}K+`
    return `฿${n}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (res.ok) {
        const user = await res.json()
        localStorage.setItem('currentUser', JSON.stringify(user))
        const role = user.role?.toLowerCase() ?? ''
        if (role === 'admin') {
          window.location.href = '/admin/dashboard'
        } else if (role === 'reseller') {
          window.location.href = '/reseller/dashboard'
        } else {
          setError(`เข้าสู่ระบบสำเร็จ แต่ไม่พบสิทธิ์ (Role: ${user.role})`)
          setIsLoading(false)
        }
      } else {
        setError(await res.text() || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
        setIsLoading(false)
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจสอบว่าเปิด Spring Boot แล้ว')
      setIsLoading(false)
    }
  }

  const fillTestAccount = (type: 'admin' | 'reseller1' | 'reseller2') => {
    if (type === 'admin') { setEmail('admin@resellerhub.com'); setPassword('admin123') }
    else if (type === 'reseller1') { setEmail('minnie@shop.com'); setPassword('minnie123') }
    else { setEmail('nan@shop.com'); setPassword('nan123') }
  }

  return (
    <div className="min-h-screen flex">
      {/* ===== Left Side ===== */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-background to-pink-500/10 p-12 flex-col justify-between relative overflow-hidden border-r border-border/50">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-32 right-16 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-purple-500/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Store className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary via-pink-500 to-purple-500 bg-clip-text text-transparent">ResellerHub</span>
          </div>
          <p className="text-primary/80 text-sm font-medium flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4" /> ระบบตัวแทนจำหน่ายออนไลน์
          </p>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-4 text-center">
            <h1 className="text-5xl font-black text-foreground leading-tight">
              ขายได้ทุกที่<br />
              <span className="bg-gradient-to-r from-primary via-pink-500 to-purple-500 bg-clip-text text-transparent">กำไรทุกออเดอร์</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md leading-relaxed mx-auto font-medium">
              เปิดร้านออนไลน์ส่วนตัวฟรี · เลือกสินค้า · ตั้งราคาเอง<br />
              รับกำไรทันทีทุกครั้งที่มีการสั่งซื้อ
            </p>
          </div>

          <div className="space-y-4 max-w-sm mx-auto">
            <div className={`transform transition-all duration-500 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-background/80 backdrop-blur-md rounded-2xl p-4 shadow-xl shadow-primary/10 border border-border/50">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-foreground">ออเดอร์ล่าสุด!</span>
                      <span className="text-[10px] text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded uppercase">{latestOrder?.orderNumber || '...'}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {latestOrder
                        ? <>ลูกค้า: <span className="font-bold text-foreground">{latestOrder.customerName}</span> · {fmt(latestOrder.totalAmount)}</>
                        : 'กำลังโหลด...'}
                    </p>
                    {latestOrder && (
                      <div className="flex items-center gap-1 mt-1">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-wider">กำไร +{fmt(latestOrder.resellerProfit)} เข้า Wallet แล้ว</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className={`transform transition-all duration-500 delay-300 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-gradient-to-r from-pink-600 via-pink-500 to-purple-600 rounded-2xl p-5 shadow-xl shadow-pink-500/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                <div className="flex items-center gap-2 text-white/90 mb-3">
                  <Wallet className="w-4 h-4 text-pink-200" />
                  <span className="text-xs font-bold uppercase tracking-widest">ยอดขายระบบ (รวมทุกร้าน)</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white/70 text-[10px] font-bold uppercase mb-1">ยอดรวมทั้งหมด</p>
                    <p className="text-4xl font-black text-white tracking-tight">{fmtCompact(stats.totalSales)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/90 text-sm font-black">{stats.totalOrders.toLocaleString()}</p>
                    <p className="text-white/60 text-[10px] uppercase font-bold">ออเดอร์</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={`transform transition-all duration-500 delay-500 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-background/60 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <ShoppingBag className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">ตัวแทนในระบบ</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                      <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Live Active</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg text-primary font-black">{stats.totalResellers.toLocaleString()}</span>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">ร้านค้า</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex gap-12 justify-center border-t border-border/30 pt-8 mt-4">
          <div className="text-center group cursor-default">
            <p className="text-3xl font-black text-primary group-hover:scale-110 transition-transform">{stats.totalResellers}+</p>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mt-1">ตัวแทน</p>
          </div>
          <div className="text-center group cursor-default">
            <p className="text-3xl font-black text-pink-500 group-hover:scale-110 transition-transform">{stats.totalOrders}+</p>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mt-1">ออเดอร์</p>
          </div>
          <div className="text-center group cursor-default">
            <p className="text-3xl font-black bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent group-hover:scale-110 transition-transform">{fmtCompact(stats.totalSales)}</p>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mt-1">ยอดขาย</p>
          </div>
        </div>
      </div>

      {/* ===== Right Side ===== */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-primary/5 via-background to-pink-500/5">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Store className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent">ResellerHub</span>
          </div>

          <div className="bg-background/80 backdrop-blur-sm rounded-3xl shadow-2xl shadow-primary/10 border border-border/50 p-8">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-br from-primary/10 to-pink-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Store className="w-7 h-7 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">ยินดีต้อนรับกลับ</h1>
              <p className="text-muted-foreground mb-6">เข้าสู่ระบบเพื่อจัดการร้านของคุณ</p>
            </div>


            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest ml-1">อีเมล</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                  <Input type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-12 h-14 bg-muted/30 border-border rounded-2xl focus:border-primary focus:ring-primary/20 focus:bg-background transition-all" required />
                </div>
              </div>
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest ml-1">รหัสผ่าน</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                  <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-12 h-14 bg-muted/30 border-border rounded-2xl focus:border-primary focus:ring-primary/20 focus:bg-background transition-all" required />
                </div>
              </div>
              {error && <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-2xl border border-destructive/20 font-medium animate-shake">{error}</div>}
              <Button type="submit" disabled={isLoading} className="w-full h-14 bg-gradient-to-r from-primary via-pink-500 to-purple-600 hover:scale-[1.02] active:scale-[0.98] transition-all text-white font-bold text-lg rounded-2xl shadow-xl shadow-primary/20 overflow-hidden relative group">
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                {isLoading
                  ? <span className="flex items-center gap-2 relative z-10"><span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />กำลังตรวจสอบ...</span>
                  : <span className="flex items-center gap-2 relative z-10">เข้าสู่ระบบ <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" /></span>}
              </Button>
            </form>

            <div className="mt-8 text-center space-y-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-border/50" />
                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Socialize</span>
                <div className="flex-1 h-px bg-border/50" />
              </div>
              <button type="button" onClick={() => router.push('/register')} className="w-full h-14 rounded-2xl border-2 border-primary/20 text-primary font-bold text-sm hover:bg-primary/5 transition-all flex items-center justify-center gap-2 group">
                <Store className="w-5 h-5 group-hover:scale-110 transition-transform" /> สมัครเป็นตัวแทนฟรี <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <div className="flex items-center justify-center gap-2 py-2">
                <div className="w-1.5 h-1.5 bg-primary/40 rounded-full" />
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Secure Enterprise Access
                </p>
                <div className="w-1.5 h-1.5 bg-primary/40 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}