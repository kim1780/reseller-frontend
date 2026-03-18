// ตัวอย่างการสร้างฟังก์ชันเรียก API ฝั่ง Frontend (เช่น ในไฟล์ lib/api-auth.ts)

const API_BASE_URL = 'http://localhost:8080/api';

// ฟังก์ชันสำหรับ Login
export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'เข้าสู่ระบบไม่สำเร็จ');
  }

  return response.json(); // คืนค่าข้อมูล User ที่ได้จาก Backend
}

// ฟังก์ชันสำหรับ Register
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData), // ต้องส่งฟิลด์ให้ตรงกับ RegisterRequest ใน Backend
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'สมัครสมาชิกไม่สำเร็จ');
  }

  return response.text();
}