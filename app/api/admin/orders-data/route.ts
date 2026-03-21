import { NextResponse } from 'next/server';

const SPRING_BOOT_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') || '0';
  const size = searchParams.get('size') || '10';

  // รับ Auth Token จากการเรียกของ Browser ส่งต่อไปยัง Backend
  const authHeader = request.headers.get('authorization');
  const headers: Record<string, string> = {};
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  try {
    // ดึงข้อมูล 4 อย่างพร้อมกัน เพื่อทำสรุปยอดรวม (BFF Pattern)
    // 1. Orders แบบแบ่งหน้า (ใช้แสดงตาราง)
    // 2. All Resellers (ใช้ Map ชื่อร้าน)
    // 3. Admin Dashboard (ใช้ดึงยอด Pending)
    // 4. Admin Reports (ใช้ดึงยอด Delivered/Completed)
    const [ordersRes, resellersRes, dashboardRes, reportsRes] = await Promise.all([
      fetch(`${SPRING_BOOT_URL}/admin/orders/all?page=${page}&size=${size}`, { headers }),
      fetch(`${SPRING_BOOT_URL}/admin/resellers/all`, { headers }),
      fetch(`${SPRING_BOOT_URL}/admin/dashboard`, { headers }),
      fetch(`${SPRING_BOOT_URL}/admin/reports/summary`, { headers })
    ]);

    if (!ordersRes.ok || !resellersRes.ok || !dashboardRes.ok || !reportsRes.ok) {
      return NextResponse.json({ error: 'Failed to load data from backend server.' }, { status: 500 });
    }

    const ordersData = await ordersRes.json();
    const resellersData = await resellersRes.json();
    const dashboardData = await dashboardRes.json();
    const reportsData = await reportsRes.json();

    const ordersList = Array.isArray(ordersData) ? ordersData : (ordersData.orders || []);
    const resellersList = Array.isArray(resellersData) ? resellersData : [];
    
    // ดึงค่าสถิติจริงจาก API ต่างๆ
    const totalOrders = dashboardData?.stats?.totalOrders ?? 0;
    const pendingCount = dashboardData?.stats?.pendingOrders ?? 0;
    const completedCount = reportsData?.deliveredCount ?? 0;
    
    // ที่เหลือถือว่าเป็น "กำลังจัดส่ง" (Shipped)
    const shippedCount = Math.max(0, totalOrders - pendingCount - completedCount);

    const statusCounts = {
      all: totalOrders,
      pending: pendingCount,
      shipped: shippedCount,
      completed: completedCount,
    };

    return NextResponse.json({
      orders: ordersList,
      resellers: resellersList,
      totalOrders: totalOrders,
      totalPages: ordersData.totalPages ?? Math.ceil(totalOrders / Number(size)),
      currentPage: ordersData.currentPage ?? Number(page),
      statusCounts
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
