'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Users, ShoppingCart, DollarSign, Clock, TrendingUp } from 'lucide-react'
import { useAdminDashboard } from '@/hooks/use-queries'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { format, parseISO } from 'date-fns'
import { th } from 'date-fns/locale'

interface DashboardStats {
  totalSales: number;
  totalProfit: number;
  totalOrders: number;
  pendingOrders: number;
  totalResellers: number;
  pendingResellers: number;
}

export default function AdminDashboard() {
  const { data: dashboardData, isLoading } = useAdminDashboard()
  const stats = dashboardData?.stats

  if (isLoading) return <div className="text-center py-20 text-gray-500">กำลังโหลดข้อมูล...</div>
  if (!stats) return <div className="text-center py-20 text-red-500">ไม่สามารถเชื่อมต่อฐานข้อมูลได้</div>

  // ฟังก์ชันแปลงตัวเลขเป็นเงินบาท
  const formatMoney = (amount: number) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount || 0)

  // เตรียมข้อมูลสำหรับกราฟ
  const chartData = dashboardData?.orders?.reduce((acc: any[], order: any) => {
    if (!order.createdAt) return acc
    const dateStr = format(parseISO(order.createdAt), 'dd MMM', { locale: th })
    const existing = acc.find(item => item.date === dateStr)
    const amount = order.totalAmount || 0
    const profit = order.resellerProfit || 0
    
    if (existing) {
      existing.sales += amount
      existing.profit += profit
    } else {
      acc.push({ date: dateStr, sales: amount, profit: profit })
    }
    return acc
  }, [])?.slice(0, 7).reverse() || [] // ดึง 7 วันล่าสุดมาแล้วกลับด้านให้เรียงอดีต -> ปัจจุบัน

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">ภาพรวมระบบทั้งหมด</p>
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
        <Card className="shadow-sm border-border">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">ออเดอร์ทั้งหมด</p>
                <h3 className="text-2xl font-bold text-foreground">{stats.totalOrders} รายการ</h3>
                <p className="text-sm text-amber-500 mt-2 flex items-center">
                  <Clock className="w-4 h-4 mr-1" /> รอดำเนินการ {stats.pendingOrders} รายการ
                </p>
              </div>
              <div className="p-3 bg-sky-500/10 text-sky-500 rounded-xl"><ShoppingCart className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>

        {/* กล่องตัวแทนจำหน่าย */}
        <Card className="shadow-sm border-border">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">ตัวแทนจำหน่าย (อนุมัติแล้ว)</p>
                <h3 className="text-2xl font-bold text-foreground">{stats.totalResellers} คน</h3>
                <p className="text-sm text-red-500 mt-2 flex items-center">
                  <Clock className="w-4 h-4 mr-1" /> รออนุมัติ {stats.pendingResellers} คน
                </p>
              </div>
              <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl"><Users className="w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* กราฟสรุปยอดขาย 7 วันล่าสุด */}
      <Card className="shadow-sm border-border">
        <CardHeader className="pb-4 border-b border-border/50">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            กราฟสรุปยอดขาย 7 วันล่าสุด
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {chartData.length > 0 ? (
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.5 }} dy={10} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value.toLocaleString()}`} tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.5 }} dx={-10} />
                  <Tooltip
                    cursor={{ fill: 'currentColor', opacity: 0.1 }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [formatMoney(value), undefined]}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="sales" name="ยอดขายรวม" fill="oklch(0.5 0.25 260)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="profit" name="กำไรตัวแทน" fill="oklch(0.6 0.2 150)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <TrendingUp className="w-12 h-12 mb-3 text-muted/30" />
              <p>ยังไม่มีข้อมูลออเดอร์ให้แสดงกราฟ</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}