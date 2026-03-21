import { NextResponse } from 'next/server';

const SPRING_BOOT_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const headers: Record<string, string> = {};
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  try {
    const res = await fetch(`${SPRING_BOOT_URL}/admin/resellers/all`, { headers });

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to load resellers' }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
