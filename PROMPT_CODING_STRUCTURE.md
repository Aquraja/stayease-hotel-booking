# 🎯 PROMPT STRUKTUR CODING - STAYEASE

## BAGIAN 1: HOMEPAGE & ROOM LISTING
**PDF Page:** 1, 18-21
**Output:** React components siap pakai

### 1.1 Header Navigation
```
Buat: src/components/layout/Header.tsx
- Logo "StayEase"
- Menu: Home, Rooms, Facilities, About, My Booking, Sign In
- Responsive navbar
- Use Button component dari UI library
- Color: Text #0F172A, Hover #2563EB
```

### 1.2 Hero Banner
```
Buat: src/components/home/HeroBanner.tsx
- Headline: "Find Your Perfect Stay, Feel at Home"
- Subtext: 2-3 baris deskripsi
- Background: Placeholder image
- CTA Buttons: "Explore Rooms", "Discover More"
- Button color: Primary #2563EB
```

### 1.3 Search Box Component
```
Buat: src/components/home/SearchBox.tsx
- 4 Input fields: Check-In, Check-Out, Guests, Rooms
- 1 Button: "Search Availability"
- Use Input component dari UI library
- Border color: #E2E8F0
- Focus color: #2563EB
```

### 1.4 Room Card Component
```
Buat: src/components/room/RoomCard.tsx
Props: {roomType, price, image, rating, features}
- Room image (placeholder)
- Room name + rating (★ 4.9)
- Bed type + guests + size
- Price display (formatted IDR)
- Amenities: 3 items
- Buttons: "View Details", "Book Now"
- Button style: Primary variant
- Card bg: White, border: #E2E8F0
```

### 1.5 Room Listing Page
```
Buat: src/app/page.tsx (Homepage)
- Header component
- Hero banner
- Search box (stateful)
- 4x Room cards grid layout
- Footer
- Use Tailwind grid: md:grid-cols-2 lg:grid-cols-4
```

---

## BAGIAN 2: ROOM DETAIL PAGE
**PDF Page:** 7-8
**Output:** React page + components

### 2.1 Room Gallery
```
Buat: src/components/room/RoomGallery.tsx
- Main image (large)
- 4 thumbnail images below
- Click thumbnail → update main image
- Use Card component for layout
```

### 2.2 Room Info Section
```
Buat: src/components/room/RoomInfo.tsx
- Room name + rating
- Bed type, guests, size, amenities (list)
- Price per night + tax calculation
- Description paragraph
- Use Typography: Heading, Body, Caption
```

### 2.3 Booking Widget
```
Buat: src/components/room/BookingWidget.tsx
Props: {roomId, price}
- Check-In date picker
- Check-Out date picker
- Guests selector
- Calculate nights automatically
- Display total price (dynamic)
- Button: "Book This Room" (Primary variant)
- Widget bg: Canvas #F8FAFC, border: #E2E8F0
```

### 2.4 Room Detail Page
```
Buat: src/app/booking/[roomId]/page.tsx
- Header
- Room gallery (left)
- Room info + booking widget (right)
- Responsive: Stack on mobile
- Footer
```

---

## BAGIAN 3: BOOKING & CHECKOUT
**PDF Page:** 8, 13-14
**Output:** Forms + pages

### 3.1 Guest Information Form
```
Buat: src/components/booking/GuestForm.tsx
- Input: Full Name
- Input: Email
- Input: Phone Number
- Textarea: Special Requests (optional)
- Button: "Continue to Payment"
- Use Input component + Card wrapper
- Validation: Required fields marked
```

### 3.2 Booking Summary Widget
```
Buat: src/components/booking/BookingSummary.tsx
Props: {room, nights, totalPrice}
- Room details recap
- Check-in date
- Check-out date
- Number of nights
- Price breakdown: Room + Tax = Total
- Use PriceDisplay component
- Styling: Canvas bg, border #E2E8F0
```

### 3.3 Payment Method Selection
```
Buat: src/components/booking/PaymentMethod.tsx
- Radio buttons: Bank Transfer, E-wallet, Card
- Description per method
- CTA: "Simulate Payment" (demo mode)
- Buttons: Success & Failed (untuk testing)
- Use Badge untuk status
```

