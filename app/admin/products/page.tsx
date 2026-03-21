'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Search, Pencil, Trash2, Package, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAdminProducts, useAddProduct, useEditProduct, useDeleteProduct } from '@/hooks/use-queries'

export interface Product {
  id: number
  name: string
  costPrice: number
  minPrice: number
  stock: number
  imageUrl?: string
  category?: string
}

const PAGE_SIZE = 10

export default function AdminProducts() {
  const [searchTerm, setSearchTerm] = useState('')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [formData, setFormData] = useState({
    name: '', description: '', costPrice: 0, minPrice: 0, stock: 0, category: '', sku: '', imageUrl: '',
  })

  const { data: products = [], isLoading } = useAdminProducts()
  const addProduct = useAddProduct()
  const editProduct = useEditProduct()
  const deleteProduct = useDeleteProduct()

  const filtered = products
    .filter((p: Product) => p.name?.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.id - a.id)

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openCreateDialog = () => {
    setEditingProduct(null)
    setFormData({ name: '', description: '', costPrice: 0, minPrice: 0, stock: 0, category: '', sku: '', imageUrl: '' })
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name, description: '', costPrice: product.costPrice,
      minPrice: product.minPrice, stock: product.stock,
      category: product.category || '', sku: '', imageUrl: product.imageUrl || '',
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.costPrice <= 0 || formData.minPrice <= 0) {
      alert('ราคาทุนและราคาขั้นต่ำต้องมากกว่า 0 บาท')
      return
    }
    if (formData.minPrice < formData.costPrice) { 
      alert('ราคาขั้นต่ำต้องมากกว่าหรือเท่ากับราคาทุน')
      return 
    }
    try {
      if (editingProduct) {
        await editProduct.mutateAsync({ id: editingProduct.id, ...formData })
        alert('แก้ไขสินค้าเรียบร้อยแล้ว')
      } else {
        await addProduct.mutateAsync(formData)
        alert('เพิ่มสินค้าเรียบร้อยแล้ว')
      }
      setIsDialogOpen(false)
    } catch { alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบสินค้านี้หรือไม่?')) return
    try {
      await deleteProduct.mutateAsync(id)
      alert('ลบสินค้าเรียบร้อยแล้ว')
    } catch { alert('เกิดข้อผิดพลาดในการลบข้อมูล') }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground mt-1">จัดการสินค้าในระบบ</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} className="bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white shadow-lg shadow-sky-200/50 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> เพิ่มสินค้า
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">{editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}</DialogTitle>
              <DialogDescription>{editingProduct ? 'แก้ไขข้อมูลสินค้าในระบบ' : 'กรอกข้อมูลสินค้าใหม่'}</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-gray-700">ชื่อสินค้า</label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="mt-1.5 rounded-xl" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Link รูปภาพ (URL)</label>
                <Input placeholder="https://example.com/image.jpg" value={formData.imageUrl || ''} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="mt-1.5 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">ราคาทุน</label>
                  <Input type="number" value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })} className="mt-1.5 rounded-xl" min="0" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">ราคาขั้นต่ำ</label>
                  <Input type="number" value={formData.minPrice} onChange={(e) => setFormData({ ...formData, minPrice: Number(e.target.value) })} className="mt-1.5 rounded-xl" min="0" required />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">สต๊อก</label>
                <Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })} className="mt-1.5 rounded-xl" min="0" required />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl">ยกเลิก</Button>
                <Button type="submit" className="bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white rounded-xl">
                  {editingProduct ? 'บันทึก' : 'เพิ่มสินค้า'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-border shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="ค้นหาสินค้าจากชื่อ..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              className="pl-12 h-12 rounded-xl border-border bg-background"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-4 bg-muted/30">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-primary" />
            </div>
            สินค้าทั้งหมด ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className="text-left py-4 px-6 font-semibold text-muted-foreground text-sm">ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-muted-foreground text-sm">สินค้า</th>
                  <th className="text-right py-4 px-6 font-semibold text-muted-foreground text-sm">ราคาทุน</th>
                  <th className="text-right py-4 px-6 font-semibold text-muted-foreground text-sm">ราคาขั้นต่ำ</th>
                  <th className="text-center py-4 px-6 font-semibold text-muted-foreground text-sm">สต๊อก</th>
                  <th className="text-center py-4 px-6 font-semibold text-muted-foreground text-sm">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                      กำลังโหลดข้อมูล...
                    </div>
                  </td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-gray-500">ไม่พบข้อมูลสินค้า</td></tr>
                ) : paginated.map((product: Product, index: number) => (
                  <tr key={product.id} className={`border-b border-border hover:bg-accent/50 transition-colors ${index % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}>
                    <td className="py-4 px-6">
                      <span className="font-mono text-sm text-muted-foreground bg-muted px-2 py-1 rounded">{product.id}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="w-14 h-14 object-cover rounded-xl shadow-sm border border-border" />
                        ) : (
                          <div className="w-14 h-14 bg-muted rounded-xl flex items-center justify-center">
                            <Package className="w-7 h-7 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-foreground">{product.name}</p>
                          {product.category && <p className="text-sm text-muted-foreground">{product.category}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right font-semibold text-foreground">{formatCurrency(product.costPrice)}</td>
                    <td className="py-4 px-6 text-right font-semibold text-emerald-500">{formatCurrency(product.minPrice)}</td>
                    <td className="py-4 px-6 text-center">
                      {product.stock < 10 ? (
                        <Badge className="bg-red-100 text-red-700 border-red-200 font-semibold"><AlertTriangle className="w-3 h-3 mr-1" />{product.stock}</Badge>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-semibold">{product.stock}</Badge>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(product)} className="text-sky-600 hover:text-sky-700 hover:bg-sky-100 rounded-lg">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-700 hover:bg-red-100 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} จาก {filtered.length} รายการ
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={`rounded-lg w-9 ${p === page ? 'bg-primary hover:bg-primary/90 text-primary-foreground border-primary' : ''}`}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="rounded-lg">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}