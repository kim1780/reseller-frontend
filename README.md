# ResellerHub - ระบบตัวแทนจำหน่ายออนไลน์

**ResellerHub** เป็นแพลตฟอร์มการจัดการตัวแทนจำหน่าย (Dropshipping Management) ที่เน้นความง่าย รวดเร็ว และเป็นมืออาชีพ ช่วยให้ทุกคนสามารถเริ่มต้นธุรกิจออนไลน์ได้ทันทีโดยไม่ต้องมีสต็อกสินค้าเอง

---

## 🌟 ฟีเจอร์หลัก (Key Features)

### 👨‍💼 สำหรับแอดมิน (Admin)
- **Dashboard อัจฉริยะ:** แสดงสถิติยอดขาย จำนวนตัวแทน และออเดอร์ทั้งหมดแบบครบวงจร
- **การจัดการตัวแทน:** อนุมัติและดูแลข้อมูลตัวแทนจำหน่ายในระบบ
- **การจัดการสินค้า:** อัปเดตสินค้าและสต็อกแบบ Real-time

### 🛍️ สำหรับตัวแทน (Reseller)
- **หน้าร้านส่วนตัว:** มีระบบสร้าง Shop Link ของตัวเองเพื่อนำไปแชร์ให้ลูกค้า
- **ตั้งราคาเอง:** สามารถกำหนดราคาขายที่ต้องการ เพื่อรับกำไรส่วนต่างเข้ากระเป๋า
- **Wallet ระบบกระเป๋าเงิน:** แสดงรายได้และกำไรจากออเดอร์ที่สำเร็จแบบโปร่งใส
- **สถานะออเดอร์:** ติดตามผลการสั่งซื้อของลูกค้าได้ทุกขั้นตอน

### 🛒 สำหรับลูกค้า (Customer)
- **Interface สวยงาม:** ประสบการณ์การสั่งซื้อที่เป็นมิตร ใช้งานง่ายทั้งบนมือถือและเดสก์ท็อป
- **ระบบติดตามคำสั่งซื้อ:** เช็คสถานะสินค้าได้ด้วยช่องทาง Track Order

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** [Next.js 16](https://nextjs.org/) (App Router), React 19, TypeScript
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/), Radix UI (shadcn/ui context)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Data Fetching:** [TanStack Query (React Query)](https://tanstack.com/query/latest)
- **Form Management:** React Hook Form & Zod
- **Backend Connection:** เชื่อมต่อกับระบบหลังบ้านผ่าน REST API (Spring Boot)
- **Analytics:** Vercel Analytics

---

## 🚀 เริ่มต้นใช้งาน (Getting Started)

### 1. การเตรียมตัว
- ตรวจสอบให้แน่ใจว่าได้ติดตั้ง [Node.js](https://nodejs.org/) (เวอร์ชันล่าสุด)
- ตรวจสอบว่า Backend (Spring Boot) เปิดใช้งานอยู่ที่ `http://localhost:8080/api`

### 2. การติดตั้ง dependencies
```bash
npm install
# หรือ
pnpm install
```

### 3. รันโปรเจกต์ในโหมด Development
```bash
npm run dev
# หรือ
pnpm dev
```

เปิด [http://localhost:3000](http://localhost:3000) บนบราวเซอร์เพื่อดูผลลัพธ์

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)

```text
/app             - เพจและเราท์ติ้งหลัก (Admin, Reseller, Shop, Auth)
/components      - คอมโพเนนต์ UI พื้นฐาน (Buttons, Cards, Forms, etc.)
/hooks           - Custom hooks สำหรับดึงข้อมูลผ่าน React Query
/lib             - โลจิกเสริม, Mock data และ Context ต่างๆ
/styles          - การตั้งค่า CSS และ Global transitions
/public          - ไฟล์รูปภาพและ Assets ต่างๆ
```

---

## 🎨 ดีไซน์และธีม (Design)

ระบบรองรับระบบ **Dark Mode** และ **Light Mode** อย่างเต็มรูปแบบ พร้อมอนิเมชันที่สวยงาม (Glassmorphism, Gradients) เพื่อประสบการณ์การใช้งานระดับ Premium

---

**พัฒนาโดย:** [ฺBootcapm TeamE]
