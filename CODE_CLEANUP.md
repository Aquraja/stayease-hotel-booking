# 📁 Code Organization & Directory Structure

## Struktur Direktori yang Direkomendasikan

```
hotel-booking-system/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API Routes
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/
│   │   │   │   ├── register/
│   │   │   │   └── logout/
│   │   │   ├── bookings/
│   │   │   │   ├── route.ts          # GET/POST /api/bookings
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── route.ts      # GET/PUT /api/bookings/[id]
│   │   │   │   │   └── payment-init/
│   │   │   │   └── [id]/payment-init/route.ts
│   │   │   ├── rooms/
│   │   │   │   ├── route.ts          # GET /api/rooms
│   │   │   │   └── [id]/route.ts     # GET /api/rooms/[id]
│   │   │   └── users/
│   │   │       └── profile/route.ts  # GET/PUT user profile
│   │   ├── dashboard/                # Admin Dashboard Pages
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Dashboard Overview
│   │   │   ├── rooms/page.tsx
│   │   │   ├── bookings/page.tsx
│   │   │   ├── payments/page.tsx
│   │   │   ├── customers/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── booking/                  # Guest Booking Flow Pages
│   │   │   ├── [roomId]/page.tsx     # Room Detail
│   │   │   ├── checkout/page.tsx     # Booking Checkout
│   │   │   ├── payment/page.tsx      # Payment Page
│   │   │   └── confirmation/page.tsx # Booking Confirmation
│   │   ├── auth/                     # Authentication Pages
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── layout.tsx
│   │   ├── layout.tsx                # Root Layout
│   │   ├── page.tsx                  # Homepage
│   │   └── globals.css               # Global Styles
│   ├── components/                   # Reusable React Components
│   │   ├── ui/                       # UI Kit Components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Feedback.tsx
│   │   │   ├── StayEaseComponents.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Alert.tsx
│   │   │   ├── Divider.tsx
│   │   │   └── index.ts
│   │   ├── layout/                   # Layout Components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Navigation.tsx
│   │   ├── forms/                    # Form Components
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── BookingForm.tsx
│   │   │   ├── CheckoutForm.tsx
│   │   │   └── PaymentForm.tsx
│   │   ├── booking/                  # Booking-specific Components
│   │   │   ├── BrowseRooms.tsx
│   │   │   ├── RoomDetail.tsx
│   │   │   ├── RoomCard.tsx
│   │   │   ├── BookingForm.tsx
│   │   │   └── PrintInvoiceButton.tsx
│   │   ├── common/                   # Common Components
│   │   │   ├── SiteLayout.tsx
│   │   │   ├── RoleDashboard.tsx
│   │   │   ├── ContactForm.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   └── LoadingSpinner.tsx
│   │   └── dashboard/                # Dashboard Components
│   │       ├── StatsCard.tsx
│   │       ├── ChartCard.tsx
│   │       └── DataTable.tsx
│   ├── hooks/                        # Custom React Hooks
│   │   ├── use-auth.ts               # Authentication Hook
│   │   ├── use-bookings.ts           # Bookings Hook
│   │   ├── use-rooms.ts              # Rooms Hook
│   │   ├── use-payments.ts           # Payments Hook
│   │   ├── use-form.ts               # Form State Hook
│   │   └── index.ts                  # Exports
│   ├── lib/                          # Utility Functions & Config
│   │   ├── db.ts                     # Prisma Client Singleton
│   │   ├── auth.ts                   # NextAuth Config
│   │   ├── auth.config.ts            # Auth Callbacks
│   │   ├── middleware.ts             # Auth Middleware
│   │   ├── api-client.ts             # HTTP Client
│   │   ├── constants.ts              # App Constants
│   │   ├── utils.ts                  # Utility Functions
│   │   ├── theme.ts                  # Design System & Theme
│   │   ├── midtrans.ts               # Midtrans Integration
│   │   └── validators.ts             # Input Validation
│   ├── types/                        # TypeScript Type Definitions
│   │   ├── index.ts                  # Main Type Exports
│   │   ├── next-auth.d.ts            # NextAuth Augmentation
│   │   ├── midtrans.d.ts             # Midtrans Types
│   │   ├── api.ts                    # API Types
│   │   └── models.ts                 # Database Model Types
│   ├── store/                        # State Management (Zustand)
│   │   ├── auth-store.ts
│   │   ├── booking-store.ts
│   │   └── ui-store.ts
│   ├── middleware.ts                 # NextAuth Middleware
│   └── env.d.ts                      # Environment Variables Types
├── prisma/
│   ├── schema.prisma                 # Database Schema
│   ├── migrations/                   # Migration History
│   └── seed.ts                       # Database Seeding (Optional)
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── scripts/
│   ├── prisma-env.js                 # Prisma Setup Script
│   ├── seed.ts                       # Database Seed Script
│   └── generate-types.ts             # Type Generation Script
├── .env.example                      # Environment Variables Template
├── .env.local                        # Local Environment (Git ignored)
├── .env.production                   # Production Environment
├── .eslintrc.json                    # ESLint Config
├── .gitignore                        # Git Ignore Rules
├── tsconfig.json                     # TypeScript Config
├── tailwind.config.js                # Tailwind CSS Config
├── postcss.config.js                 # PostCSS Config
├── next.config.js                    # Next.js Config
├── package.json                      # Dependencies
├── SETUP_GUIDE.md                    # Setup Documentation
├── NEON_SETUP.md                     # Neon Setup Guide
└── CODE_CLEANUP.md                   # This file
```

