# 🤖 PROMPT UNTUK AI COPILOT - COPY PASTE LANGSUNG

## BAGIAN 1.1: HEADER NAVIGATION
```
Buatkan React component Header.tsx untuk StayEase Hotel Booking.

Requirements:
- Component: src/components/layout/Header.tsx
- Navbar dengan logo "StayEase" (text, bukan image)
- Menu items: Home, Rooms, Facilities, About, My Booking, Sign In
- Styling:
  * Text color: #0F172A (ink)
  * Hover text: #2563EB (primary blue)
  * Border bottom: 1px #E2E8F0
  * Padding: 16px top/bottom, 24px left/right
- Responsive: Hamburger menu on mobile (md breakpoint)
- Use existing Button component dari src/components/ui
- TypeScript interfaces untuk props
- Export: Header component siap pakai

Design reference: StayEase PDF halaman 1
```

## BAGIAN 1.2: HERO BANNER
```
Buatkan React component HeroBanner.tsx untuk homepage StayEase.

Requirements:
- Component: src/components/home/HeroBanner.tsx
- Headline: "Find Your Perfect Stay, Feel at Home"
- Subheadline: "Discover thoughtful hospitality, beautiful spaces, and the comfort of feeling right at home."
- Background: Gradient overlay (black 40% opacity) over bg-image placeholder
- 2 Buttons:
  * "Explore Rooms" (Primary variant #2563EB)
  * "Discover More" (Secondary variant border)
- Padding: 60px top/bottom, 24px left/right
- Typography:
  * Headline: text-display (32px bold)
  * Subheadline: text-body (14px regular)
- Responsive: Center text on mobile
- Use Button component dari UI library
- TypeScript typed

Design reference: StayEase PDF halaman 18, 21
```

## BAGIAN 1.3: SEARCH BOX
```
Buatkan React component SearchBox.tsx untuk mencari room.

Requirements:
- Component: src/components/home/SearchBox.tsx
- 4 Input fields dalam 1 row:
  1. Check-In (date picker)
  2. Check-Out (date picker)
  3. Guests (select/dropdown: "2 Adults", "3 Adults", etc)
  4. Rooms (select/dropdown: "1 Room", "2 Rooms", etc)
- 1 Button: "Search Availability" (Primary #2563EB)
- Styling:
  * Bg: White #FFFFFF
  * Border: 1px #E2E8F0
  * Border radius: 8px
  * Gap between inputs: 16px
  * Padding: 24px
- Input styling:
  * Border: 1px #E2E8F0
  * Focus: ring-2 ring-#2563EB
  * Text color: #0F172A
  * Placeholder color: gray-400
- State management: useState untuk form values
- Form validation: Check-Out harus > Check-In
- Handler: onSearch callback prop
- TypeScript typed dengan interfaces
- Responsive: Stack vertically on mobile (flex-col)

Design reference: StayEase PDF halaman 1
```

## BAGIAN 1.4: ROOM CARD COMPONENT
```
Buatkan React component RoomCard.tsx untuk menampilkan room.

Requirements:
- Component: src/components/room/RoomCard.tsx
- Props interface:
  * id: string
  * name: string (e.g., "Deluxe Room")
  * rating: number (e.g., 4.9)
  * bedType: string (e.g., "King bed")
  * guests: number
  * size: number (m²)
  * price: number
  * image: string (placeholder URL)
  * features: string[] (e.g., ["Breakfast", "Free Wi-Fi"])

- Layout:
  * Image top (200px height, object-cover)
  * Content area dengan Card wrapper
  * Border: 1px #E2E8F0
  * Border radius: 8px
  * Shadow: shadow-sm on hover shadow-md

- Content sections:
  1. Room name: text-heading (24px bold) color #0F172A
  2. Rating: "★ 4.9" color #2563EB
  3. Specs: "King bed • 2 guests • 32 m²" text-caption gray-600
  4. Features: "Breakfast • Free Wi-Fi" text-sm gray-700
  5. Price: "Rp 850.000 / night" text-heading #2563EB

- Buttons (bottom):
  * "View Details" (Secondary variant)
  * "Book Now" (Primary variant #2563EB)
  * Gap: 8px, full width, stacked

- Responsive: 100% width, padding 16px
- TypeScript fully typed
- Use existing Button + Card components

Design reference: StayEase PDF halaman 1, 18-21
```

