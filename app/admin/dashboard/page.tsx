'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Users, ShoppingCart, DollarSign, Clock } from 'lucide-react'

interface DashboardStats {
  totalSales: number;
  totalProfit: number;
  totalOrders: number;
  pendingOrders: number;
  totalResellers: number;
  pendingResellers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // ฟังก์ชันเชื่อม API ดึงข้อมูลสถิติ
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/admin/dashboard/stats')
        if (res.ok) {
          const data = await res.json()
          setStats(data)
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (isLoading) return <div className="text-center py-20 text-gray-500">กำลังโหลดข้อมูล...</div>
  if (!stats) return <div className="text-center py-20 text-red-500">ไม่สามารถเชื่อมต่อฐานข้อมูลได้</div>

  // ฟังก์ชันแปลงตัวเลขเป็นเงินบาท
  const formatMoney = (amount: number) => 
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount || 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">ภาพรวมระบบทั้งหมด</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* กล่องยอดขายรวม */}
        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-indigo-100 mb-1">ยอดขายรวมทั้งหมด</p>
                <h3 className="text-3xl font-bold">{formatMoney(stats.totalSales)}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl"><DollarSign className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>

        {/* กล่องกำไรของตัวแทน */}
        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-emerald-100 mb-1">กำไรตัวแทนทั้งหมด</p>
                <h3 className="text-3xl font-bold">{formatMoney(stats.totalProfit)}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl"><DollarSign className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>

        {/* กล่องออเดอร์ */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">ออเดอร์ทั้งหมด</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalOrders} รายการ</h3>
                <p className="text-sm text-amber-500 mt-2 flex items-center">
                  <Clock className="w-4 h-4 mr-1" /> รอดำเนินการ {stats.pendingOrders} รายการ
                </p>
              </div>
              <div className="p-3 bg-sky-100 text-sky-600 rounded-xl"><ShoppingCart className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>

        {/* กล่องตัวแทนจำหน่าย */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">ตัวแทนจำหน่าย (อนุมัติแล้ว)</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalResellers} คน</h3>
                <p className="text-sm text-red-500 mt-2 flex items-center">
                  <Clock className="w-4 h-4 mr-1" /> รออนุมัติ {stats.pendingResellers} คน
                </p>
              </div>
              <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Users className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}