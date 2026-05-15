# Nongchat Performance Dashboard

แดชบอร์ดแสดงข้อมูลยอดขาย, Ads, และ Live Session สำหรับ Nongchat Seller

## วิธีใช้งาน

1. เปิดไฟล์ `index.html` ด้วย VS Code + Live Server
2. หรือ Deploy ขึ้น GitHub Pages

## โครงสร้างไฟล์

```
nongchat-dashboard/
├── index.html   ← โครงสร้างหน้าเว็บ
├── style.css    ← สไตล์ทั้งหมด
├── app.js       ← logic + เชื่อม API
└── README.md
```

## การตั้งค่า API

แก้ไข `API_URL` ในไฟล์ `app.js` บรรทัดแรก:

```js
const API_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec";
```

## GitHub Pages

1. Push โค้ดขึ้น GitHub
2. ไปที่ Settings → Pages → Source: main branch
3. เว็บจะเปิดที่ `https://username.github.io/nongchat-dashboard`