## BAGIAN 1.5: HOMEPAGE (src/app/page.tsx)
```
Buatkan homepage untuk StayEase.

Requirements:
- Halaman: src/app/page.tsx
- Struktur:
  1. Header component (di atas)
  2. Hero banner (full width)
  3. Search box (centered, z-10 overlap banner)
  4. Room listing section:
     - Title: "Find Your Perfect Stay" (text-heading)
     - 4 RoomCard components dalam grid
     - Grid: md:grid-cols-2 lg:grid-cols-4 gap-6
     - Padding: 60px top/bottom, 24px left/right
  5. Footer placeholder

- Data: Hardcode 4 rooms untuk MVP:
  1. Deluxe Room - Rp 850.000
  2. Superior Room - Rp 650.000
  3. Executive Suite - Rp 1.450.000
  4. Family Room - Rp 1.150.000

- Responsive:
  * Mobile: grid-cols-1
  * Tablet: md:grid-cols-2
  * Desktop: lg:grid-cols-4

- Styling:
  * Bg: White atau Canvas #F8FAFC
  * Text colors sesuai theme
  * No hardcoded colors (use theme variables)

- Use components: Header, HeroBanner, SearchBox, RoomCard
- Fully responsive
- TypeScript

Design reference: StayEase PDF halaman 1, 18-21
```

---

## BAGIAN 2.1: ROOM GALLERY
```
Buatkan React component RoomGallery.tsx untuk menampilkan galeri room.

Requirements:
- Component: src/components/room/RoomGallery.tsx
- Props:
  * images: string[] (array of image URLs, min 4)
  * roomName: string

- Layout:
  1. Main image: 400px height, full width, object-cover, border-radius 8px
  2. Thumbnail section: 4 images baris, gap 8px, height 80px each
  3. Thumbnail styling:
     - border-radius: 4px
     - Cursor: pointer
     - Hover: opacity 70%
     - Active (selected): border 2px #2563EB
     - Bg: #F8FAFC

- State: useState untuk selectedImageIndex
- Handler: onClick thumbnail → update main image
- Use Card component wrapper
- Responsive: Thumbnails stack on mobile

Design reference: StayEase PDF halaman 7
```

## BAGIAN 2.2: ROOM INFO SECTION
```
Buatkan React component RoomInfo.tsx untuk info detail room.

Requirements:
- Component: src/components/room/RoomInfo.tsx
- Props:
  * name: string
  * rating: number
  * bedType: string
  * guests: number
  * size: number
  * price: number
  * amenities: string[]
  * description: string

- Layout:
  * Card wrapper: border #E2E8F0, rounded-lg, padding 24px
  * Header section:
    - Room name: text-heading (24px bold) color #0F172A
    - Rating: "★ 4.9 / 5" color #2563EB
  * Specs section:
    - "King bed • 2 guests • 32 m² • City view"
    - text-body gray-700
  * Description:
    - Paragraph text-body
    - Color #0F172A
  * Amenities section:
    - Title: "Amenities" text-heading (18px)
    - List: "Wi-Fi • Air conditioning • Smart TV • Coffee maker • Breakfast"
    - Icons (optional) + text
    - text-body
  * Price section:
    - "Rp 850.000 per night"
    - text-heading color #2563EB
    - Smaller text: "Taxes included"

- Styling:
  * Section spacing: gap 24px
  * Borders between sections: 1px #E2E8F0
  * Colors: #0F172A text, #2563EB primary

- Use PriceDisplay component untuk price
- TypeScript fully typed

Design reference: StayEase PDF halaman 7
```

