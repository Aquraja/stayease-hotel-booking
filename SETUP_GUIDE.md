# StayEase Phase 2: Setup Guide

## Overview
This guide walks through setting up Neon PostgreSQL, applying StayEase branding, and organizing the codebase.

---

## 1️⃣ Setup Neon PostgreSQL Database

### Step 1: Create Neon Account
1. Go to [neon.tech](https://neon.tech)
2. Sign up with email or GitHub
3. Create a new project
4. Select PostgreSQL version (latest recommended)
5. Choose region closest to your users (e.g., Asia Pacific for Indonesia)

### Step 2: Get Connection String
1. In Neon dashboard, go to **Connection String**
2. Copy the **postgresql://** URL
3. It should look like:
   ```
   postgresql://user:password@host/database?sslmode=require
   ```

### Step 3: Configure Environment
1. Create `.env.local` in project root:
   ```bash
   cp .env.example .env.local  # if .env.example exists
   # or create new file
   ```

2. Add these variables to `.env.local`:
   ```env
   # Database - From Neon
   DATABASE_URL=postgresql://user:password@your-neon-host/database?sslmode=require

   # NextAuth Configuration
   NEXTAUTH_SECRET=your-generated-secret-key
   NEXTAUTH_URL=http://localhost:3000

   # Midtrans (for payment gateway)
   MIDTRANS_SERVER_KEY=your-midtrans-server-key
   MIDTRANS_CLIENT_KEY=your-midtrans-client-key

   # API Configuration
   API_BASE_URL=http://localhost:3000
   ```

3. Generate NEXTAUTH_SECRET:
   ```bash
   npx auth secret
   ```

### Step 4: Test Database Connection
```bash
npm run db:generate  # Generate Prisma client
npm run db:push     # Create all tables in Neon
```

Expected output:
```
✓ Existing --experimental-indexes are preserved
✓ Your database is now in sync with your schema
✓ Generated Prisma Client (x.x.x) to ./node_modules/@prisma/client
```

### Step 5: Verify in Neon Console
- Log into Neon dashboard
- Select your project → Tables tab
- You should see: users, hotels, rooms, bookings, payments, reviews, etc.

---

## 2️⃣ Apply StayEase Branding

### Design System Colors
From the StayEase design PDF:

| Element | Color | Hex |
|---------|-------|-----|
| Primary (Brand Blue) | Interactive, Links, Buttons | `#2563EB` |
| Ink (Dark Text) | Primary text color | `#0F172A` |
| Canvas (Light BG) | Page background | `#F8FAFC` |
| Border | Dividers, outlines | `#E2E8F0` |
| Success | Confirmations | `#16A34A` |
| Warning | Alerts | `#D97706` |
| Danger | Errors | `#DC2626` |

### Typography System
```
Display (32px, Bold) - Page titles
Heading (24px, Semi Bold) - Section titles  
Body (14px, Regular) - Main content
Caption (12px, Medium) - Helper text, labels
```

### Update Tailwind Config
File: `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // StayEase Brand Colors
        stayease: {
          primary: '#2563EB',    // Interactive blue
          ink: '#0F172A',        // Dark text
          canvas: '#F8FAFC',     // Light background
          border: '#E2E8F0',     // Borders
          success: '#16A34A',    // Green
          warning: '#D97706',    // Orange
          danger: '#DC2626',     // Red
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['32px', { lineHeight: '40px', fontWeight: '700' }],
        'heading': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '500' }],
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

### Create StayEase Components
Create `src/components/ui/stayease-button.tsx`:

```typescript
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-stayease-primary text-white hover:bg-blue-600',
        secondary: 'bg-stayease-border text-stayease-ink hover:bg-gray-200',
        danger: 'bg-stayease-danger text-white hover:bg-red-700',
      },
      size: {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const StayEaseButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={buttonVariants({ variant, size, className })}
      ref={ref}
      {...props}
    />
  )
);
StayEaseButton.displayName = 'StayEaseButton';
```

---

## 3️⃣ Code Organization & Cleanup

### Recommended Directory Structure
```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── bookings/
│   │   ├── rooms/
│   │   └── users/
│   ├── dashboard/        # Admin pages
│   ├── booking/          # Guest booking flow
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/              # Reusable UI (button, card, etc)
│   ├── layout/          # Header, footer, sidebar
│   ├── forms/           # Form components
│   └── booking/         # Booking-specific components
├── hooks/               # Custom React hooks
│   ├── use-auth.ts
│   ├── use-bookings.ts
│   └── use-rooms.ts
├── lib/
│   ├── db.ts           # Prisma client
│   ├── auth.ts         # NextAuth config
│   ├── api-client.ts   # HTTP client
│   ├── constants.ts    # App constants
│   └── utils.ts        # Utility functions
├── types/
│   ├── index.ts        # Main types export
│   ├── next-auth.d.ts  # NextAuth types
│   └── midtrans.d.ts   # Payment types
└── middleware.ts       # NextAuth middleware
```

### Cleanup Checklist
- [ ] Remove duplicate files
- [ ] Consolidate utilities
- [ ] Add missing type definitions
- [ ] Remove unused imports
- [ ] Update relative imports to absolute paths

---

## 4️⃣ Environment Variables Summary

### Local Development (`.env.local`)
```env
# PostgreSQL Database (from Neon)
DATABASE_URL=postgresql://...

# Authentication
NEXTAUTH_SECRET=use-npx-auth-secret-to-generate
NEXTAUTH_URL=http://localhost:3000

# Payment Gateway (Midtrans)
MIDTRANS_SERVER_KEY=your-midtrans-server-key
MIDTRANS_CLIENT_KEY=your-midtrans-client-key

# App Configuration
API_BASE_URL=http://localhost:3000
NODE_ENV=development
```

### Production (`.env.production`)
```env
DATABASE_URL=postgresql://... (production Neon DB)
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.com
MIDTRANS_SERVER_KEY=production-key
MIDTRANS_CLIENT_KEY=production-key
API_BASE_URL=https://your-domain.com
NODE_ENV=production
```

---

## ✅ Verification Checklist

After completing setup, verify:

- [ ] Neon database created and accessible
- [ ] `npm run db:push` succeeds
- [ ] `.env.local` has all required variables
- [ ] `npm install` completes without errors
- [ ] `npm run dev` starts dev server on port 3000
- [ ] Database query works: `npm run db:studio`
- [ ] Tailwind colors applied to components
- [ ] No console errors on initial load

---

## 🚀 Next Steps

1. ✅ Setup Neon → Done
2. ✅ Configure environment → Done
3. ✅ Run migrations → Done
4. → Apply branding to key pages
5. → Reorganize code structure
6. → Create reusable component library
7. → Test full booking flow with database

---

## 📞 Troubleshooting

**"DATABASE_URL is not set"**
- Check `.env.local` exists and has DATABASE_URL
- Verify Neon connection string is correct
- Restart dev server: `npm run dev`

**"Cannot connect to database"**
- Test connection: `npm run db:studio`
- Check Neon dashboard for IP whitelist settings
- Verify sslmode=require is in connection string

**"Prisma client generation failed"**
- Run: `npm run db:generate`
- Delete `node_modules/.prisma` and retry
- Check for syntax errors in `prisma/schema.prisma`

---

## 📚 Resources

- [Neon Documentation](https://neon.tech/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth v5 Guide](https://authjs.dev)
- [Tailwind CSS](https://tailwindcss.com)