### 3.4 Booking Confirmation
```
Buat: src/components/booking/BookingConfirmation.tsx
- Booking ID: SE-2026-00124
- Room details
- Guest name
- Check-in/out dates
- Total amount paid
- Payment status badge
- Buttons: "View My Booking", "Back to Homepage"
- Use StatusBadge component
```

---

## BAGIAN 4: ADMIN DASHBOARD
**PDF Page:** 3-6
**Output:** Dashboard layout + pages

### 4.1 Dashboard Sidebar
```
Buat: src/components/dashboard/Sidebar.tsx
- Logo + "HOTEL MANAGEMENT"
- Menu items:
  • Overview
  • Room Management
  • Bookings
  • Payments
  • Customers
  • Reports
  • Settings
- Active state highlight (Primary color)
- Responsive: Collapse on mobile
```

### 4.2 Dashboard Header
```
Buat: src/components/dashboard/DashHeader.tsx
- Welcome message: "Good morning, Admin"
- User profile dropdown
- Current date/time
- Bg: Canvas #F8FAFC
```

### 4.3 Stats Card Component
```
Buat: src/components/dashboard/StatsCard.tsx
Props: {title, value, change, icon}
- Title (e.g., "Total Bookings")
- Big number value
- Change % (e.g., "+12% this month")
- Icon placeholder
- Card styling: White, border #E2E8F0
```

### 4.4 Dashboard Overview Page
```
Buat: src/app/dashboard/page.tsx
- Header
- Sidebar
- 3x Stats cards: Total Bookings, Occupancy Rate, Revenue
- Chart placeholder (booking trends)
- Recent bookings table
- Alert badge: "Pending payments: 8"
- Use Alert component
```

### 4.5 Room Management Page
```
Buat: src/app/dashboard/rooms/page.tsx
- Table: Room Type, Count, Price, Availability
- Button: "+ Add Room Type"
- Each row editable/deletable
- Use Card for table wrapper
```

### 4.6 Bookings Management Page
```
Buat: src/app/dashboard/bookings/page.tsx
- Search + filter: Status, Date
- Table: Booking ID, Guest, Stay Dates, Status, Action
- Status badge (Confirmed/Pending/Cancelled)
- Use StatusBadge component
- Buttons: View, Edit, Cancel
```

---

## BAGIAN 5: AUTHENTICATION
**PDF Page:** 12, 16
**Output:** Auth pages

### 5.1 Login Page
```
Buat: src/app/auth/login/page.tsx
- Input: Email
- Input: Password
- Button: "Sign In" (Primary variant)
- Link: "Don't have account? Create account"
- Card wrapper centered
- Form validation required
```

### 5.2 Register Page
```
Buat: src/app/auth/register/page.tsx
- Input: Full Name
- Input: Email
- Input: Phone
- Input: Password
- Input: Confirm Password
- Button: "Create Account" (Primary variant)
- Link: "Already have account? Sign In"
- Password strength indicator (optional)
```

---

## 🎨 WARNA & STYLING REFERENCE

```
Primary Actions: #2563EB (Button primary)
Text Default: #0F172A (Ink)
Background: #F8FAFC (Canvas)
Borders: #E2E8F0
Success: #16A34A (Green badge)
Warning: #D97706 (Orange alert)
Danger: #DC2626 (Red error)

Spacing: 16px gaps (use tailwind: gap-4)
Border Radius: 8px (rounded-lg)
Shadows: Subtle (shadow-sm on cards)
```

---

## 📋 CHECKLIST IMPLEMENTASI

Setelah setiap section selesai:
- [ ] Component berfungsi
- [ ] Props sudah typed (TypeScript)
- [ ] Styling sesuai design
- [ ] Responsive check (mobile + desktop)
- [ ] Buttons semua berfungsi
- [ ] No console errors
- [ ] No unused imports

---

## ⚡ PRIORITY ORDER

1. **URGENT:** Homepage + Room Listing (1 jam)
2. **URGENT:** Room Detail + Booking Widget (1 jam)
3. **URGENT:** Checkout Form + Confirmation (1 jam)
4. **Important:** Admin Dashboard Layout (1-2 jam)
5. **Important:** Auth Pages (30 min)

**Total Estimated:** 4-5 jam untuk semua

---

**MULAI DARI: BAGIAN 1 (Homepage)**
Jangan loncat-loncat! Rapi & terstruktur!