## BAGIAN 2.3: BOOKING WIDGET
```
Buatkan React component BookingWidget.tsx untuk booking room.

Requirements:
- Component: src/components/room/BookingWidget.tsx
- Props:
  * roomId: string
  * roomName: string
  * price: number

- Card wrapper: border #E2E8F0, padding 24px, bg White
- Form fields:
  1. Check-In date input
  2. Check-Out date input
  3. Guests selector (dropdown)
  4. Display: "Number of nights: X"
  5. Display: "Room price: Rp X"
  6. Display: "Tax & service: Rp X"
  7. Display: "Total: Rp X" (text-heading, color #2563EB)

- State:
  * useState checkInDate
  * useState checkOutDate
  * useState guests
  * Calculate nights automatically (checkOut - checkIn)
  * Calculate totalPrice (price * nights + tax)

- Button: "Book This Room" (Primary variant, full width)
- Handler: onClick → navigate ke /booking/checkout

- Styling:
  * Input borders: #E2E8F0
  * Focus ring: #2563EB
  * Price display: Use PriceDisplay component
  * Spacing: gap 16px

- Responsive: Full width on mobile
- TypeScript typed
- Form validation: Check-Out > Check-In, guests > 0

Design reference: StayEase PDF halaman 7
```

## BAGIAN 2.4: ROOM DETAIL PAGE
```
Buatkan halaman room detail: src/app/booking/[roomId]/page.tsx

Requirements:
- Route params: [roomId]
- Fetch room data dari mock/database (akan diganti API later)
- Layout:
  * Header (di atas)
  * Main content: 2 kolom
    - Left (60%): RoomGallery component
    - Right (40%): RoomInfo + BookingWidget
  * Footer (di bawah)

- Responsive:
  * Desktop: 2 kolom (flex-row)
  * Tablet & Mobile: Stack (flex-col)

- Use components:
  * Header
  * RoomGallery
  * RoomInfo
  * BookingWidget
  * Footer

- Styling:
  * Padding: 24px
  * Gap: 32px antara kolom
  * Max-width: 1200px
  * Margin: auto (centered)

- Mock data (hardcode):
  - Room name, price, gallery, amenities, description
  - 4-5 images untuk gallery

- TypeScript

Design reference: StayEase PDF halaman 7-8
```

---

## BAGIAN 3.1: GUEST INFORMATION FORM
```
Buatkan React component GuestForm.tsx untuk input data guest.

Requirements:
- Component: src/components/booking/GuestForm.tsx
- Props:
  * onSubmit: (data) => void

- Form fields:
  1. Full Name (text input) - required
  2. Email (email input) - required, validate email
  3. Phone Number (text input) - required
  4. Special Request (textarea) - optional
  5. Button: "Continue to Payment" (Primary)

- Styling:
  * Card wrapper: border #E2E8F0, padding 24px
  * Input styling: border #E2E8F0, focus ring #2563EB
  * Labels: text-caption (12px) color #0F172A
  * Error messages: color #DC2626 (danger red)
  * Spacing: gap 16px between fields

- Form validation:
  * Full Name: min 3 characters
  * Email: valid email format
  * Phone: 10+ digits
  * Show error messages di bawah field

- State management: Use react-hook-form
- Styling: Use Input component dari UI library
- TypeScript interfaces untuk form data

Design reference: StayEase PDF halaman 8
```

## BAGIAN 3.2: BOOKING SUMMARY
```
Buatkan React component BookingSummary.tsx untuk ringkasan booking.

Requirements:
- Component: src/components/booking/BookingSummary.tsx
- Props:
  * roomName: string
  * checkInDate: Date
  * checkOutDate: Date
  * nights: number
  * pricePerNight: number
  * taxPercentage: number (default 10)

- Display sections:
  1. Room details:
     - "Deluxe Room"
     - "12 Dec - 14 Dec 2026 • 2 nights"
  2. Price breakdown:
     - "Room price (2 nights): Rp 1.700.000"
     - "Tax & service (10%): Rp 170.000"
     - "Total: Rp 1.870.000" (text-heading, #2563EB)

- Styling:
  * Card wrapper: bg Canvas #F8FAFC, border #E2E8F0
  * Padding: 24px
  * Divider: 1px #E2E8F0 antara sections
  * Price display: Use PriceDisplay component
  * Spacing: gap 12px

- Use Card component
- Use PriceDisplay untuk format currency
- TypeScript typed

Design reference: StayEase PDF halaman 8
```

