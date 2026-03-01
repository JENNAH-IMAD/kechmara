# 🚀 KECHMARA - Setup Guide

## ⚡ Quick Start (3 commands)

```powershell
# 1. Install dependencies
npm install

# 2. Start the app
npm run dev
```

Open → **http://localhost:5173**

---

## 🔧 Configuration

The `.env` file is already configured:
```
VITE_API_URL=http://localhost:5050/api
```

Make sure your backend is running on **port 5050** before starting the frontend.

---

## 🏃 Run both together

**Terminal 1 — Backend:**
```powershell
cd Kechmara.API
dotnet run
# API starts at http://localhost:5050
```

**Terminal 2 — Frontend:**
```powershell
cd aetherstore
npm install     # first time only
npm run dev
# App starts at http://localhost:5173
```

---

## 🔑 Admin Login
```
URL:      http://localhost:5173/admin
Email:    admin@kechmara.com
Password: Admin@123456
```

## 👤 Customer Login  
Register at http://localhost:5173/auth  
Or checkout without account as guest.

---

## ✅ Features
- 🛍️ Shop with filters (category, price, gender, material)  
- 🛒 Cart (guest + authenticated)
- 📦 Checkout without account (guest orders)
- 🔍 Track guest order at /track-order
- 👤 Admin panel at /admin:
  - Products (add/edit/delete + image upload)
  - Orders management
  - Users (create admins)
  - Inventory alerts
  - Categories
  - Coupons