---

## Cleanup Checklist

### 1. Import Organization
- [ ] Gunakan absolute imports (`@/` prefix) instead of relative imports
- [ ] Group imports: external → internal → styles
- [ ] Remove unused imports di semua files

### 2. File Organization
- [ ] Move components ke folder yang sesuai
- [ ] Consolidate duplicate utilities ke `src/lib/`
- [ ] Create barrel exports (`index.ts`) di setiap folder

### 3. Type Definitions
- [ ] Export semua types dari `src/types/index.ts`
- [ ] Remove inline type definitions
- [ ] Add JSDoc comments untuk complex types

### 4. Component Standards
- [ ] Semua components use `React.forwardRef` untuk flexibility
- [ ] Consistent naming: PascalCase untuk components
- [ ] Add `displayName` untuk debugging
- [ ] Add proper TypeScript interfaces

### 5. API Routes
- [ ] Consistent error handling dengan try-catch
- [ ] Standardized response format
- [ ] Proper HTTP status codes
- [ ] Input validation dengan Zod

### 6. Environment Variables
- [ ] Add all vars ke `.env.example`
- [ ] Type environment dengan `env.d.ts`
- [ ] Never commit `.env.local`

---

## Absolute Import Configuration

Sudah dikonfigurasi di `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Usage:**
```typescript
// ❌ Bad
import { Button } from "../../../components/ui/Button";

// ✅ Good
import { Button } from "@/components/ui";
```

---

## Barrel Exports Pattern

**src/components/ui/index.ts:**
```typescript
export { Button } from "./Button";
export { Card, CardHeader, CardContent } from "./Card";
export { Badge, Alert, Divider } from "./StayEaseComponents";
// ... etc
```

**Usage:**
```typescript
// ✅ Clean import
import { Button, Card, Badge } from "@/components/ui";
```

---

## Component Template

```typescript
import React from "react";
import type { HTMLAttributes } from "react";

interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
}

export const MyComponent = React.forwardRef<HTMLDivElement, MyComponentProps>(
  ({ variant = "primary", size = "md", className = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`component-class ${className}`}
        {...props}
      />
    );
  }
);

MyComponent.displayName = "MyComponent";
```

---

## Troubleshooting Common Issues

### Issue: "Module not found" with `@/` imports
**Solution:**
- Verify `tsconfig.json` has `baseUrl` dan `paths`
- Restart dev server
- Clear `.next/` folder

### Issue: Circular dependencies
**Solution:**
- Use barrel exports to break cycles
- Move shared utilities ke `src/lib/`
- Check import hierarchy

### Issue: Duplicate types/utilities
**Solution:**
- Consolidate ke central location
- Update all imports
- Remove old files

---

## Next Steps

1. ✅ **Apply branding colors & typography** — DONE
2. ✅ **Create component library** — DONE
3. ✅ **Setup absolute imports** — Already configured
4. ✅ **Document directory structure** — DONE
5. → **Apply cleanup to existing components**
6. → **Test all imports & build**
7. → **Setup Neon database connection**

---

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [React Best Practices](https://react.dev/learn)
- [Tailwind CSS](https://tailwindcss.com/docs)