## BAGIAN 3.3: PAYMENT METHOD SELECTION
```
Buatkan React component PaymentMethod.tsx untuk pilih metode pembayaran.

Requirements:
- Component: src/components/booking/PaymentMethod.tsx
- Props:
  * onMethodSelect: (method) => void
  * onSimulate: (success: boolean) => void

- Payment methods (3):
  1. Bank Transfer
     - Icon: 🏦
     - Description: "Virtual account simulation"
  2. E-wallet
     - Icon: 📱
     - Description: "QR / wallet simulation"
  3. Credit/Debit Card
     - Icon: 💳
     - Description: "Demo only — no real card data required"

- Layout:
  * Card wrapper: border #E2E8F0, padding 24px
  * Radio buttons (custom styled)
  * Selected: border 2px #2563EB
  * Hover: bg #F8FAFC

- Buttons:
  * "Simulate Successful Payment" (Primary #16A34A)
  * "Simulate Failed Payment" (Danger #DC2626)
  * Full width, gap 8px

- State: useState selectedMethod
- Handlers: 
  * onChange method selection
  * onClick simulate buttons

- Styling: 
  * Title: text-heading
  * Description: text-caption gray-600
  * Spacing: 16px

- Use Button component
- TypeScript

Design reference: StayEase PDF halaman 13
```

## BAGIAN 3.4: BOOKING CONFIRMATION
```
Buatkan React component BookingConfirmation.tsx untuk konfirmasi booking.

Requirements:
- Component: src/components/booking/BookingConfirmation.tsx
- Props:
  * bookingId: string
  * roomName: string
  * guestName: string
  * checkInDate: Date
  * checkOutDate: Date
  * nights: number
  * totalAmount: number
  * paymentStatus: "paid" | "pending"

- Layout:
  * Centered card wrapper
  * Max-width: 600px
  * Border: 2px #16A34A (success green)

- Content sections:
  1. Success message:
     - Icon: ✓
     - Title: "BOOKING CONFIRMED"
     - Text: "Your stay is booked!"
  2. Booking details:
     - "Booking ID: SE-2026-00124"
     - "Deluxe Room • StayEase Hotel"
     - "12 Dec 2026 – 14 Dec 2026 • 2 nights • 2 guests"
     - "Guest: Raja Yassar"
     - "Payment: Paid • Rp 1.870.000"
  3. Buttons:
     - "View My Booking" (Primary)
     - "Back to Homepage" (Secondary)

- Styling:
  * Title: text-display (32px) color #16A34A
  * Content: text-body
  * Spacing: gap 24px sections
  * Card padding: 32px
  * Border radius: 8px

- Use Card component
- Use StatusBadge untuk payment status
- Use PriceDisplay
- TypeScript

Design reference: StayEase PDF halaman 14
```

---

## BAGIAN 4.1: DASHBOARD SIDEBAR
```
Buatkan React component Sidebar.tsx untuk dashboard admin.

Requirements:
- Component: src/components/dashboard/Sidebar.tsx
- Props:
  * activeMenu: string
  * onMenuClick: (menu) => void

- Sidebar content:
  * Logo: "HOTEL MANAGEMENT" (text-heading)
  * Menu items (7):
    1. Overview (default)
    2. Room Management
    3. Bookings
    4. Payments
    5. Customers
    6. Reports
    7. Settings

- Styling:
  * Width: 250px (desktop), collapse on mobile
  * Bg: White atau Canvas #F8FAFC
  * Border-right: 1px #E2E8F0
  * Padding: 24px
  * Menu item padding: 12px 16px
  * Active menu: bg #2563EB, text White
  * Hover: bg Canvas #F8FAFC

- State: activeMenu dari prop
- Handler: onClick menu → onMenuClick callback

- Responsive:
  * Desktop: Side-by-side dengan main content
  * Mobile: Collapsible hamburger menu
  * Use Tailwind: hidden md:block / fixed z-50

- Icons (optional): lucide-react icons
- TypeScript

Design reference: StayEase PDF halaman 3-6
```

