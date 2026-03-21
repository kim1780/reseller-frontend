'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/mock-data'
import {
  DollarSign, TrendingUp, TrendingDown, ShoppingCart,
  Truck, Store, Package, BarChart3, Award, ArrowUpRight,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAdminReports } from '@/hooks/use-queries'

interface ShopSale {
  shopId: number
  shopName: string
  orderCount: number
  sales: number
  profit: number
}

interface BestSeller {
  name: string
  stock: number
  imageUrl?: string
}

interface ReportData {
  totalSales: number
  adminRevenue: number
  totalResellerProfit: number
  deliveredCount: number
  shopSales: ShopSale[]
  bestSellers: BestSeller[]
}

const PAGE_SIZE = 5

export default function AdminReports() {
  const { data, isLoading } = useAdminReports()
  
  const [shopPage, setShopPage] = useState(1)
  const [productPage, setProductPage] = useState(1)

  const totalSales          = data?.totalSales ?? 0
  const adminRevenue        = data?.adminRevenue ?? 0
  const totalResellerProfit = data?.totalResellerProfit ?? 0
  const deliveredCount      = data?.deliveredCount ?? 0
  const shopSales: ShopSale[] = data?.shopSales ?? []
  const bestSellers: BestSeller[] = data?.bestSellers ?? []
  const profitMargin        = totalSales > 0 ? ((totalResellerProfit / totalSales) * 100).toFixed(1) : '0'

  if (isLoading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-1">สรุปรายงานยอดขายและผลการดำเนินงาน</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="border-0 shadow-lg shadow-primary/20 bg-gradient-to-br from-sky-500 to-sky-600 text-white overflow-hidden relative rounded-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sky-100 text-sm font-medium">ยอดขายรวม</p>
                <p className="text-3xl font-bold mt-2">{formatCurrency(totalSales)}</p>
                <p className="text-sky-200 text-xs mt-2">จากออเดอร์ที่ชำระแล้ว</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-emerald-500/20 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white overflow-hidden relative rounded-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">รายได้ Admin (ต้นทุน)</p>
                <p className="text-3xl font-bold mt-2">{formatCurrency(adminRevenue)}</p>
                <p className="text-emerald-200 text-xs mt-2">ต้นทุนสินค้าทั้งหมด</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-purple-500/20 bg-gradient-to-br from-purple-500 to-purple-600 text-white overflow-hidden relative rounded-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">กำไรรวมของตัวแทน</p>
                <p className="text-3xl font-bold mt-2">{formatCurrency(totalResellerProfit)}</p>
                <p className="text-purple-200 text-xs mt-2">ตัวแทนได้รับทั้งหมด</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-green-500/20 bg-gradient-to-br from-green-500 to-green-600 text-white overflow-hidden relative rounded-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">ออเดอร์จัดส่งแล้ว</p>
                <p className="text-3xl font-bold mt-2">{deliveredCount}</p>
                <p className="text-green-200 text-xs mt-2">สำเร็จ</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profit Summary */}
      <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-4 bg-muted/30">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            สรุปกำไรขาดทุน
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-sky-500/5 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-sky-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-6 h-6 text-sky-500" />
              </div>
              <p className="text-sm text-muted-foreground mb-2 font-medium">ยอดขายรวม</p>
              <p className="text-3xl font-bold text-sky-500">{formatCurrency(totalSales)}</p>
            </div>
            <div className="bg-amber-500/5 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-amber-500" />
              </div>
              <p className="text-sm text-muted-foreground mb-2 font-medium">ต้นทุน (Admin Revenue)</p>
              <p className="text-3xl font-bold text-amber-500">{formatCurrency(adminRevenue)}</p>
            </div>
            <div className="bg-emerald-500/5 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
              <p className="text-sm text-muted-foreground mb-2 font-medium">กำไรสุทธิ (ตัวแทน)</p>
              <p className="text-3xl font-bold text-emerald-500">{formatCurrency(totalResellerProfit)}</p>
              <p className="text-sm mt-2 font-medium text-emerald-500 flex items-center justify-center gap-1">
                <ArrowUpRight className="w-4 h-4" /> Margin {profitMargin}%
              </p>
            </div>
          </div>

          <div className="mt-6 p-5 bg-primary/5 rounded-xl border border-primary/10">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">หมายเหตุ:</strong> ตัวแทนได้รับกำไร = ราคาที่ตั้งขาย - ราคาทุนสินค้า x จำนวนที่ขายได้
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Shop */}
        <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="pb-4 bg-muted/30">
            <CardTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Store className="w-4 h-4 text-primary" />
              </div>
              ยอดขายแต่ละร้าน
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {shopSales.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Store className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">ไม่มีข้อมูล</p>
                </div>
              ) : shopSales.slice((shopPage - 1) * PAGE_SIZE, shopPage * PAGE_SIZE).map((shop, index) => {
                const globalIndex = (shopPage - 1) * PAGE_SIZE + index
                return (
                  <div key={shop.shopId} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-sky-50/50 rounded-xl transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md ${
                        globalIndex === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-500' :
                        globalIndex === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                        globalIndex === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' : 'bg-muted'
                      }`}>
                        {globalIndex === 0 ? <Award className="w-5 h-5" /> : globalIndex + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{shop.shopName}</p>
                        <p className="text-xs text-gray-500">{shop.orderCount} ออเดอร์</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatCurrency(shop.sales)}</p>
                      <p className="text-xs text-emerald-600 font-medium">กำไร {formatCurrency(shop.profit)}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination Controls */}
            {shopSales.length > PAGE_SIZE && (
              <div className="flex items-center justify-center gap-4 mt-6">
                <Button variant="outline" size="sm" onClick={() => setShopPage(p => p - 1)} disabled={shopPage === 1} className="rounded-lg">
                  <ChevronLeft className="w-4 h-4 mr-1" /> ก่อนหน้า
                </Button>
                <span className="text-sm font-medium text-gray-500">หน้า {shopPage} / {Math.ceil(shopSales.length / PAGE_SIZE)}</span>
                <Button variant="outline" size="sm" onClick={() => setShopPage(p => p + 1)} disabled={shopPage === Math.ceil(shopSales.length / PAGE_SIZE)} className="rounded-lg">
                  ถัดไป <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Best Selling Products */}
        <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="pb-4 bg-muted/30">
            <CardTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-primary" />
              </div>
              สินค้าขายดี (stock น้อยสุด)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {bestSellers.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">ไม่มีข้อมูล</p>
                </div>
              ) : bestSellers.slice((productPage - 1) * PAGE_SIZE, productPage * PAGE_SIZE).map((product, index) => {
                const globalIndex = (productPage - 1) * PAGE_SIZE + index
                return (
                  <div key={globalIndex} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-sky-50/50 rounded-xl transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md ${
                        globalIndex === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-500' :
                        globalIndex === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                        globalIndex === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' : 'bg-muted'
                      }`}>
                        {globalIndex === 0 ? <Award className="w-5 h-5" /> : globalIndex + 1}
                      </div>
                      <div className="flex items-center gap-3">
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        )}
                        <p className="font-semibold text-gray-900">{product.name}</p>
                      </div>
                    </div>
                    <Badge className="bg-sky-100 text-sky-700 border-sky-200 font-semibold">
                      stock: {product.stock}
                    </Badge>
                  </div>
                )
              })}
            </div>

            {/* Pagination Controls */}
            {bestSellers.length > PAGE_SIZE && (
              <div className="flex items-center justify-center gap-4 mt-6">
                <Button variant="outline" size="sm" onClick={() => setProductPage(p => p - 1)} disabled={productPage === 1} className="rounded-lg">
                  <ChevronLeft className="w-4 h-4 mr-1" /> ก่อนหน้า
                </Button>
                <span className="text-sm font-medium text-gray-500">หน้า {productPage} / {Math.ceil(bestSellers.length / PAGE_SIZE)}</span>
                <Button variant="outline" size="sm" onClick={() => setProductPage(p => p + 1)} disabled={productPage === Math.ceil(bestSellers.length / PAGE_SIZE)} className="rounded-lg">
                  ถัดไป <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}