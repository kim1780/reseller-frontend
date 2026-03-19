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

  const [stats, setStats] = useState({ totalResellers: 0, totalOrders: 0, totalSales: 0 })
  const [latestOrder, setLatestOrder] = useState<{
    customerName: string; totalAmount: number; resellerProfit: number; orderNumber: string
  } | null>(null)

  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => setShowNotification(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [dashRes, ordersRes] = await Promise.all([
          fetch(`${API}/admin/dashboard/stats`),
          fetch(`${API}/admin/orders/all`),
        ])
        if (dashRes.ok) {
          const dash = await dashRes.json()
          setStats({
            totalResellers: dash.totalResellers ?? 0,
            totalOrders: dash.totalOrders ?? 0,
            totalSales: Number(dash.totalSales ?? 0),
          })
        }
        if (ordersRes.ok) {
          const orders = await ordersRes.json()
          if (Array.isArray(orders) && orders.length > 0) {
            const o = orders[0]
            setLatestOrder({
              customerName: o.customerName || 'ลูกค้า',
              totalAmount: Number(o.totalAmount ?? 0),
              resellerProfit: Number(o.resellerProfit ?? 0),
              orderNumber: o.orderNumber || '',
            })
          }
        }
      } catch {
        // ใช้ค่า default เงียบๆ ถ้า backend ไม่พร้อม
      }
    }
    fetchStats()
  }, [])

  const fmt = (n: number) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 }).format(n)

  const fmtCompact = (n: number) => {
    if (n >= 1000000) return `฿${(n / 1000000).toFixed(1)}M+`
    if (n >= 1000) return `฿${(n / 1000).toFixed(0)}K+`
    return `฿${n}`
  }

  // ✅ แก้แล้ว: ใช้ window.location.href แทน router.push
  // เพื่อให้ auth-context อ่าน localStorage ใหม่สมบูรณ์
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

        // บันทึก user ลง localStorage ก่อน
        localStorage.setItem('currentUser', JSON.stringify(user))

        // ✅ ใช้ window.location.href — force reload หน้าใหม่
        // ทำให้ auth-context อ่าน localStorage ได้สมบูรณ์ ไม่ต้องรีหลายรอบ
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
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-sky-100 via-pink-50 to-sky-50 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-sky-200/40 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-32 right-16 w-96 h-96 bg-pink-200/40 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-purple-200/30 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-400 via-pink-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-200/50">
              <Store className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-sky-600 via-pink-500 to-purple-500 bg-clip-text text-transparent">ResellerHub</span>
          </div>
          <p className="text-sky-600/80 text-sm font-medium flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> ระบบตัวแทนจำหน่ายออนไลน์
          </p>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-gray-800 leading-tight">
              ขายได้ทุกที่<br />
              <span className="bg-gradient-to-r from-sky-500 via-pink-500 to-purple-500 bg-clip-text text-transparent">กำไรทุกออเดอร์</span>
            </h1>
            <p className="text-gray-600 text-lg max-w-md leading-relaxed">
              เปิดร้านออนไลน์ส่วนตัวฟรี · เลือกสินค้า · ตั้งราคาเอง<br />
              รับกำไรทันทีทุกครั้งที่มีการสั่งซื้อ
            </p>
          </div>

          <div className="space-y-4 max-w-sm">
            <div className={`transform transition-all duration-500 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-xl shadow-pink-100/50 border border-white/50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">ออเดอร์ล่าสุด!</span>
                      <span className="text-xs text-gray-400">{latestOrder?.orderNumber || '...'}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {latestOrder
                        ? <>ลูกค้า: <span className="font-semibold text-gray-800">{latestOrder.customerName}</span> · {fmt(latestOrder.totalAmount)}</>
                        : 'กำลังโหลด...'}
                    </p>
                    {latestOrder && (
                      <p className="text-sm text-green-600 font-medium mt-1">กำไร +{fmt(latestOrder.resellerProfit)} เข้า Wallet แล้ว</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className={`transform transition-all duration-500 delay-300 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl p-4 shadow-xl shadow-pink-200/50">
                <div className="flex items-center gap-2 text-white/80 mb-2">
                  <Wallet className="w-4 h-4" />
                  <span className="text-sm">ยอดขายระบบ (รวมทุกร้าน)</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white/70 text-xs">ยอดรวม</p>
                    <p className="text-3xl font-bold text-white">{fmt(stats.totalSales)}</p>
                  </div>
                  <p className="text-white/80 text-sm font-medium">{stats.totalOrders} ออเดอร์</p>
                </div>
              </div>
            </div>

            <div className={`transform transition-all duration-500 delay-500 ${showNotification ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-sky-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">ตัวแทนในระบบ</p>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-xs text-green-600">Active</span>
                    </div>
                  </div>
                </div>
                <span className="text-sm text-sky-600 font-bold">{stats.totalResellers} ร้าน</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex gap-8">
          <div className="text-center">
            <p className="text-3xl font-bold text-sky-600">{stats.totalResellers}+</p>
            <p className="text-gray-500 text-sm">ตัวแทน</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-pink-500">{stats.totalOrders}+</p>
            <p className="text-gray-500 text-sm">ออเดอร์</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold bg-gradient-to-r from-sky-500 to-pink-500 bg-clip-text text-transparent">{fmtCompact(stats.totalSales)}</p>
            <p className="text-gray-500 text-sm">ยอดขาย</p>
          </div>
        </div>
      </div>

      {/* ===== Right Side ===== */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-sky-50 via-white to-pink-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-pink-400 rounded-2xl flex items-center justify-center shadow-lg">
              <Store className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-pink-500 bg-clip-text text-transparent">ResellerHub</span>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl shadow-pink-100/30 border border-white/50 p-8">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-br from-sky-100 to-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Store className="w-7 h-7 text-pink-500" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">ยินดีต้อนรับกลับ</h1>
              <p className="text-gray-500 mb-6">เข้าสู่ระบบเพื่อจัดการร้านของคุณ</p>
            </div>

            <div className="bg-gradient-to-r from-sky-50 to-pink-50 rounded-2xl p-4 mb-6 border border-sky-100/50">
              <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" /> บัญชีทดสอบ (อิงจาก Database)
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => fillTestAccount('admin')} className="bg-white hover:bg-sky-50 border-sky-200 text-sky-700 rounded-xl">
                  <Shield className="w-3.5 h-3.5 mr-1.5" />Admin
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => fillTestAccount('reseller1')} className="bg-white hover:bg-pink-50 border-pink-200 text-pink-700 rounded-xl">
                  <Users className="w-3.5 h-3.5 mr-1.5" />Reseller 1
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => fillTestAccount('reseller2')} className="bg-white hover:bg-pink-50 border-pink-200 text-pink-700 rounded-xl">
                  <Users className="w-3.5 h-3.5 mr-1.5" />Reseller 2
                </Button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">อีเมล</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-12 h-12 bg-white border-gray-200 rounded-xl focus:border-pink-400 focus:ring-pink-400" required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">รหัสผ่าน</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input type="password" placeholder="รหัสผ่านของคุณ" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-12 h-12 bg-white border-gray-200 rounded-xl focus:border-pink-400 focus:ring-pink-400" required />
                </div>
              </div>
              {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-100">{error}</div>}
              <Button type="submit" disabled={isLoading} className="w-full h-12 bg-gradient-to-r from-sky-500 via-pink-500 to-purple-500 hover:from-sky-600 hover:via-pink-600 hover:to-purple-600 text-white font-medium text-base rounded-xl shadow-lg shadow-pink-200/50">
                {isLoading
                  ? <span className="flex items-center gap-2"><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />กำลังเข้าสู่ระบบ...</span>
                  : <span className="flex items-center gap-2">เข้าสู่ระบบ <ArrowRight className="w-5 h-5" /></span>}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-400">หรือ</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>
              <button type="button" onClick={() => router.push('/register')} className="w-full h-12 rounded-xl border-2 border-pink-200 text-pink-600 font-semibold text-sm hover:bg-pink-50 transition-colors flex items-center justify-center gap-2">
                <Store className="w-4 h-4" /> สมัครเป็นตัวแทนฟรี →
              </button>
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> เชื่อมต่อฐานข้อมูลระบบ (Database)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}