## BAGIAN 4.2: DASHBOARD HEADER
```
Buatkan React component DashHeader.tsx untuk header dashboard.

Requirements:
- Component: src/components/dashboard/DashHeader.tsx
- Props:
  * userName: string
  * userRole: string

- Content:
  * Left: "Good morning, Admin" (text-heading)
  * Right:
    - Current date & time
    - User profile dropdown (icon + name)

- Styling:
  * Bg: White atau Canvas #F8FAFC
  * Border-bottom: 1px #E2E8F0
  * Padding: 16px 24px
  * Text: #0F172A
  * Full width

- Responsiveness:
  * Desktop: Show full date/time + dropdown
  * Mobile: Show simplified

- Use Button component untuk dropdown trigger
- TypeScript

Design reference: StayEase PDF halaman 3
```

## BAGIAN 4.3: STATS CARD
```
Buatkan React component StatsCard.tsx untuk menampilkan statistik.

Requirements:
- Component: src/components/dashboard/StatsCard.tsx
- Props:
  * title: string (e.g., "Total Bookings")
  * value: number (e.g., 128)
  * change: number (e.g., 12)
  * changeType: "increase" | "decrease"
  * icon: ReactNode (optional)

- Layout:
  * Card wrapper: border #E2E8F0, padding 24px
  * Top: Title (text-caption gray-600)
  * Middle: Big value (text-display, #0F172A)
  * Bottom: Change indicator
    - Format: "+12% this month" atau "-5% this month"
    - Color: Green #16A34A untuk increase, Red #DC2626 untuk decrease

- Styling:
  * Icon (optional): 48px size, gray-400
  * Card: bg White
  * Hover: shadow-md

- Responsive: Full width
- Use Card component
- TypeScript

Design reference: StayEase PDF halaman 3
```

## BAGIAN 4.4: DASHBOARD OVERVIEW PAGE
```
Buatkan halaman: src/app/dashboard/page.tsx

Requirements:
- Layout:
  * Sidebar (kiri)
  * Main content (kanan)
  * Header dashboard (top)

- Main content:
  1. Stats section: 3 cards grid
     - Total Bookings: 128 (+12%)
     - Occupancy Rate: 76% (+4%)
     - Revenue: Rp 84.5M (+8%)
  2. Chart section (placeholder):
     - Title: "Booking trends"
     - Fake chart container (bg gray, centered text "Chart")
  3. Recent bookings table:
     - Columns: Booking ID, Guest, Room, Status, Date
     - 3-4 rows sample data
  4. Alert section:
     - Alert component: "Pending payments: 8" (Warning variant)

- Styling:
  * Max-width: 1400px
  * Padding: 24px
  * Gap: 24px antara sections
  * Grid: md:grid-cols-3 untuk stats

- Use components:
  * Sidebar
  * DashHeader
  * StatsCard (3x)
  * Card (untuk chart)
  * Alert
  * Table (HTML <table> atau simple div grid)

- Responsive: Sidebar hidden on mobile, stats stack
- TypeScript

Design reference: StayEase PDF halaman 3
```

---

**CARA PENGGUNAAN:**
1. Copy prompt sesuai bagian yang dikerjakan
2. Paste ke Claude Copilot di VS Code
3. Tunggu code dihasilkan
4. Test: npm run dev
5. Lanjut ke bagian berikutnya

**URUTAN KERJA:**
1. BAGIAN 1 (Homepage) - 1 jam
2. BAGIAN 2 (Room Detail) - 1 jam
3. BAGIAN 3 (Checkout) - 1 jam
4. BAGIAN 4 (Dashboard) - 1-2 jam
5. BAGIAN 5 (Auth) - 30 min

**Total: 4-5 jam untuk SEMUA!**
