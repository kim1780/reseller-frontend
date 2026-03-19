'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Store, Mail, Lock, ArrowRight, User, Phone, MapPin, ShoppingBag } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    shopName: '', address: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess('')

    if (form.password !== form.confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน'); return
    }
    if (form.password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return
    }

    setIsLoading(true)
    try {
      const res = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          shopName: form.shopName,
          address: form.address,
        }),
      })

      const text = await res.text()
      if (res.ok) {
        setSuccess('สมัครสำเร็จ! รอ Admin อนุมัติก่อนเข้าใช้งานได้')
        setTimeout(() => router.push('/'), 2500)
      } else {
        setError(text || 'เกิดข้อผิดพลาด กรุณาลองใหม่')
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจสอบว่าเปิด Spring Boot แล้ว')
    } finally {
      setIsLoading(false)
    }
  }

  const fields = [
    { key: 'name',            label: 'ชื่อ-นามสกุล *',    placeholder: 'เช่น สมชาย ใจดี',         icon: User,      type: 'text' },
    { key: 'email',           label: 'อีเมล *',             placeholder: 'your@email.com',           icon: Mail,      type: 'email' },
    { key: 'phone',           label: 'เบอร์โทรศัพท์ *',     placeholder: '0812345678',               icon: Phone,     type: 'tel' },
    { key: 'shopName',        label: 'ชื่อร้านค้า *',       placeholder: 'เช่น Kim Shop Phayao',    icon: ShoppingBag, type: 'text' },
    { key: 'password',        label: 'รหัสผ่าน *',          placeholder: 'อย่างน้อย 6 ตัวอักษร',   icon: Lock,      type: 'password' },
    { key: 'confirmPassword', label: 'ยืนยันรหัสผ่าน *',   placeholder: 'กรอกรหัสผ่านอีกครั้ง',   icon: Lock,      type: 'password' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-sky-50 via-white to-pink-50">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-pink-400 rounded-2xl flex items-center justify-center shadow-lg">
            <Store className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-pink-500 bg-clip-text text-transparent">
            ResellerHub
          </span>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl shadow-pink-100/30 border border-white/50 p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">สมัครเป็นตัวแทน</h1>
            <p className="text-gray-500 text-sm">สร้างบัญชีและเปิดร้านของคุณ รอ Admin อนุมัติ</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ key, label, placeholder, icon: Icon, type }) => (
              <div key={key} className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type={type}
                    placeholder={placeholder}
                    value={form[key as keyof typeof form]}
                    onChange={set(key)}
                    className="pl-11 h-11 bg-white border-gray-200 rounded-xl focus:border-pink-400 focus:ring-pink-400"
                    required
                  />
                </div>
              </div>
            ))}

            {/* ที่อยู่ */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">ที่อยู่</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
                <textarea
                  placeholder="ที่อยู่สำหรับติดต่อ (ไม่บังคับ)"
                  value={form.address}
                  onChange={set('address')}
                  rows={2}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 resize-none"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-100">
                ⚠ {error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-xl border border-emerald-100">
                ✅ {success}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-sky-500 via-pink-500 to-purple-500 hover:opacity-90 text-white font-medium text-base rounded-xl shadow-lg shadow-pink-200/50 mt-2"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังสมัคร...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  สมัครเป็นตัวแทน <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>
          </form>

          <div className="text-center mt-6">
            <div className="text-center mt-4">
              <p className="text-sm text-gray-500">
                ยังไม่มีบัญชี?{' '}
                <button
                  type="button"
                  onClick={() => router.push('/register')}
                  className="text-pink-600 font-semibold hover:text-pink-700 underline underline-offset-2"
                >
                  สมัครเป็นตัวแทนฟรี →
                </button>
              </p>
            </div>
            <p className="text-sm text-gray-500">
              มีบัญชีแล้ว?{' '}
              <button
                onClick={() => router.push('/')}
                className="text-pink-600 font-semibold hover:text-pink-700"
              >
                เข้าสู่ระบบ
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}