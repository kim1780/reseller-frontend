'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
} from 'lucide-react'

// 1. เติม imageUrl เข้าไปใน Interface สัส! ไม่งั้น Typescript มันด่า
export interface Product {
  id: number;
  name: string;
  costPrice: number;
  minPrice: number;
  stock: number;
  imageUrl?: string; 
  category?: string; 
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    costPrice: 0,
    minPrice: 0,
    stock: 0,
    category: '',
    sku: '',
    imageUrl: '',
  })

  const fetchProducts = async (search = '') => {
    try {
      const url = search 
        ? `http://localhost:8080/api/admin/products/all?search=${search}`
        : 'http://localhost:8080/api/admin/products/all';
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else if (response.status === 404) {
        setProducts([]); 
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts(searchTerm);
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const openCreateDialog = () => {
    setEditingProduct(null)
    setFormData({
      name: '',
      description: '',
      costPrice: 0,
      minPrice: 0,
      stock: 0,
      category: '',
      sku: '',
      imageUrl: '', // เคลียร์รูปตอนเพิ่มใหม่
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: '',
      costPrice: product.costPrice,
      minPrice: product.minPrice,
      stock: product.stock,
      category: product.category || '',
      sku: '',
      imageUrl: product.imageUrl || '', // 👉 ดึงรูปลงมาโชว์ในช่องตอนกดแก้ไขสัส!
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.minPrice < formData.costPrice) {
      alert("ราคาขั้นต่ำต้องมากกว่าหรือเท่ากับราคาทุน");
      return;
    }

    try {
      const url = editingProduct 
        ? `http://localhost:8080/api/admin/products/edit/${editingProduct.id}`
        : 'http://localhost:8080/api/admin/products/add';
        
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert(editingProduct ? "แก้ไขสินค้าเรียบร้อยแล้ว" : "เพิ่มสินค้าเรียบร้อยแล้ว");
        setIsDialogOpen(false);
        fetchProducts(searchTerm);
      } else {
        alert(await res.text());
      }
    } catch (error) {
      console.error('Error saving product:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('ต้องการลบสินค้านี้หรือไม่?')) {
      try {
        const res = await fetch(`http://localhost:8080/api/admin/products/delete/${id}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          alert("ลบสินค้าเรียบร้อยแล้ว");
          fetchProducts(searchTerm);
        } else {
          alert(await res.text());
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('เกิดข้อผิดพลาดในการลบข้อมูล');
      }
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 mt-1">จัดการสินค้าในระบบ</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={openCreateDialog}
              className="bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white shadow-lg shadow-sky-200/50 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มสินค้า
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
              </DialogTitle>
              <DialogDescription>
                {editingProduct ? 'แก้ไขข้อมูลสินค้าในระบบ' : 'กรอกข้อมูลสินค้าใหม่'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-gray-700">ชื่อสินค้า</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1.5 rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Link รูปภาพ (URL)</label>
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={formData.imageUrl || ''}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="mt-1.5 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">ราคาทุน</label>
                  <Input
                    type="number"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                    className="mt-1.5 rounded-xl"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">ราคาขั้นต่ำ</label>
                  <Input
                    type="number"
                    value={formData.minPrice}
                    onChange={(e) => setFormData({ ...formData, minPrice: Number(e.target.value) })}
                    className="mt-1.5 rounded-xl"
                    min="0"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">สต๊อก</label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  className="mt-1.5 rounded-xl"
                  min="0"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl">
                  ยกเลิก
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white rounded-xl">
                  {editingProduct ? 'บันทึก' : 'เพิ่มสินค้า'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="ค้นหาสินค้าจากชื่อ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 rounded-xl border-gray-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-4 bg-gray-50/50">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-100 rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-sky-600" />
            </div>
            {/* 👉 กูเอาโค้ดโชว์รูปออกจากตรงนี้ให้แล้วสัส! ตรงนี้เอาไว้แค่โชว์หัวข้อตาราง */}
            สินค้าทั้งหมด ({products.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left py-4 px-6 font-semibold text-gray-600 text-sm">ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-600 text-sm">สินค้า</th>
                  <th className="text-right py-4 px-6 font-semibold text-gray-600 text-sm">ราคาทุน</th>
                  <th className="text-right py-4 px-6 font-semibold text-gray-600 text-sm">ราคาขั้นต่ำ</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600 text-sm">สต๊อก</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600 text-sm">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      ไม่พบข้อมูลสินค้า หรือยังไม่มีสินค้าในระบบ
                    </td>
                  </tr>
                ) : (
                  products.map((product, index) => (
                    <tr 
                      key={product.id} 
                      className={`border-b border-gray-50 hover:bg-sky-50/30 transition-colors ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                    >
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {product.id}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          {/* 👉 โค้ดโชว์รูปต้องมาอยู่ตรงนี้สัส! ในลูปการสร้างตาราง */}
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-14 h-14 object-cover rounded-xl shadow-sm border" />
                          ) : (
                            <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl flex items-center justify-center">
                              <Package className="w-7 h-7 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{product.name}</p>
                            {/* อันนี้ถ้ามี category ค่อยโชว์ */}
                            {product.category && <p className="text-sm text-gray-500">{product.category}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right font-semibold text-gray-900">
                        {formatCurrency(product.costPrice)}
                      </td>
                      <td className="py-4 px-6 text-right font-semibold text-emerald-600">
                        {formatCurrency(product.minPrice)}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {product.stock < 10 ? (
                          <Badge className="bg-red-100 text-red-700 border-red-200 font-semibold">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {product.stock}
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-semibold">
                            {product.stock}
                          </Badge>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(product)}
                            className="text-sky-600 hover:text-sky-700 hover:bg-sky-100 rounded-lg"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-100 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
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