'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Users, CheckCircle, XCircle, Search, Mail, Phone, MapPin } from 'lucide-react'

// กำหนดโครงสร้างข้อมูลให้ตรงกับ AdminUserEntity ของ Backend
interface Reseller {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: string; // 'pending', 'approved', 'rejected'
}

export default function AdminResellers() {
  const [resellers, setResellers] = useState<Reseller[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // 1. ฟังก์ชันดึงข้อมูลตัวแทนจำหน่ายทั้งหมด
  const fetchResellers = async () => {
    try {
      setIsLoading(true)
      const res = await fetch('http://localhost:8080/api/admin/resellers/all')
      if (res.ok) {
        const data = await res.json()
        setResellers(data)
      }
    } catch (error) {
      console.error('Error fetching resellers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // โหลดข้อมูลเมื่อเปิดหน้าเว็บครั้งแรก
  useEffect(() => {
    fetchResellers()
  }, [])

  // 2. ฟังก์ชันอนุมัติตัวแทน (Approve)
  const handleApprove = async (id: number) => {
    if (!confirm('ยืนยันการ "อนุมัติ" ตัวแทนคนนี้?')) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/resellers/${id}/approve`, { 
        method: 'PUT' 
      })
      if (res.ok) {
        alert('อนุมัติตัวแทนเรียบร้อยแล้ว!')
        fetchResellers() // รีเฟรชข้อมูลในตาราง
      } else {
        alert(await res.text())
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์')
    }
  }

  // 3. ฟังก์ชันปฏิเสธตัวแทน (Reject)
  const handleReject = async (id: number) => {
    if (!confirm('ยืนยันการ "ปฏิเสธ" ตัวแทนคนนี้?')) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/resellers/${id}/reject`, { 
        method: 'PUT' 
      })
      if (res.ok) {
        alert('ปฏิเสธตัวแทนเรียบร้อยแล้ว')
        fetchResellers() // รีเฟรชข้อมูลในตาราง
      } else {
        alert(await res.text())
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์')
    }
  }

  // ค้นหาจากชื่อ หรือ อีเมล
  const filteredResellers = resellers.filter(r => 
    r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resellers</h1>
          <p className="text-gray-500 mt-1">จัดการและอนุมัติสิทธิ์ตัวแทนจำหน่าย</p>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="ค้นหาชื่อ หรือ อีเมลตัวแทน..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 rounded-xl border-gray-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* Resellers Table */}
      <Card className="shadow-sm border-gray-100 overflow-hidden rounded-2xl">
        <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            รายชื่อตัวแทนทั้งหมด ({filteredResellers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">ID</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">ข้อมูลตัวแทน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">ติดต่อ & ที่อยู่</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">สถานะ</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        กำลังโหลดข้อมูล...
                      </div>
                    </td>
                  </tr>
                ) : filteredResellers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-500">
                      ไม่พบข้อมูลตัวแทนจำหน่าย
                    </td>
                  </tr>
                ) : (
                  filteredResellers.map((user, index) => (
                    <tr 
                      key={user.id} 
                      className={`border-b border-gray-50 hover:bg-indigo-50/30 transition-colors ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                    >
                      {/* ID */}
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {user.id}
                        </span>
                      </td>

                      {/* ชื่อ */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-sky-50 rounded-full flex items-center justify-center font-bold text-indigo-600">
                            {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{user.name}</p>
                          </div>
                        </div>
                      </td>

                      {/* ข้อมูลการติดต่อ */}
                      <td className="py-4 px-6 space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="w-4 h-4 mr-2 text-gray-400" /> {user.email}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="w-4 h-4 mr-2 text-gray-400" /> {user.phone}
                        </div>
                        {user.address && (
                          <div className="flex items-start text-sm text-gray-500 mt-1">
                            <MapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-400 shrink-0" />
                            <span className="line-clamp-1 truncate max-w-[200px]" title={user.address}>
                              {user.address}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* สถานะ */}
                      <td className="py-4 px-6 text-center">
                        {user.status === 'pending' && (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100 px-3 py-1">
                            รออนุมัติ
                          </Badge>
                        )}
                        {user.status === 'approved' && (
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 px-3 py-1">
                            อนุมัติแล้ว
                          </Badge>
                        )}
                        {user.status === 'rejected' && (
                          <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100 px-3 py-1">
                            ปฏิเสธ
                          </Badge>
                        )}
                      </td>

                      {/* ปุ่มจัดการ */}
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          {user.status === 'pending' ? (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => handleApprove(user.id)} 
                                className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm rounded-lg"
                              >
                                <CheckCircle className="w-4 h-4 mr-1.5" /> อนุมัติ
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => handleReject(user.id)} 
                                className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 rounded-lg"
                              >
                                <XCircle className="w-4 h-4 mr-1.5" /> ปฏิเสธ
                              </Button>
                            </>
                          ) : (
                            <span className="text-sm font-medium text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">
                              ดำเนินการแล้ว
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}