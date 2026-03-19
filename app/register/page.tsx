'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Store, Mail, Lock, ArrowRight, User,
  Phone, MapPin, ShoppingBag, CheckCircle, XCircle,
} from 'lucide-react'

// ✅ ย้ายออกนอก component หลัก — ไม่สร้างใหม่ทุก render
function InputField({
  fieldKey, label, placeholder, icon: Icon, type = 'text',
  value, onChange, onBlur, error, valid,
}: {
  fieldKey: string
  label: string
  placeholder: string
  icon: React.ElementType
  type?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
  error: string
  valid: boolean
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={`pl-11 pr-10 h-11 bg-white rounded-xl transition-colors
            ${error
              ? 'border-red-400 focus:border-red-400 focus:ring-red-400'
              : valid
              ? 'border-emerald-400 focus:border-emerald-400 focus:ring-emerald-400'
              : 'border-gray-200 focus:border-pink-400 focus:ring-pink-400'
            }`}
        />
        {(error || valid) && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            {valid
              ? <CheckCircle className="w-4 h-4 text-emerald-500" />
              : <XCircle className="w-4 h-4 text-red-400" />
            }
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

// ========== Validation Rules ==========
function validateField(key: string, value: string, password?: string): string {
  switch (key) {
    case 'name':
      return !value.trim() ? 'กรุณากรอกชื่อ-นามสกุล' : ''
    case 'email':
      if (!value.trim()) return 'กรุณากรอกอีเมล'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'รูปแบบอีเมลไม่ถูกต้อง'
      return ''
    case 'phone':
      if (!value.trim()) return 'กรุณากรอกเบอร์โทรศัพท์'
      if (!/^[0-9]{10}$/.test(value.replace(/-/g, ''))) return 'เบอร์โทรต้องเป็นตัวเลข 10 หลัก'
      return ''
    case 'shopName':
      return !value.trim() ? 'กรุณากรอกชื่อร้านค้า' : ''
    case 'password':
      if (!value) return 'กรุณากรอกรหัสผ่าน'
      if (value.length < 8) return 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'
      return ''
    case 'confirmPassword':
      if (!value) return 'กรุณายืนยันรหัสผ่าน'
      if (value !== password) return 'รหัสผ่านไม่ตรงกัน'
      return ''
    case 'address':
      return !value.trim() ? 'กรุณากรอกที่อยู่' : ''
    default:
      return ''
  }
}

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    confirmPassword: '', shopName: '', address: '',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }))
  }

  const handleBlur = (key: string) => () => {
    setTouched(prev => ({ ...prev, [key]: true }))
  }

  const getError = (key: string) => {
    if (!touched[key]) return ''
    return validateField(key, form[key as keyof typeof form], form.password)
  }

  const isValid = (key: string) =>
    touched[key] && !validateField(key, form[key as keyof typeof form], form.password)

  const allValid = ['name', 'email', 'phone', 'shopName', 'password', 'confirmPassword', 'address']
    .every(k => !validateField(k, form[k as keyof typeof form], form.password))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // touch ทุก field
    const allTouched: Record<string, boolean> = {}
    ;['name', 'email', 'phone', 'shopName', 'password', 'confirmPassword', 'address'].forEach(k => {
      allTouched[k] = true
    })
    setTouched(allTouched)

    if (!allValid) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วนและถูกต้อง')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
          shopName: form.shopName.trim(),
          address: form.address.trim(),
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

  const addrError = getError('address')
  const addrValid = isValid('address')

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-sky-50 via-white to-pink-50">
      <div className="w-full max-w-lg">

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

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <InputField
              fieldKey="name" label="ชื่อ-นามสกุล *" placeholder="เช่น สมชาย ใจดี"
              icon={User} value={form.name}
              onChange={handleChange('name')} onBlur={handleBlur('name')}
              error={getError('name')} valid={isValid('name')}
            />
            <InputField
              fieldKey="email" label="อีเมล *" placeholder="your@email.com"
              icon={Mail} type="email" value={form.email}
              onChange={handleChange('email')} onBlur={handleBlur('email')}
              error={getError('email')} valid={isValid('email')}
            />
            <InputField
              fieldKey="phone" label="เบอร์โทรศัพท์ * (10 หลัก)" placeholder="0812345678"
              icon={Phone} type="tel" value={form.phone}
              onChange={handleChange('phone')} onBlur={handleBlur('phone')}
              error={getError('phone')} valid={isValid('phone')}
            />
            <InputField
              fieldKey="shopName" label="ชื่อร้านค้า *" placeholder="เช่น Kim Shop Phayao"
              icon={ShoppingBag} value={form.shopName}
              onChange={handleChange('shopName')} onBlur={handleBlur('shopName')}
              error={getError('shopName')} valid={isValid('shopName')}
            />
            <InputField
              fieldKey="password" label="รหัสผ่าน * (อย่างน้อย 8 ตัว)" placeholder="••••••••"
              icon={Lock} type="password" value={form.password}
              onChange={handleChange('password')} onBlur={handleBlur('password')}
              error={getError('password')} valid={isValid('password')}
            />
            <InputField
              fieldKey="confirmPassword" label="ยืนยันรหัสผ่าน *" placeholder="กรอกรหัสผ่านอีกครั้ง"
              icon={Lock} type="password" value={form.confirmPassword}
              onChange={handleChange('confirmPassword')} onBlur={handleBlur('confirmPassword')}
              error={getError('confirmPassword')} valid={isValid('confirmPassword')}
            />

            {/* ที่อยู่ */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">ที่อยู่ *</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3 w-4 h-4 text-gray-400" />
                <textarea
                  placeholder="ที่อยู่สำหรับติดต่อ (บังคับ)"
                  value={form.address}
                  onChange={handleChange('address')}
                  onBlur={handleBlur('address')}
                  rows={2}
                  className={`w-full pl-11 pr-10 py-2.5 bg-white border rounded-xl text-sm focus:outline-none resize-none transition-colors
                    ${addrError
                      ? 'border-red-400 focus:border-red-400'
                      : addrValid
                      ? 'border-emerald-400 focus:border-emerald-400'
                      : 'border-gray-200 focus:border-pink-400'
                    }`}
                />
                {(addrError || addrValid) && (
                  <div className="absolute right-3 top-3 pointer-events-none">
                    {addrValid
                      ? <CheckCircle className="w-4 h-4 text-emerald-500" />
                      : <XCircle className="w-4 h-4 text-red-400" />
                    }
                  </div>
                )}
              </div>
              {addrError && <p className="text-xs text-red-500">{addrError}</p>}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-100 flex items-start gap-2">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />{error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-xl border border-emerald-100 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />{success}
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
            <p className="text-sm text-gray-500">
              มีบัญชีแล้ว?{' '}
              <button onClick={() => router.push('/')} className="text-pink-600 font-semibold hover:text-pink-700">
                เข้าสู่ระบบ
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}