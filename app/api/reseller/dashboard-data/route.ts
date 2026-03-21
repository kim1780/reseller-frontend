import { NextResponse } from 'next/server';

const SPRING_BOOT_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  if (!shopId) {
    return NextResponse.json({ error: 'Shop ID is required' }, { status: 400 });
  }

  const authHeader = request.headers.get('authorization');
  const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

  try {
    const [dashRes, ordersRes, walletRes] = await Promise.all([
      fetch(`${SPRING_BOOT_URL}/reseller/shops/${shopId}/dashboard`, { headers }),
      fetch(`${SPRING_BOOT_URL}/reseller/shops/${shopId}/orders`, { headers }),
      fetch(`${SPRING_BOOT_URL}/reseller/shops/${shopId}/wallet`, { headers })
    ]);

    if (!dashRes.ok || !ordersRes.ok || !walletRes.ok) {
      return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
    }

    const dashboard = await dashRes.json();
    const ordersData = await ordersRes.json();
    const walletData = await walletRes.json();

    const orders = Array.isArray(ordersData) 
      ? [...ordersData].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      : [];

    return NextResponse.json({
      dashboard,
      orders,
      wallet: walletData
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
