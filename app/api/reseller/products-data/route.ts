import { NextResponse } from 'next/server';

const SPRING_BOOT_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  const authHeader = request.headers.get('authorization');
  const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

  try {
    const promises = [
      fetch(`${SPRING_BOOT_URL}/reseller/products`, { headers })
    ];
    
    if (shopId) {
      promises.push(fetch(`${SPRING_BOOT_URL}/reseller/shops/${shopId}/products`, { headers }));
    }

    const responses = await Promise.all(promises);

    if (!responses[0].ok) {
      return NextResponse.json({ error: 'Failed to load products' }, { status: 500 });
    }

    const centralProducts = await responses[0].json();
    let shopProducts = [];

    if (shopId && responses[1] && responses[1].ok) {
      shopProducts = await responses[1].json();
    }

    return NextResponse.json({
      centralProducts: Array.isArray(centralProducts) ? centralProducts : [],
      shopProducts: Array.isArray(shopProducts) ? shopProducts : []
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
